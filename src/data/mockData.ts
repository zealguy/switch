import { Product, BlogPost, Coupon } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-iphone-17-pro',
    name: 'Apple iPhone 17 Pro (256GB, Sunburst Orange)',
    category: 'Smartphones',
    brand: 'Apple',
    price: 22500,
    originalPrice: 24000,
    rating: 5.0,
    images: [
      '/src/assets/images/iphone_17_pro_orange_1783937444706.jpg',
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'The next era of mobile masterfulness has arrived. The Apple iPhone 17 Pro features a state-of-the-art Sunburst Orange Titanium chassis, housing the groundbreaking Apple A19 Pro (2nm) processor. It offers the absolute best iPhone cameras ever designed with three 48MP sensors that capture unmatched dynamic range, professional colors, and 8x optical zoom. Engineered with high-strength ceramic shield glass, customizable Action Button, and built-in offline satellite safety links.',
    specifications: {
      'Display': '6.3-inch Super Retina XDR OLED, 120Hz ProMotion (2622 x 1206 pixels)',
      'Processor': 'Apple A19 Pro (2nm Architecture)',
      'Camera': '48MP Wide (24mm, ƒ/1.78) + 48MP Ultra-Wide (13mm, ƒ/2.2) + 48MP Telephoto (8x Optical Zoom)',
      'Storage': '256GB (Also available in 512GB & 1TB)',
      'OS': 'iOS 26 (With Adaptive intelligence)',
      'Weight': '206g',
      'Dimensions': '150 x 71.9 x 8.8mm'
    },
    tags: ['New', 'Featured', 'iPhone 17', 'A19 Pro', 'Premium'],
    inventory: 15,
    featured: true,
    deal: true,
    variants: [
      { name: 'Storage', options: ['256GB', '512GB', '1TB'] },
      { name: 'Color', options: ['Sunburst Orange', 'Natural Titanium', 'Midnight Black'] }
    ],
    reviews: [
      { id: 'r-ip17-1', userName: 'Kofi Kinaata', rating: 5, comment: 'The orange finish looks crazy! Hands down the best camera system on a phone. The 8x optical zoom is super clear.', date: '2026-07-12' },
      { id: 'r-ip17-2', userName: 'Naa Lamiley', rating: 5, comment: 'Incredibly lightweight considering the power. Apple has done it again. SwiftCom delivered to my office in Adabraka in under 2 hours!', date: '2026-07-13' }
    ],
    seoTitle: 'Buy Apple iPhone 17 Pro in Accra, Ghana | SwiftCom Electronics',
    seoDescription: 'Order the new Apple iPhone 17 Pro in Sunburst Orange Titanium at SwiftCom. Best price in Accra, fast delivery, full hardware warranty, and 8x zoom.',
    seoKeywords: ['iphone 17 pro', 'apple ghana', 'orange iphone', 'buy iphone accra', 'swiftcom electronics']
  },
  {
    id: 'prod-hp-omen',
    name: 'HP Omen 16-c0009ne Gaming Laptop',
    category: 'Laptops',
    brand: 'HP',
    price: 10800,
    originalPrice: 12500,
    rating: 4.9,
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1625842268584-8f3bd5198e5b?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1618424181497-157f25b6ddd5?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'Experience elite gaming performance with the HP Omen 16-c0009ne Gaming Laptop. Powered by the AMD Ryzen™ 7 Processor and AMD Radeon™ RX 6600M 8GB Graphics, this laptop delivers exceptional speed, smooth gameplay, and powerful multitasking performance. The 16.1-inch Full HD display provides stunning visuals, while the 16GB RAM and ultra-fast 1TB SSD ensure lightning-fast responsiveness whether gaming, editing videos, streaming, or handling demanding workloads. Designed with gamers, creators, students, and professionals in mind, the HP Omen offers premium build quality, advanced cooling technology, and a stylish silver finish.',
    specifications: {
      'Display': '16.1-inch Full HD (1920 x 1080) IPS, 144Hz, micro-edge',
      'Processor': 'AMD Ryzen™ 7 5800H (8 Cores, Up to 4.4 GHz)',
      'Graphics': 'AMD Radeon™ RX 6600M (8GB GDDR6 Dedicated)',
      'Memory': '16GB DDR4 RAM (High-Speed)',
      'Storage': '1TB PCIe NVMe M.2 SSD',
      'OS': 'Windows 10 Home (Upgradable to Windows 11)',
      'Keyboard': 'Four-zone RGB Backlit Keyboard',
      'Cooling': 'Omen Tempest Cooling Technology'
    },
    tags: ['New', 'Gaming', 'Ryzen 7', 'RX 6600M', 'Premium'],
    inventory: 5,
    featured: true,
    deal: true,
    variants: [
      { name: 'Memory', options: ['16GB RAM', '32GB RAM'] },
      { name: 'Storage', options: ['1TB SSD', '2TB SSD'] }
    ],
    reviews: [
      { id: 'r-omen-1', userName: 'Kweku Boateng', rating: 5, comment: 'Pure gaming beast! Running Cyberpunk and GTA V on ultra settings flawlessly in Kumasi. Thermal performance is stellar.', date: '2026-07-03' },
      { id: 'r-omen-2', userName: 'Esi Amankwah', rating: 5, comment: 'I use this for video editing and 3D architecture rendering at Osu. The render speeds are extremely fast. Beautiful premium build.', date: '2026-07-05' }
    ]
  },
  {
    id: 'prod-1',
    name: 'Apple iPhone 15 Pro Max (256GB, Titanium)',
    category: 'Smartphones',
    brand: 'Apple',
    price: 18500,
    originalPrice: 19500,
    rating: 4.9,
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1695048132924-f7a935574fca?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'The Apple iPhone 15 Pro Max features a strong and lightweight aerospace-grade titanium design. Powered by the A17 Pro chip for next-level gaming performance and a powerful 7-camera system with a 5x Telephoto lens.',
    specifications: {
      'Display': '6.7-inch Super Retina XDR OLED, 120Hz',
      'Processor': 'Apple A17 Pro (3nm)',
      'Camera': '48MP Main + 12MP Ultra Wide + 12MP 5x Telephoto',
      'Battery': '4441 mAh with 25W fast charging',
      'Storage': '256GB',
      'OS': 'iOS 17'
    },
    tags: ['New', 'Premium', 'Best Seller', 'iOS'],
    inventory: 12,
    featured: true,
    deal: true,
    variants: [
      { name: 'Color', options: ['Natural Titanium', 'Blue Titanium', 'Black Titanium'] }
    ],
    reviews: [
      { id: 'r1', userName: 'Kojo Mensah', rating: 5, comment: 'Super fast delivery in Accra! Genuine Apple product. Excellent camera.', date: '2026-06-20' },
      { id: 'r2', userName: 'Ama Serwaa', rating: 5, comment: 'The natural titanium looks very rich. Fast charging works well.', date: '2026-06-25' }
    ]
  },
  {
    id: 'prod-2',
    name: 'Samsung Galaxy S24 Ultra (512GB, Titanium Gray)',
    category: 'Smartphones',
    brand: 'Samsung',
    price: 17800,
    originalPrice: 18800,
    rating: 4.8,
    images: [
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1707151022137-b952b11ff182?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'Welcome to the era of mobile AI. With Galaxy S24 Ultra in your hands, you can unleash whole new levels of creativity, productivity and possibility, starting with the most important device in your life: your smartphone.',
    specifications: {
      'Display': '6.8-inch Dynamic AMOLED 2X, 120Hz',
      'Processor': 'Snapdragon 8 Gen 3 for Galaxy',
      'Camera': '200MP Main + 50MP Periscope + 10MP Telephoto + 12MP Ultra Wide',
      'Battery': '5000 mAh with 45W fast charging',
      'Storage': '512GB',
      'OS': 'Android 14, One UI 6.1'
    },
    tags: ['New', 'Premium', 'AI Feature', 'Android'],
    inventory: 8,
    featured: true,
    deal: false,
    variants: [
      { name: 'Color', options: ['Titanium Gray', 'Titanium Black', 'Titanium Yellow'] }
    ],
    reviews: [
      { id: 'r3', userName: 'Emmanuel Osei', rating: 5, comment: 'The zoom is out of this world. Best Android device in 2026.', date: '2026-06-18' }
    ]
  },
  {
    id: 'prod-3',
    name: 'Apple iPhone 13 Pro (128GB, Sierra Blue - Grade A Used)',
    category: 'Used Phones',
    brand: 'Apple',
    price: 7800,
    originalPrice: 8500,
    rating: 4.6,
    images: [
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'Premium pre-owned Grade A Apple iPhone 13 Pro. Clean screen, fully functional, 88%+ battery health capacity. Includes a generic box and high-quality charging cable. Comes with a 3-month warranty from SwiftCom.',
    specifications: {
      'Display': '6.1-inch Super Retina XDR OLED, 120Hz',
      'Processor': 'Apple A15 Bionic',
      'Camera': '12MP Main + 12MP Telephoto + 12MP Ultra Wide',
      'Battery': '3095 mAh (88%+ Battery Health)',
      'Storage': '128GB',
      'OS': 'iOS 15 (Upgradable to iOS 17)'
    },
    tags: ['Used', 'Grade A', 'Sierra Blue', 'Budget Premium'],
    inventory: 5,
    featured: false,
    deal: true,
    reviews: [
      { id: 'r4', userName: 'Yaa Boateng', rating: 4, comment: 'Very minor scratch on the frame but screen is pristine. Battery life is excellent!', date: '2026-06-05' }
    ]
  },
  {
    id: 'prod-4',
    name: 'Tecno Phantom V Fold (512GB, Black)',
    category: 'Smartphones',
    brand: 'Tecno',
    price: 11200,
    originalPrice: 12500,
    rating: 4.7,
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'Experience foldability with Tecno’s premium Phantom V Fold. Expanding into an immersive 7.85-inch main screen with smooth dual LTPO displays and a multi-camera system for beautiful photography.',
    specifications: {
      'Display': '7.85-inch Foldable AMOLED, 120Hz (Main), 6.42-inch (Cover)',
      'Processor': 'MediaTek Dimensity 9000+',
      'Camera': '50MP Main + 50MP Telephoto + 13MP Ultra Wide',
      'Battery': '5000 mAh with 45W fast charging',
      'Storage': '512GB',
      'OS': 'Android 13, HiOS Fold'
    },
    tags: ['New', 'Foldable', 'Local Favorite'],
    inventory: 4,
    featured: true,
    deal: false,
    variants: [
      { name: 'Color', options: ['Black', 'White'] }
    ],
    reviews: []
  },
  {
    id: 'prod-5',
    name: 'Infinix Note 40 Pro+ 5G (256GB, Obsidian Black)',
    category: 'Smartphones',
    brand: 'Infinix',
    price: 4950,
    originalPrice: 5200,
    rating: 4.5,
    images: [
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'Super-fast 100W multi-charge technology! Infinix Note 40 Pro+ 5G delivers stunning visuals with its 3D Curved AMOLED 120Hz display, a stellar 108MP main camera, and powerful MediaTek Dimensity processor.',
    specifications: {
      'Display': '6.78-inch 3D Curved AMOLED, 120Hz',
      'Processor': 'MediaTek Dimensity 7020 5G',
      'Camera': '108MP Main + 2MP Depth + 2MP Macro',
      'Battery': '4600 mAh with 100W All-Round FastCharge',
      'Storage': '256GB',
      'OS': 'Android 14, XOS 14'
    },
    tags: ['New', 'Fast Charging', 'Great Value'],
    inventory: 20,
    featured: false,
    deal: false,
    reviews: [
      { id: 'r5', userName: 'Kofi Larbi', rating: 5, comment: 'Charges from 0 to 50% in like 10 minutes. Absolute beast of a budget phone!', date: '2026-07-02' }
    ]
  },
  {
    id: 'prod-6',
    name: 'Anker Soundcore Liberty 4 NC Earbuds',
    category: 'Earbuds',
    brand: 'Anker',
    price: 1100,
    originalPrice: 1300,
    rating: 4.7,
    images: [
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'Reduce noise by up to 98.5% with Anker’s advanced Liberty 4 NC. Features high-res wireless audio, custom hearID profile, up to 50 hours of battery life with case, and crisp calling microphones.',
    specifications: {
      'Battery Life': 'Up to 10 hours (50 hours with case)',
      'Noise Cancellation': 'Active Noise Cancelling (ANC)',
      'Water Resistance': 'IPX4',
      'Connectivity': 'Bluetooth 5.3, LDAC support'
    },
    tags: ['New', 'Audio', 'Best ANC'],
    inventory: 35,
    featured: true,
    deal: true,
    reviews: []
  },
  {
    id: 'prod-7',
    name: 'Lenovo Legion 5 Gaming Laptop (AMD Ryzen 7, 16GB RAM, 1TB SSD, RTX 4060)',
    category: 'Laptops',
    brand: 'Lenovo',
    price: 19800,
    originalPrice: 21500,
    rating: 4.8,
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'Level up your gaming and heavy programming tasks. Equipped with an AMD Ryzen 7 7840HS processor, NVIDIA GeForce RTX 4060 GPU, 16GB of DDR5 RAM, and a superfast 1TB PCIe NVMe SSD.',
    specifications: {
      'Display': '15.6-inch WQXGA IPS, 165Hz',
      'Processor': 'AMD Ryzen 7 7840HS (8 Cores)',
      'Graphics': 'NVIDIA GeForce RTX 4060 (8GB GDDR6)',
      'Memory': '16GB DDR5 5600MHz',
      'Storage': '1TB NVMe PCIe Gen4 SSD',
      'OS': 'Windows 11 Home'
    },
    tags: ['New', 'Gaming', 'Programming', 'RTX 4060'],
    inventory: 6,
    featured: true,
    deal: false,
    reviews: [
      { id: 'r6', userName: 'Michael Tetteh', rating: 5, comment: 'Amazing performance. Running high-end games and Docker seamlessly.', date: '2026-06-29' }
    ]
  },
  {
    id: 'prod-8',
    name: 'HP Pavilion 15 (Intel Core i5, 16GB RAM, 512GB SSD)',
    category: 'Laptops',
    brand: 'HP',
    price: 11500,
    originalPrice: 12500,
    rating: 4.5,
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'The versatile HP Pavilion 15 delivers premium power in an ultra-portable profile. Perfect for college students, office tasks, and content creators looking for solid day-to-day productivity.',
    specifications: {
      'Display': '15.6-inch Full HD Micro-edge Display',
      'Processor': 'Intel Core i5-1335U (13th Gen)',
      'Memory': '16GB DDR4 RAM',
      'Storage': '512GB PCIe NVMe M.2 SSD',
      'OS': 'Windows 11 Pro'
    },
    tags: ['New', 'Student Friendly', 'Business'],
    inventory: 15,
    featured: false,
    deal: true,
    reviews: []
  },
  {
    id: 'prod-9',
    name: 'Samsung Galaxy Watch 6 Classic (47mm, LTE)',
    category: 'Smartwatches',
    brand: 'Samsung',
    price: 4800,
    originalPrice: 5300,
    rating: 4.6,
    images: [
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'A timeless look with a rotating bezel. Galaxy Watch 6 Classic offers comprehensive sleep analysis, dynamic body composition tracking, personalized heart rate zones, and LTE direct calling.',
    specifications: {
      'Display': '1.5-inch Super AMOLED (Rotating Bezel)',
      'Connectivity': 'LTE + Bluetooth + Wi-Fi + GPS',
      'Sensors': 'BioActive Sensor, Temperature, ECG',
      'OS': 'Wear OS Powered by Samsung'
    },
    tags: ['New', 'Fitness', 'Premium Smartwatch'],
    inventory: 10,
    featured: false,
    deal: false,
    reviews: []
  },
  {
    id: 'prod-10',
    name: 'Oraimo Traveler 4 20000mAh Power Bank (20W Fast Charge)',
    category: 'Power Banks',
    brand: 'Infinix', // Using Infinix as brand proxy or Oraimo
    price: 450,
    originalPrice: 550,
    rating: 4.7,
    images: [
      'https://images.unsplash.com/photo-1609592424109-dd9892f1b17c?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'Never run out of power with Oraimo Traveler 4. Offers massive 20000mAh capacity, 20W PD/QC fast charging for quick power injections, premium leather textured grip, and intelligent charging safety protections.',
    specifications: {
      'Capacity': '20000mAh',
      'Ports': 'USB-C In/Out, 2x USB-A Output',
      'Fast Charge': '20W PD3.0 & QC3.0',
      'Safety': 'Multi-protect system'
    },
    tags: ['New', 'Must-Have', 'Accessories', 'Power'],
    inventory: 50,
    featured: false,
    deal: true,
    reviews: [
      { id: 'r7', userName: 'Elizabeth Ansah', rating: 5, comment: 'In Accra, where lights can go off, this power bank is a lifesaver. Extremely reliable!', date: '2026-07-04' }
    ]
  },
  {
    id: 'prod-11',
    name: 'Anker Nano II 65W GaN II Wall Charger',
    category: 'Chargers',
    brand: 'Anker',
    price: 390,
    originalPrice: 450,
    rating: 4.8,
    images: [
      'https://images.unsplash.com/photo-1541845157-a6d2d100c931?w=800&auto=format&fit=crop&q=80'
    ],
    description: 'Power your smartphones, tablets, and USB-C laptops from a single, tiny GaN wall charger. Up to 65W charging output, 58% smaller than typical silicon-based chargers.',
    specifications: {
      'Output': '65W Max',
      'Technology': 'GaN II Fast Charging',
      'Ports': '1x USB-C',
      'Compatibility': 'MacBook, iPad, iPhones, Samsung S-Series'
    },
    tags: ['New', 'Essential', 'Compact Power'],
    inventory: 40,
    featured: false,
    deal: false,
    reviews: []
  }
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'Buying Guide: Premium Brand New vs. Grade A Used iPhones in Accra',
    category: 'Buying Guides',
    excerpt: 'Is it worth buying a Grade A pre-owned iPhone or should you go all out for brand new? We look at prices, warranties, and device health to help you decide.',
    content: `When searching for a smartphone in Accra, one of the most common dilemmas buyers face is whether to purchase a **Brand New** phone in a sealed box, or save thousands of Ghana Cedis by opting for a **Grade A Used** (or "pre-owned") device.

At SwiftCom Electronics, we process hundreds of device sales weekly, and here is our honest expert breakdown to guide your next purchase.

### 1. The Price Difference
The most obvious advantage of a Grade A pre-owned device is the cost. For example, a brand new iPhone 15 Pro Max can retail around **GHS 18,500**. Meanwhile, a Grade A pre-owned iPhone 13 Pro Max sits around **GHS 8,500** to **GHS 9,500**. You can literally save up to 50% while still getting a premium OLED screen, outstanding battery capacity, and magnificent pro cameras.

### 2. What Exactly is "Grade A Used"?
Many buyers are scared of used phones because they imagine beat-up screens or cracked back glass. However, **Grade A** represents the absolute highest standard in pre-owned tech:
- **Flawless Cosmetics:** Almost zero visible scratches, dents, or scuffs on the chassis.
- **Strict Diagnostics:** 100% of internal hardware (Face ID, microphones, speakers, cameras) is verified to operate identically to a brand new device.
- **Excellent Battery Health:** At SwiftCom, we guarantee all Grade A used phones have a battery health capacity of **85% or higher**.

### 3. Warranty and Peace of Mind
A brand new phone comes with an Apple/Samsung 1-year manufacturer warranty. At SwiftCom, we offer a **3-month comprehensive warranty** on all Grade A pre-owned devices. This covers any spontaneous software bugs or display glitches, giving you ultimate peace of mind.

### Our Final Recommendation
If you have the financial freedom and love having the absolute latest tech with a beautiful unboxing experience, go **Brand New**.
However, if you want high-end premium features (like 120Hz scrolling, high-quality zoom photography, and titanium frames) without breaking your bank account, **Grade A Used** is easily the smartest financial decision you can make in Ghana today!`,
    image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&auto=format&fit=crop&q=80',
    author: 'Daniel Lamptey (Lead Tech Advisor)',
    date: '2026-06-15',
    readTime: '4 min read'
  },
  {
    id: 'blog-2',
    title: '5 Common Signs Your Smartphone Battery Needs Instant Replacement',
    category: 'Repairs',
    excerpt: 'Is your phone dying in the middle of a business call? Learn the top signs of battery degradation and how SwiftCom Accra handles replacement in under 30 minutes.',
    content: `In our hot tropical climate here in Accra, smartphone batteries tend to degrade slightly faster due to ambient temperatures and frequent heavy charging during power drops. 

A degraded battery does not just make your phone die fast; it can also slow down your processor and, in worst-case scenarios, swell and crack your screen. Here are the 5 warning signs you should never ignore:

### 1. The Phone Dies Suddenly at 20% or 30%
If you are walking around Circle or East Legon and your phone instantly shuts down when it shows 25% battery, this is a clear sign of unstable battery chemistry. The phone’s operating system can no longer read the voltage correctly.

### 2. Your Phone Gets Extremely Hot While Charging
While minor warming is normal, if your device feels like a hot kettle when connected to a charger, your battery is meeting high internal resistance. This is both dangerous and highly inefficient.

### 3. Battery Health Percentage is Below 80%
For iPhone users, you can check this in **Settings > Battery > Battery Health**. If it is below 80%, iOS will automatically throttle your peak CPU speeds to prevent sudden shutdowns, making your phone feel sluggish.

### 4. The Screen Starts to Lift or Separate
This is a critical emergency! If you see the left or right edge of your screen popping up or showing a slight gap from the frame, the battery is likely swelling. Bring it to SwiftCom instantly for safe disposal and swap.

### How SwiftCom Accra Can Help
At SwiftCom, we offer professional, guaranteed original battery replacements for iPhones, Samsungs, and Tecnos. 
- **Time:** Done in under 30 minutes by our certified technicians.
- **Safety:** We use premium anti-static tools to prevent motherboard damage.
- **Warranty:** Enjoy 3 full months of performance warranty!`,
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=80',
    author: 'Michael Tetteh (Lead Repair Engineer)',
    date: '2026-07-01',
    readTime: '3 min read'
  }
];

export const MOCK_COUPONS: Coupon[] = [
  { code: 'SWIFTWELCOME', discountType: 'percentage', value: 10, minSpend: 200, expiryDate: '2026-12-31' },
  { code: 'ACCRAFREE', discountType: 'fixed', value: 50, minSpend: 1000, expiryDate: '2026-09-30' },
  { code: 'MOMOSAVE', discountType: 'percentage', value: 5, expiryDate: '2026-08-31' }
];
