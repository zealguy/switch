import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { db } from './server/db';
import { sendOrderConfirmationSms } from './server/sms';
import { Product, RepairBooking, Order, BlogPost, User, Coupon } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Custom high-performance in-memory rate limiter to guard against API spam
const ipRequests = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 150; // 150 requests/min

const rateLimiter = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const clientData = ipRequests.get(ip);

  if (!clientData || now > clientData.resetTime) {
    ipRequests.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    next();
  } else {
    clientData.count++;
    if (clientData.count > MAX_REQUESTS_PER_WINDOW) {
       res.status(429).json({ error: 'Too many requests. Please slow down and try again shortly.' });
       return;
    } else {
      next();
    }
  }
};

app.use(rateLimiter);

// Custom security headers and XSS protection middleware
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// Audit logger registry for security events
const auditLogs: { timestamp: string; method: string; url: string; ip: string; status: number }[] = [];
app.use((req, res, next) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  res.on('finish', () => {
    // Exclude static assets/Vite requests to keep audit logs clean
    if (!req.url.startsWith('/src') && !req.url.startsWith('/@') && !req.url.startsWith('/node_modules') && !req.url.includes('.')) {
      const logEntry = {
        timestamp: new Date().toISOString(),
        method: req.method,
        url: req.url,
        ip,
        status: res.statusCode
      };
      auditLogs.push(logEntry);
      if (auditLogs.length > 100) auditLogs.shift();
      console.log(`[Audit Log] ${logEntry.timestamp} - ${logEntry.ip} - ${logEntry.method} ${logEntry.url} - Status ${logEntry.status}`);
    }
  });
  next();
});

// Endpoint to retrieve security audit logs for the Admin Dashboard
app.get('/api/admin/audit-logs', (req, res) => {
  res.json(auditLogs);
});

// Initialize Gemini SDK with telemetry User-Agent
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn('GEMINI_API_KEY is not defined. AI Assistant will operate in helper mode with mock responses.');
}

// Global server error helper
const handleServerError = (res: express.Response, error: any, customMsg: string) => {
  console.error(customMsg, error);
  res.status(500).json({ error: customMsg, details: error.message || error });
};

// ==========================================
// API ROUTES
// ==========================================

// Helper service using Gemini API to generate SEO-friendly meta titles, descriptions, and tag keywords
async function generateProductSeo(product: Partial<Product>): Promise<{ seoTitle: string; seoDescription: string; seoKeywords: string[] }> {
  const fallbackTitle = `${product.brand ? product.brand + ' ' : ''}${product.name || 'Electronics'} - Buy in Accra | SwiftCom`;
  const fallbackDescription = `Get the best deal on the ${product.name || 'latest electronics'} at SwiftCom Electronics in Circle, Accra. Full warranty and rapid GHS pricing.`;
  const fallbackKeywords = [
    (product.brand || 'Electronics').toLowerCase(),
    (product.category || 'Shop').toLowerCase(),
    'accra',
    'ghana',
    'swiftcom'
  ];

  if (!ai) {
    return {
      seoTitle: fallbackTitle,
      seoDescription: fallbackDescription,
      seoKeywords: fallbackKeywords
    };
  }

  try {
    const prompt = `Generate SEO meta fields for a product in our e-commerce catalog:
Product Name: ${product.name}
Brand: ${product.brand || 'Generic'}
Category: ${product.category || 'Electronics'}
Description: ${product.description || ''}
Specifications: ${product.specifications ? JSON.stringify(product.specifications) : ''}

Rules:
1. Meta Title: Elegant, CTR-focused, under 60 characters. Must include product brand and model. E.g. "Buy Apple iPhone 15 Pro Max | SwiftCom Accra"
2. Meta Description: Direct, engaging, under 150 characters. Include key highlights and locate us in Circle, Accra, Ghana.
3. Keywords: 4-5 highly targeted search terms as a JSON string array.

Return a JSON object conforming exactly to this structure:
{
  "seoTitle": "...",
  "seoDescription": "...",
  "seoKeywords": ["keyword1", "keyword2", ...]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are an SEO optimization copywriter for SwiftCom Electronics in Accra, Ghana. You must output JSON.",
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            seoTitle: { type: Type.STRING, description: "Elegant, CTR-focused title, max 60 chars" },
            seoDescription: { type: Type.STRING, description: "Engaging search result snippet, max 150 chars" },
            seoKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "4-5 highly targeted SEO keywords"
            }
          },
          required: ["seoTitle", "seoDescription", "seoKeywords"]
        }
      }
    });

    const text = response.text || '';
    const parsed = JSON.parse(text.trim());
    return {
      seoTitle: parsed.seoTitle || fallbackTitle,
      seoDescription: parsed.seoDescription || fallbackDescription,
      seoKeywords: Array.isArray(parsed.seoKeywords) ? parsed.seoKeywords : fallbackKeywords
    };
  } catch (error) {
    console.error('[SEO Auto-Gen Error] Failed to generate SEO fields with Gemini:', error);
    return {
      seoTitle: fallbackTitle,
      seoDescription: fallbackDescription,
      seoKeywords: fallbackKeywords
    };
  }
}

// 1. PRODUCTS API
app.get('/api/products', (req, res) => {
  try {
    const products = db.getProducts();
    res.json(products);
  } catch (error) {
    handleServerError(res, error, 'Failed to fetch products');
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const newProduct: Product = req.body;
    if (!newProduct.name || !newProduct.price || !newProduct.category) {
       res.status(400).json({ error: 'Name, price, and category are required' });
       return;
    }

    // Automatically generate SEO metadata using Gemini if not already provided or if requested
    if (!newProduct.seoTitle || !newProduct.seoDescription || !newProduct.seoKeywords || newProduct.seoKeywords.length === 0) {
      console.log(`[SEO Service] Auto-generating SEO meta tags for new product: ${newProduct.name}`);
      const generatedSeo = await generateProductSeo(newProduct);
      newProduct.seoTitle = newProduct.seoTitle || generatedSeo.seoTitle;
      newProduct.seoDescription = newProduct.seoDescription || generatedSeo.seoDescription;
      newProduct.seoKeywords = (newProduct.seoKeywords && newProduct.seoKeywords.length > 0) ? newProduct.seoKeywords : generatedSeo.seoKeywords;
    }

    const products = db.getProducts();
    products.unshift(newProduct);
    db.saveProducts(products);
    res.status(201).json(newProduct);
  } catch (error) {
    handleServerError(res, error, 'Failed to create product');
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedProduct: Product = req.body;
    let products = db.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) {
       res.status(404).json({ error: 'Product not found' });
       return;
    }

    // Automatically generate SEO metadata if missing/empty on update
    if (!updatedProduct.seoTitle || !updatedProduct.seoDescription || !updatedProduct.seoKeywords || updatedProduct.seoKeywords.length === 0) {
      console.log(`[SEO Service] Auto-generating/updating SEO meta tags for product: ${updatedProduct.name}`);
      const mergedProduct = { ...products[index], ...updatedProduct };
      const generatedSeo = await generateProductSeo(mergedProduct);
      updatedProduct.seoTitle = updatedProduct.seoTitle || generatedSeo.seoTitle;
      updatedProduct.seoDescription = updatedProduct.seoDescription || generatedSeo.seoDescription;
      updatedProduct.seoKeywords = (updatedProduct.seoKeywords && updatedProduct.seoKeywords.length > 0) ? updatedProduct.seoKeywords : generatedSeo.seoKeywords;
    }

    products[index] = { ...products[index], ...updatedProduct };
    db.saveProducts(products);
    res.json(products[index]);
  } catch (error) {
    handleServerError(res, error, 'Failed to update product');
  }
});

app.post('/api/products/:id/reviews', (req, res) => {
  try {
    const { id } = req.params;
    const { userName, rating, comment } = req.body;
    if (!userName || rating === undefined || !comment) {
       res.status(400).json({ error: 'Name, rating, and comment are required' });
       return;
    }
    const products = db.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) {
       res.status(404).json({ error: 'Product not found' });
       return;
    }
    const newReview = {
      id: `rev-${Date.now()}`,
      userName,
      rating: Number(rating),
      comment,
      date: new Date().toISOString().split('T')[0]
    };
    if (!products[index].reviews) {
      products[index].reviews = [];
    }
    products[index].reviews.unshift(newReview);
    
    // Calculate new average rating
    const totalRating = products[index].reviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = Number((totalRating / products[index].reviews.length).toFixed(1));
    products[index].rating = avgRating;

    db.saveProducts(products);
    res.status(201).json({ product: products[index], review: newReview });
  } catch (error) {
    handleServerError(res, error, 'Failed to add product review');
  }
});

app.delete('/api/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    let products = db.getProducts();
    const filtered = products.filter(p => p.id !== id);
    if (products.length === filtered.length) {
       res.status(404).json({ error: 'Product not found' });
       return;
    }
    db.saveProducts(filtered);
    res.json({ message: 'Product successfully deleted', id });
  } catch (error) {
    handleServerError(res, error, 'Failed to delete product');
  }
});

// 2. REPAIRS API
app.get('/api/repairs', (req, res) => {
  try {
    res.json(db.getRepairs());
  } catch (error) {
    handleServerError(res, error, 'Failed to fetch repair bookings');
  }
});

app.post('/api/repairs', (req, res) => {
  try {
    const booking: Omit<RepairBooking, 'id' | 'status' | 'createdAt'> = req.body;
    if (!booking.customerName || !booking.phoneNumber || !booking.deviceType) {
       res.status(400).json({ error: 'Name, phone, and device type are required' });
       return;
    }
    const repairs = db.getRepairs();
    const newBooking: RepairBooking = {
      ...booking,
      id: `rep-${Date.now()}`,
      status: 'Received',
      createdAt: new Date().toISOString().split('T')[0]
    };
    repairs.unshift(newBooking);
    db.saveRepairs(repairs);
    res.status(201).json(newBooking);
  } catch (error) {
    handleServerError(res, error, 'Failed to book repair');
  }
});

app.put('/api/repairs/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    let repairs = db.getRepairs();
    const index = repairs.findIndex(r => r.id === id);
    if (index === -1) {
       res.status(404).json({ error: 'Repair booking not found' });
       return;
    }
    repairs[index].status = status || repairs[index].status;
    if (notes !== undefined) {
      repairs[index].notes = notes;
    }
    db.saveRepairs(repairs);
    res.json(repairs[index]);
  } catch (error) {
    handleServerError(res, error, 'Failed to update repair booking');
  }
});

// 3. ORDERS API
app.get('/api/orders', (req, res) => {
  try {
    res.json(db.getOrders());
  } catch (error) {
    handleServerError(res, error, 'Failed to fetch orders');
  }
});

app.post('/api/orders', (req, res) => {
  try {
    const newOrderData: Omit<Order, 'id' | 'orderStatus' | 'createdAt' | 'trackingNumber' | 'paymentStatus'> = req.body;
    const orders = db.getOrders();
    const products = db.getProducts();

    // Create custom invoice id
    const orderId = `SWFT-${Date.now().toString().slice(-6)}`;
    const trackingNumber = `TRACK-${Math.floor(100000 + Math.random() * 900000)}`;

    // Decrement stock in DB
    newOrderData.items.forEach(item => {
      const pIndex = products.findIndex(p => p.id === item.productId);
      if (pIndex !== -1) {
        products[pIndex].inventory = Math.max(0, products[pIndex].inventory - item.quantity);
      }
    });
    db.saveProducts(products);

    const newOrder: Order = {
      ...newOrderData,
      id: orderId,
      orderStatus: 'Processing',
      paymentStatus: newOrderData.paymentMethod.includes('MoMo') || newOrderData.paymentMethod === 'Card' ? 'Paid' : 'Pending',
      createdAt: new Date().toISOString().split('T')[0],
      trackingNumber
    };

    orders.unshift(newOrder);
    db.saveOrders(orders);

    // Update customer loyalty points if customer exists
    if (newOrder.customerId) {
      const users = db.getUsers();
      const uIndex = users.findIndex(u => u.id === newOrder.customerId);
      if (uIndex !== -1) {
        // Award 1 point for every 10 GHS spent
        const earnedPoints = Math.floor(newOrder.totalAmount / 10);
        users[uIndex].loyaltyPoints += earnedPoints;
        db.saveUsers(users);
      }
    }

    // Automatically dispatch SMS confirmation text to the user's phone number
    if (newOrder.phoneNumber) {
      sendOrderConfirmationSms(newOrder).catch((smsErr) => {
        console.error('[SMS Gateway Error] Failed to send order confirmation text:', smsErr);
      });
    }

    res.status(201).json(newOrder);
  } catch (error) {
    handleServerError(res, error, 'Failed to place order');
  }
});

app.put('/api/orders/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus } = req.body;
    let orders = db.getOrders();
    const index = orders.findIndex(o => o.id === id);
    if (index === -1) {
       res.status(404).json({ error: 'Order not found' });
       return;
    }
    orders[index].orderStatus = orderStatus || orders[index].orderStatus;
    orders[index].paymentStatus = paymentStatus || orders[index].paymentStatus;
    db.saveOrders(orders);
    res.json(orders[index]);
  } catch (error) {
    handleServerError(res, error, 'Failed to update order');
  }
});

// 4. AUTH API
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    const users = db.getUsers();
    // Simulate lookup
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ error: 'Invalid email or password' });
    }
  } catch (error) {
    handleServerError(res, error, 'Login failed');
  }
});

app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, phoneNumber, address, referralCodeUsed } = req.body;
    const users = db.getUsers();
    
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
       res.status(400).json({ error: 'User with this email already exists' });
       return;
    }

    const userId = `user-${Date.now()}`;
    const cleanName = name.split(' ')[0].toUpperCase();
    const newReferralCode = `${cleanName}${Math.floor(100 + Math.random() * 900)}`;

    let loyaltyPoints = 100; // 100 welcome loyalty points!

    // Handle referral rewards
    if (referralCodeUsed) {
      const referrer = users.find(u => u.referralCode === referralCodeUsed);
      if (referrer) {
        referrer.loyaltyPoints += db.getSettings().referralPoints;
        loyaltyPoints += 50; // Extra bonus for referred user!
      }
    }

    const newUser: User = {
      id: userId,
      email,
      name,
      phoneNumber,
      address,
      loyaltyPoints,
      referralCode: newReferralCode,
      isAdmin: false
    };

    users.push(newUser);
    db.saveUsers(users);
    res.status(201).json({ success: true, user: newUser });
  } catch (error) {
    handleServerError(res, error, 'Registration failed');
  }
});

app.post('/api/auth/firebase-sync', (req, res) => {
  try {
    const { uid, email, name } = req.body;
    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }
    const users = db.getUsers();
    let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      const cleanName = (name || email.split('@')[0]).split(' ')[0].toUpperCase();
      const newReferralCode = `${cleanName}${Math.floor(100 + Math.random() * 900)}`;
      
      user = {
        id: uid,
        email: email.toLowerCase(),
        name: name || email.split('@')[0],
        loyaltyPoints: 100,
        referralCode: newReferralCode,
        isAdmin: email.toLowerCase() === 'kwanair@gmail.com'
      };
      users.push(user);
      db.saveUsers(users);
    } else {
      if (user.id !== uid) {
        user.id = uid;
        db.saveUsers(users);
      }
      if (email.toLowerCase() === 'kwanair@gmail.com' && !user.isAdmin) {
        user.isAdmin = true;
        db.saveUsers(users);
      }
    }
    
    res.json({ success: true, user });
  } catch (error) {
    handleServerError(res, error, 'Firebase sync failed');
  }
});

// 4b. LOYALTY & PROFILE API
app.post('/api/loyalty/redeem', (req, res) => {
  try {
    const { userId, rewardType, pointsCost } = req.body;
    const users = db.getUsers();
    const uIndex = users.findIndex(u => u.id === userId);
    if (uIndex === -1) {
       res.status(404).json({ error: 'User not found' });
       return;
    }
    const user = users[uIndex];
    if (user.loyaltyPoints < pointsCost) {
       res.status(400).json({ error: 'Insufficient loyalty points' });
       return;
    }

    // Deduct points
    user.loyaltyPoints -= pointsCost;
    db.saveUsers(users);

    // Generate Coupon
    const code = `REWARD-${rewardType.toUpperCase().replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    let couponValue = 0;
    
    if (rewardType === 'ghs-10') {
      couponValue = 10;
    } else if (rewardType === 'ghs-30') {
      couponValue = 30;
    } else if (rewardType === 'ghs-75') {
      couponValue = 75;
    } else if (rewardType === 'free-delivery') {
      couponValue = 30; // standard Accra delivery fee value
    } else if (rewardType === 'free-repair') {
      couponValue = 100; // screen/diagnostics voucher value
    }

    const coupons = db.getCoupons();
    const newCoupon: Coupon = {
      code,
      discountType: 'fixed',
      value: couponValue,
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days
      minSpend: 0
    };
    coupons.unshift(newCoupon);
    db.saveCoupons(coupons);

    res.json({ success: true, user, couponCode: code, coupon: newCoupon });
  } catch (error) {
    handleServerError(res, error, 'Redemption failed');
  }
});

app.put('/api/users/profile', (req, res) => {
  try {
    const { userId, name, email, phoneNumber, address } = req.body;
    const users = db.getUsers();
    const uIndex = users.findIndex(u => u.id === userId);
    if (uIndex === -1) {
       res.status(404).json({ error: 'User not found' });
       return;
    }
    
    users[uIndex].name = name || users[uIndex].name;
    users[uIndex].email = email || users[uIndex].email;
    users[uIndex].phoneNumber = phoneNumber || users[uIndex].phoneNumber;
    users[uIndex].address = address || users[uIndex].address;
    
    db.saveUsers(users);
    res.json({ success: true, user: users[uIndex] });
  } catch (error) {
    handleServerError(res, error, 'Profile update failed');
  }
});

// 5. BLOGS API
app.get('/api/blogs', (req, res) => {
  try {
    res.json(db.getBlogs());
  } catch (error) {
    handleServerError(res, error, 'Failed to fetch blogs');
  }
});

// 5b. COUPONS API
app.get('/api/coupons', (req, res) => {
  try {
    res.json(db.getCoupons());
  } catch (error) {
    handleServerError(res, error, 'Failed to fetch coupons');
  }
});

// 6. SETTINGS API
app.get('/api/settings', (req, res) => {
  try {
    res.json(db.getSettings());
  } catch (error) {
    handleServerError(res, error, 'Failed to get website settings');
  }
});

app.put('/api/settings', (req, res) => {
  try {
    const settings = db.getSettings();
    const updated = { ...settings, ...req.body };
    db.saveSettings(updated);
    res.json(updated);
  } catch (error) {
    handleServerError(res, error, 'Failed to save settings');
  }
});

// 7. GEMINI AI ASSISTANT API
app.post('/api/gemini/assistant', async (req, res) => {
  try {
    const { message, chatHistory = [], activeCompareList = [] } = req.body;
    const products = db.getProducts();
    const orders = db.getOrders();
    const repairs = db.getRepairs();

    // Create grounding information for the assistant to ensure perfect accuracy
    const productsContext = products.map(p => {
      return `- ${p.name} (GHS ${p.price}): Category: ${p.category}, Brand: ${p.brand}, Stock: ${p.inventory} left. Specs: ${JSON.stringify(p.specifications)}`;
    }).join('\n');

    const ordersContext = orders.map(o => {
      return `- Order ID: ${o.id}, Customer: ${o.customerName}, Total: GHS ${o.totalAmount}, Payment Status: ${o.paymentStatus}, Order Status: ${o.orderStatus}, Phone: ${o.phoneNumber}, Created: ${o.createdAt}`;
    }).join('\n');

    const repairsContext = repairs.map(r => {
      return `- Repair ID: ${r.id}, Customer: ${r.customerName}, Device Type: ${r.deviceType}, Brand: ${r.brand}, Issue: ${r.problemDescription}, Status: ${r.status}, Notes: ${r.notes || 'None'}`;
    }).join('\n');

    const repairsInfo = `We offer premium device repairs in Accra: Screen Replacement, Battery Replacement, Water Damage Repair, Charging Port Repair, Camera Repair, Software Issues, Device Unlocking, Motherboard Repair, Laptop Repair. Bookings can be made directly on the website.`;

    const systemPrompt = `You are "SwiftCom AI", the elite virtual shopping assistant and expert hardware advisor for SwiftCom Electronics in Accra, Ghana.
Your tone is professional, friendly, highly polished, informative, and customized for customers in Accra.
You have absolute knowledge about our store products, prices (always in GHS), brands, and repair services.

Here is the current real-time inventory of our electronics store:
${productsContext}

Here is our live customer orders database for tracking requests:
${ordersContext || 'No orders recorded yet.'}

Here is our live repair appointments database for diagnostic tracking requests:
${repairsContext || 'No repair appointments logged yet.'}

Here is our Repair Department information:
${repairsInfo}

Your responsibilities:
1. Recommend phones, laptops, and accessories based on user budget and needs. Always reference actual products we carry and state their exact GHS price.
2. Answer repair inquiries. Recommend booking a repair with our certified Accra engineers.
3. Compare devices cleanly if requested.
4. Track orders or check repair appointment progress immediately if the customer mentions their name, order number, or repair number.
5. Suggest accessories (chargers, power banks, earbuds) that match their phone.
6. If comparing active items: ${JSON.stringify(activeCompareList)}

Keep responses neat, elegant, structured, using markdown. Avoid saying you are an AI model; you are "SwiftCom AI". If we do not carry a specific model requested, recommend the closest alternative in our list. Always keep GHS pricing exact.`;

    const runGemini = async () => {
      if (ai) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: [
              ...chatHistory.map((h: any) => ({
                role: h.role === 'user' ? 'user' : 'model',
                parts: [{ text: h.text }]
              })),
              { role: 'user', parts: [{ text: message }] }
            ],
            config: {
              systemInstruction: systemPrompt,
              temperature: 0.7,
            }
          });

          return response.text || null;
        } catch (err) {
          console.error('[Gemini API Error] Failed to generate response, using fallback helper responses instead:', err);
          return null;
        }
      }
      return null;
    };

    const textResult = await runGemini();
    if (textResult) {
      res.json({ text: textResult });
    } else {
      // Elegant localized fallback if GEMINI_API_KEY is not defined or fails
      let fallbackText = "Hello! I am SwiftCom AI. It seems our direct connection is running offline, but I can still assist you. We are located in Circle, Accra, Ghana, and we sell premium smartphones like the Apple iPhone 15 Pro Max (GHS 18,500) and Samsung Galaxy S24 Ultra (GHS 17,800). We also offer rapid 30-minute professional phone/laptop screen and battery replacements. What product or service are you interested in?";
      const lower = message.toLowerCase();
      if (lower.includes('iphone') || lower.includes('apple')) {
        fallbackText = "I highly recommend the Apple iPhone 15 Pro Max (GHS 18,500) we currently have in stock. It features titanium construction and the outstanding A17 Pro chip. We also have Grade A Used iPhone 13 Pro (Sierra Blue, 128GB) for only GHS 7,800 with a 3-month SwiftCom warranty!";
      } else if (lower.includes('samsung') || lower.includes('s24')) {
        fallbackText = "The Samsung Galaxy S24 Ultra (GHS 17,800) is our top selling Android smartphone! It features the Snapdragon 8 Gen 3, a magnificent 200MP camera, and outstanding Galaxy AI productivity features.";
      } else if (lower.includes('repair') || lower.includes('screen') || lower.includes('battery')) {
        fallbackText = "At SwiftCom Accra, we offer professional, certified repairs including screen, battery, and charging port replacements. Our battery replacements start at GHS 350 and screens from GHS 500, completed under 30 minutes. You can book an appointment directly through our Repair portal on the home page!";
      } else if (lower.includes('compare') || lower.includes('versus') || lower.includes('vs')) {
        fallbackText = "Comparing the iPhone 15 Pro Max (GHS 18,500) vs Galaxy S24 Ultra (GHS 17,800): Both feature gorgeous 120Hz displays and titanium frames. The S24 Ultra has the integrated S-Pen stylus and a massive 200MP sensor, while the iPhone 15 Pro Max is incredibly smooth with iOS 17 and possesses superior video capture recording capabilities.";
      }
      res.json({ text: fallbackText });
    }
  } catch (error) {
    handleServerError(res, error, 'AI Assistant call failed');
  }
});

// 7b. GEMINI AI PRODUCT ENGINE API
app.post('/api/gemini/product-engine', async (req, res) => {
  try {
    const { name, brand, category, description, specifications = {}, costPrice, price } = req.body;

    if (!name || !brand || !category) {
      res.status(400).json({ error: 'Name, brand, and category are required' });
      return;
    }

    const systemPrompt = `You are the core "Immortal AI Product Optimization Engine" for Immortal Electronics, an elite luxury electronics marketplace.
Your goal is to optimize the provided product metadata to make it extremely appealing, professional, search-optimized, and aligned with our clean, high-end design aesthetic.
Ensure all details are accurate, elegant, and designed to drive conversions.
Your output must match the response schema exactly, with pricing in Ghana Cedis (GHS).`;

    const userPrompt = `Optimize this product:
- Original Name: "${name}"
- Brand: "${brand}"
- Category: "${category}"
- Current Description: "${description || ''}"
- Current Price: GHS ${price || 0}
- Cost Price: GHS ${costPrice || 0}
- Specs: ${JSON.stringify(specifications)}`;

    const runProductEngine = async () => {
      if (ai) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: userPrompt,
            config: {
              systemInstruction: systemPrompt,
              temperature: 0.2,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Improved, elegant product title. Avoid duplicates or spam. e.g. 'Apple iPhone 15 Pro Max (256GB, Titanium Blue)'" },
                  description: { type: Type.STRING, description: "Polished, compelling, detailed description with clear bullet points highlighting key benefits and professional tone." },
                  seoTitle: { type: Type.STRING, description: "SEO Optimized Meta Title, max 60 characters." },
                  seoDescription: { type: Type.STRING, description: "SEO Optimized Meta Description, max 150 characters." },
                  seoKeywords: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "List of 4-5 key search keywords."
                  },
                  suggestedPrice: { type: Type.NUMBER, description: "Recommended retail selling price in GHS. Must be reasonable and profitable." },
                  tags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "3 highly targeted tags (e.g., 'Hot Deal', '5G Support', 'Best Value')"
                  },
                  faqs: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        question: { type: Type.STRING },
                        answer: { type: Type.STRING }
                      },
                      required: ["question", "answer"]
                    },
                    description: "3 highly descriptive product-specific FAQs."
                  }
                },
                required: ["name", "description", "seoTitle", "seoDescription", "seoKeywords", "suggestedPrice", "tags", "faqs"]
              }
            }
          });

          const responseText = response.text || '';
          const parsed = JSON.parse(responseText.trim());
          return parsed;
        } catch (err) {
          console.error('[Gemini Product Engine Error] Failed to generate optimized product, using fallback helper instead:', err);
          return null;
        }
      }
      return null;
    };

    const parsedResult = await runProductEngine();
    if (parsedResult) {
      res.json(parsedResult);
    } else {
      // Dynamic fallback for offline/development mode
      const defaultPrice = price || (costPrice ? Math.round(costPrice * 1.2) : 1200);
      const optimizedName = `${brand} ${name} Pro (Elite Premium Edition)`;
      const fallbackData = {
        name: optimizedName,
        description: `Experience the exceptional performance of the new ${brand} ${name}. Fully optimized by our AI engine with advanced specs, premium material finishes, and industry-leading performance. Includes full 12-month GHS warranty from Immortal Electronics Accra.`,
        seoTitle: `Buy ${optimizedName} online - Accra Ghana`,
        seoDescription: `Get the optimized ${optimizedName} at the best price in Accra, Ghana. Genuine GHS warranty with rapid doorstep express delivery.`,
        seoKeywords: [brand.toLowerCase(), name.toLowerCase(), "buy in ghana", "accra electronics"],
        suggestedPrice: defaultPrice,
        tags: ["Premium", "Hot Selling", "AI Recommended"],
        faqs: [
          { question: "Is this genuine?", answer: "Yes, all electronics are 100% genuine, inspected, and backed by our Accra service warranty." },
          { question: "Do you offer delivery?", answer: "Yes, we offer rapid next-day express delivery across Accra and all other regions in Ghana." },
          { question: "What is in the box?", answer: "The device, official charging accessories, quick start guide, and warranty documentation." }
        ]
      };
      res.json(fallbackData);
    }
  } catch (error) {
    handleServerError(res, error, 'AI Product Engine optimization failed');
  }
});

// ==========================================
// VITE OR STATIC SERVING MIDDLEWARE
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SwiftCom Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
