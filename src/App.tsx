import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Categories from './components/Categories';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import RepairBookingComponent from './components/RepairBooking';
import AiAssistant from './components/AiAssistant';
import AdminDashboard from './components/AdminDashboard';
import AuthModal from './components/AuthModal';
import BlogSection from './components/BlogSection';
import CompareModal from './components/CompareModal';
import CheckoutModal from './components/CheckoutModal';
import HpOmenProductPage from './components/HpOmenProductPage';
import LoyaltyProgram from './components/LoyaltyProgram';
import OrderTrackingModal from './components/OrderTrackingModal';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';

import { Product, RepairBooking, Order, Coupon, BlogPost, User, CartItem } from './types';
import { 
  Sparkles, 
  MapPin, 
  Phone, 
  Heart, 
  SlidersHorizontal, 
  ShoppingCart, 
  User as UserIcon, 
  Database,
  Search,
  MessageSquare,
  MessageCircle,
  Activity,
  ArrowRight
} from 'lucide-react';

export default function App() {
  
  // App-wide Data State loaded from Express server
  const [products, setProducts] = useState<Product[]>([]);
  const [repairs, setRepairs] = useState<RepairBooking[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [settings, setSettings] = useState({
    storeName: 'SwiftCom Electronics',
    contactPhone: '+233 24 511 6789',
    contactWhatsapp: '233245116789',
    contactEmail: 'support@swiftcom.com',
    address: 'Opposite Circle Mall, Kwame Nkrumah Avenue, Accra, Ghana',
    hours: 'Mon - Sat: 8:00 AM - 7:00 PM',
    deliveryFeeAccra: 30,
    deliveryFeeOther: 80,
    referralPoints: 50
  });

  // UI state
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('swiftcom-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    localStorage.setItem('swiftcom-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  
  // Routing simulation
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  // Modals active state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isLoyaltyOpen, setIsLoyaltyOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState('');

  // Client side lists state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);

  // Initial Data Fetch on boot
  useEffect(() => {
    async function loadInitialData() {
      const safeFetchJson = async (url: string, fallback: any) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return fallback;
          const contentType = res.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            try {
              return await res.json();
            } catch (jsonErr) {
              console.warn(`JSON parsing failed for ${url}:`, jsonErr);
              return fallback;
            }
          }
          return fallback;
        } catch (e) {
          console.warn(`Safe fetch failed for ${url}:`, e);
          return fallback;
        }
      };

      try {
        const [pRes, rRes, oRes, sRes, cRes, bRes] = await Promise.all([
          safeFetchJson('/api/products', []),
          safeFetchJson('/api/repairs', []),
          safeFetchJson('/api/orders', []),
          safeFetchJson('/api/settings', {}),
          safeFetchJson('/api/coupons', []),
          safeFetchJson('/api/blogs', [])
        ]);

        if (Array.isArray(pRes)) setProducts(pRes);
        if (Array.isArray(rRes)) setRepairs(rRes);
        if (Array.isArray(oRes)) setOrders(oRes);
        if (sRes && sRes.storeName) setSettings(sRes);
        if (Array.isArray(cRes)) setCoupons(cRes);
        if (Array.isArray(bRes)) setBlogs(bRes);
      } catch (err) {
        console.error('Failed to boot initial Accra store data:', err);
      }
    }
    loadInitialData();
  }, []);

  // Listen to Firebase Auth state change to sync user
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const res = await fetch('/api/auth/firebase-sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              name: firebaseUser.displayName
            })
          });
          const data = await res.json();
          if (res.ok && data.success) {
            setCurrentUser(data.user);
          }
        } catch (err) {
          console.error('Failed to sync Firebase user auth status:', err);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync user state when someone logs in
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    // If user has points or address, pre-populate if they checkout.
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Error signing out of Firebase:', err);
    }
    setCurrentUser(null);
    setIsAdminOpen(false);
    alert('Logged out from SwiftCom repository.');
  };

  // Cart operations
  const handleAddToCart = (product: Product, selectedVariant?: Record<string, string>) => {
    setCart(prev => {
      // Find existing match by id AND variant combination
      const matchIdx = prev.findIndex(item => {
        if (item.product.id !== product.id) return false;
        if (!item.selectedVariant && !selectedVariant) return true;
        if (item.selectedVariant && selectedVariant) {
          return JSON.stringify(item.selectedVariant) === JSON.stringify(selectedVariant);
        }
        return false;
      });

      if (matchIdx > -1) {
        const copy = [...prev];
        copy[matchIdx].quantity += 1;
        return copy;
      } else {
        return [...prev, { product, quantity: 1, selectedVariant }];
      }
    });

    // Notify user with aesthetic browser toast replacement
    alert(`Added ${product.name} to checkout cart!`);
  };

  const handleUpdateCartQuantity = (productId: string, qty: number, selectedVariant?: Record<string, string>) => {
    if (qty <= 0) {
      handleRemoveFromCart(productId, selectedVariant);
      return;
    }
    setCart(prev => prev.map(item => {
      const isMatch = item.product.id === productId && 
        (!selectedVariant || JSON.stringify(item.selectedVariant) === JSON.stringify(selectedVariant));
      return isMatch ? { ...item, quantity: qty } : item;
    }));
  };

  const handleRemoveFromCart = (productId: string, selectedVariant?: Record<string, string>) => {
    setCart(prev => prev.filter(item => {
      const isMatch = item.product.id === productId && 
        (!selectedVariant || JSON.stringify(item.selectedVariant) === JSON.stringify(selectedVariant));
      return !isMatch;
    }));
  };

  // Wishlist operations
  const handleToggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const exists = prev.some(p => p.id === product.id);
      if (exists) {
        alert(`Removed ${product.name} from wishlist.`);
        return prev.filter(p => p.id !== product.id);
      } else {
        alert(`Added ${product.name} to wishlist!`);
        return [...prev, product];
      }
    });
  };

  // Compare specifications operations
  const handleToggleCompare = (product: Product) => {
    setCompareList(prev => {
      const exists = prev.some(p => p.id === product.id);
      if (exists) {
        return prev.filter(p => p.id !== product.id);
      } else {
        if (prev.length >= 4) {
          alert('You can compare a maximum of 4 devices side-by-side.');
          return prev;
        }
        return [...prev, product];
      }
    });
  };

  // Synchronise state when a product is updated (e.g., when a review is added)
  const handleProductUpdate = (updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    if (selectedProduct && selectedProduct.id === updatedProduct.id) {
      setSelectedProduct(updatedProduct);
    }
  };

  // POST new repair booking
  const handleAddRepairBooking = async (booking: Omit<RepairBooking, 'id' | 'status' | 'createdAt'>) => {
    try {
      const res = await fetch('/api/repairs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(booking)
      });
      if (res.ok) {
        const saved: RepairBooking = await res.json();
        setRepairs(prev => [saved, ...prev]);
        return saved;
      }
    } catch (err) {
      console.error(err);
    }
    return null;
  };

  // POST new Order checkout
  const handleCheckoutSubmit = async (orderData: Omit<Order, 'id' | 'orderStatus' | 'createdAt' | 'trackingNumber' | 'paymentStatus'>) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      if (res.ok) {
        const finalized: Order = await res.json();
        setOrders(prev => [finalized, ...prev]);
        // Clear cart after checkout success
        setCart([]);
        if (currentUser) {
          const earned = Math.floor(finalized.totalAmount / 10);
          setCurrentUser(prev => prev ? { ...prev, loyaltyPoints: prev.loyaltyPoints + earned } : null);
        }
        return finalized;
      }
    } catch (err) {
      console.error(err);
    }
    return null;
  };

  // ADMIN OPERATIONS: Products CRUD, Repairs state, Settings
  const handleAddProductAdmin = async (product: Product) => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      if (res.ok) {
        const saved = await res.json();
        setProducts(prev => [saved, ...prev]);
        alert('Product published successfully!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProductAdmin = async (product: Product) => {
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      if (res.ok) {
        const saved = await res.json();
        setProducts(prev => prev.map(p => p.id === product.id ? saved : p));
        alert('Product specification edited in Accra repository.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProductAdmin = async (id: string) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setProducts(prev => prev.filter(p => p.id !== id));
        alert('Product successfully deleted.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateRepairAdmin = async (id: string, status: RepairBooking['status'], notes?: string) => {
    try {
      const res = await fetch(`/api/repairs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, notes })
      });
      if (res.ok) {
        const updated = await res.json();
        setRepairs(prev => prev.map(r => r.id === id ? updated : r));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateOrderAdmin = async (id: string, orderStatus: Order['orderStatus'], paymentStatus: Order['paymentStatus']) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderStatus, paymentStatus })
      });
      if (res.ok) {
        const updated = await res.json();
        setOrders(prev => prev.map(o => o.id === id ? updated : o));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSettingsAdmin = async (updatedSettings: any) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedSettings)
      });
      if (res.ok) {
        const saved = await res.json();
        setSettings(saved);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter products by search query and category tab
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedCategory === 'Wishlist') {
      const isInWishlist = wishlist.some(w => w.id === p.id);
      return matchesSearch && isInWishlist;
    }
    
    if (selectedCategory === 'All') return matchesSearch;
    return matchesSearch && p.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col text-gray-900 selection:bg-[#FF6B00]/25">
      
      {/* Persistant sticky Navbar layout */}
      <Navbar
        user={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        cart={cart}
        onOpenCart={() => setIsCheckoutOpen(true)}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => {
          if (wishlist.length === 0) {
            alert('Your wishlist is empty. Tap the heart button on any product!');
          } else {
            setSelectedProduct(wishlist[0]);
          }
        }}
        compareList={compareList}
        onOpenCompare={() => setIsCompareOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        isAdmin={true}
        onOpenLoyalty={() => setIsLoyaltyOpen(true)}
        onOpenTracking={() => {
          setTrackingOrderId('');
          setIsTrackingOpen(true);
        }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        categories={['All', 'Smartphones', 'Used Phones', 'Laptops', 'Earbuds', 'Smartwatches', 'Power Banks', 'Chargers', 'Wishlist']}
        theme={theme}
        onToggleTheme={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
      />

      {currentPath === '/products/hp-omen-gaming-laptop-16-c0009ne' ? (
        <HpOmenProductPage
          products={products}
          compareList={compareList}
          wishlist={wishlist}
          onAddToCart={handleAddToCart}
          onToggleCompare={handleToggleCompare}
          onToggleWishlist={handleToggleWishlist}
          onBackToHome={() => navigateTo('/')}
        />
      ) : (
        <>
          {/* Hero promo splash banner */}
          <Hero
            onShopNow={() => document.getElementById('store-catalog')?.scrollIntoView({ behavior: 'smooth' })}
            onBookRepair={() => document.getElementById('repairs-section')?.scrollIntoView({ behavior: 'smooth' })}
          />

          {/* Categories Horizontal Tabs bar */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-12">
            <Categories
              activeCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              products={products}
              wishlist={wishlist}
            />
          </div>

          {/* Core Catalog Products Section */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 flex-1" id="store-catalog">
            
            {/* Dynamic Section Header & Search Bar combo */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
              
              <div>
                <h2 className="text-xl sm:text-2xl font-display font-extrabold text-gray-950 tracking-tight flex items-center space-x-2">
                  <span>{selectedCategory === 'All' ? 'Complete Electronics Catalog' : `${selectedCategory} Collection`}</span>
                  <span className="text-xs font-mono text-gray-400 font-normal">({filteredProducts.length} items found)</span>
                </h2>
                <p className="text-xs text-gray-500 font-sans">
                  Inspected, fully certified authentic tech with local GHS warranties in Accra.
                </p>
              </div>

              {/* Catalog Search input */}
              <div className="relative w-full md:max-w-xs">
                <input
                  type="text"
                  placeholder="Search products, brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2.5 pl-10 rounded-xl border border-gray-200 text-xs bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/10 focus:border-[#FF6B00] transition-all"
                />
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              </div>

            </div>

            {/* Dynamic products listing grid */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-white border border-gray-100 rounded-3xl space-y-3 max-w-lg mx-auto">
                <Database className="w-12 h-12 text-gray-300 mx-auto" />
                <h3 className="font-display font-bold text-gray-800">No Premium Devices Match Your Search</h3>
                <p className="text-xs text-gray-500 font-sans max-w-sm mx-auto">
                  We couldn't locate details for "{searchQuery}". Ask our **SwiftCom AI Assistant** on the bottom right to locate or recommend custom alternatives!
                </p>
                <button
                  onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                  className="bg-[#FF6B00] text-white font-bold text-xs px-5 py-2 rounded-xl"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpenQuickView={setSelectedProduct}
                    onAddToCart={(p) => handleAddToCart(p)}
                    isWishlisted={wishlist.some(w => w.id === product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    isCompared={compareList.some(c => c.id === product.id)}
                    onToggleCompare={handleToggleCompare}
                  />
                ))}
              </div>
            )}

          </main>

          {/* Embedded certified diagnostics repair form scheduler */}
          <RepairBookingComponent
            onAddBooking={handleAddRepairBooking}
            activeBookings={repairs}
          />

          {/* Local SEO Blog post guidelines section */}
          <BlogSection blogs={blogs} />
        </>
      )}

      {/* Footer layout */}
      <footer className="bg-[#111827] text-gray-400 py-12 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-[#FF6B00] flex items-center justify-center font-display font-extrabold text-white text-base">S</div>
              <span className="font-display font-extrabold text-base text-white tracking-tight">SwiftCom Electronics</span>
            </div>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              Ghana's premier authentic smartphone and computer electronics megastore. Providing premium GHS hardware warranties, diagnostic repairs, and custom MoMo COD next-day express delivery.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-display font-extrabold text-xs text-white uppercase tracking-wider">Accra Showroom Hours</h4>
            <p className="font-mono">{settings.hours}</p>
            <p className="flex items-center space-x-1.5 text-gray-400 font-sans">
              <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>{settings.address}</span>
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-display font-extrabold text-xs text-white uppercase tracking-wider">Customer Support Hotline</h4>
            <p className="flex items-center space-x-1.5 font-mono">
              <Phone className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              <span>{settings.contactPhone}</span>
            </p>
            <p className="text-gray-500 font-sans">MoMo Paybill support desk active 24/7. SMS diagnostics notifications delivered instantly.</p>
            <div className="pt-1.5">
              <a
                href={`https://wa.me/233245116789?text=Hello%20SwiftCom%20Electronics%20Accra,%20I%20have%20an%20inquiry%20about%20your%20laptops%20and%20smartphones.%20Could%20you%20please%20help%20me%3F`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-md hover:scale-103"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-display font-extrabold text-xs text-white uppercase tracking-wider">Grounded AI Consultant</h4>
            <p className="text-gray-400 font-sans">Tap the orange floating speech balloon on the bottom right to query specifications, find stock, or compare laptop CPU configurations instantly.</p>
          </div>

        </div>

        <div className="max-w-7xl mx-auto border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-[11px] text-gray-500">
          <p>© {new Date().getFullYear()} SwiftCom Electronics Inc, Accra. All Rights Reserved. Fully Certified Hardware Warranty.</p>
          <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2 sm:mt-0 justify-center">
            <a href="#store-catalog" className="hover:text-white">Shop Catalog</a>
            <a href="#repairs-section" className="hover:text-white">Priority repairs</a>
            <a href="#blog-section" className="hover:text-white">Ghana Tech Articles</a>
            <button 
              onClick={() => setIsAdminOpen(true)} 
              className="text-[#FF6B00] hover:text-[#E05E00] font-bold cursor-pointer transition-colors"
            >
              ★ Admin Dashboard Control Panel
            </button>
          </div>
        </div>
      </footer>

      {/* FLOATING COMPARE BAR STATUS IF RELEVANT */}
      {compareList.length > 0 && (
        <div className="fixed bottom-24 left-6 z-40 bg-gray-900 text-white rounded-2xl px-4 py-3 border border-gray-800 shadow-2xl flex items-center space-x-3 text-xs">
          <SlidersHorizontal className="w-4 h-4 text-[#FF6B00] animate-bounce-slow" />
          <span className="font-semibold">Comparing {compareList.length} device specs</span>
          <button
            onClick={() => setIsCompareOpen(true)}
            className="bg-[#FF6B00] hover:bg-[#E05E00] text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            Open Specs Chart
          </button>
        </div>
      )}

      {/* FLOATING MINI-CART SUMMARY AT WORK */}
      {cart.length > 0 && (
        <div className="fixed bottom-38 right-6 z-40">
          <button
            onClick={() => setIsCheckoutOpen(true)}
            className="flex items-center space-x-2 bg-gray-950 hover:bg-gray-900 text-white font-bold px-4 py-3 rounded-full shadow-2xl hover:scale-103 transition-transform border border-gray-800 cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 text-[#FF6B00]" />
            <span className="text-xs">Checkout ({cart.reduce((sum, item) => sum + item.quantity, 0)})</span>
          </button>
        </div>
      )}

      {/* ACTIVE MODAL DRAWER OVERLAYS */}

      {/* 1. Auth Login / SignUp Modal */}
      {isAuthModalOpen && (
        <AuthModal
          onClose={() => setIsAuthModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {/* 2. Admin Dashboard Control Panel */}
      {isAdminOpen && (
        <AdminDashboard
          products={products}
          repairs={repairs}
          orders={orders}
          coupons={coupons}
          settings={settings}
          onClose={() => setIsAdminOpen(false)}
          onAddProduct={handleAddProductAdmin}
          onUpdateProduct={handleUpdateProductAdmin}
          onDeleteProduct={handleDeleteProductAdmin}
          onUpdateRepair={handleUpdateRepairAdmin}
          onUpdateOrder={handleUpdateOrderAdmin}
          onSaveSettings={handleSaveSettingsAdmin}
        />
      )}

      {/* 3. Detailed Product specifications view modal with star reviews */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          orders={orders}
          currentUser={currentUser}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          isWishlisted={wishlist.some(w => w.id === selectedProduct.id)}
          onToggleWishlist={handleToggleWishlist}
          isCompared={compareList.some(c => c.id === selectedProduct.id)}
          onToggleCompare={handleToggleCompare}
          onProductUpdate={handleProductUpdate}
        />
      )}

      {/* 4. Side-by-side spec comparison table overlay */}
      {isCompareOpen && (
        <CompareModal
          compareList={compareList}
          onClose={() => setIsCompareOpen(false)}
          onRemoveFromCompare={handleToggleCompare}
          onAddToCart={(p) => handleAddToCart(p)}
        />
      )}

      {/* 5. Multistep cart drawer checkout with Accra logistics shipping & Paystack live simulations */}
      {isCheckoutOpen && (
        <CheckoutModal
          cart={cart}
          user={currentUser}
          onClose={() => setIsCheckoutOpen(false)}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveFromCart}
          onCheckoutSubmit={handleCheckoutSubmit}
          coupons={coupons}
          deliveryFeeAccra={settings.deliveryFeeAccra}
          deliveryFeeOther={settings.deliveryFeeOther}
          onTrackOrder={(orderId) => {
            setTrackingOrderId(orderId);
            setIsTrackingOpen(true);
          }}
        />
      )}

      {/* 6. Smart floating assistant drawer chat consultant */}
      <AiAssistant 
        compareList={compareList}
        onOpenCompare={() => setIsCompareOpen(true)}
      />

      {/* 7. Dedicated Loyalty Program and rewards lounge */}
      {isLoyaltyOpen && currentUser && (
        <LoyaltyProgram
          user={currentUser}
          orders={orders}
          coupons={coupons}
          onClose={() => setIsLoyaltyOpen(false)}
          onUserUpdate={(updatedUser) => setCurrentUser(updatedUser)}
          onAddCoupon={(newCoupon) => setCoupons(prev => [newCoupon, ...prev])}
          onTrackOrder={(orderId) => {
            setTrackingOrderId(orderId);
            setIsTrackingOpen(true);
            setIsLoyaltyOpen(false);
          }}
        />
      )}

      {/* 8. Order Tracking Modal component */}
      {isTrackingOpen && (
        <OrderTrackingModal
          orders={orders}
          onClose={() => {
            setIsTrackingOpen(false);
            setTrackingOrderId('');
          }}
          initialOrderId={trackingOrderId}
        />
      )}

    </div>
  );
}
