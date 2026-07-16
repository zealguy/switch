import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingCart, 
  MapPin, 
  Locate, 
  Info, 
  ShieldCheck, 
  Truck, 
  Activity, 
  Check, 
  Star, 
  ChevronLeft, 
  ChevronRight, 
  ArrowLeftRight, 
  Share2, 
  Smartphone, 
  Plus, 
  Heart, 
  ArrowLeft,
  Flame,
  Award,
  Zap,
  CheckCircle,
  HelpCircle,
  Cpu,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem } from '../types';

interface DeliveryLocation {
  name: string;
  lat: number;
  lng: number;
  time: string;
  fee: number;
}

const ACCRA_LOCATIONS: DeliveryLocation[] = [
  { name: 'East Legon', lat: 5.632, lng: -0.163, time: '2 - 3 Hours', fee: 35 },
  { name: 'Circle', lat: 5.561, lng: -0.207, time: '30 - 60 Mins', fee: 20 },
  { name: 'Osu', lat: 5.556, lng: -0.183, time: '1 - 2 Hours', fee: 25 },
];

interface HpOmenProductPageProps {
  products: Product[];
  compareList: Product[];
  wishlist: Product[];
  onAddToCart: (product: Product, variant?: Record<string, string>) => void;
  onToggleCompare: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  onBackToHome: () => void;
}

export default function HpOmenProductPage({
  products,
  compareList,
  wishlist,
  onAddToCart,
  onToggleCompare,
  onToggleWishlist,
  onBackToHome
}: HpOmenProductPageProps) {
  // Find HP Omen from products if it exists, or use a default
  const product = products.find(p => p.id === 'prod-hp-omen') || {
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
    ]
  };

  // Image slider and zoom states
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [isZoomed, setIsZoomed] = useState(false);

  // Delivery Location states
  const [selectedLocation, setSelectedLocation] = useState<string>('East Legon');
  const [isDetecting, setIsDetecting] = useState<boolean>(false);
  const [detectionMessage, setDetectionMessage] = useState<string>('');

  // Variants selection states
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({
    'Memory': '16GB RAM',
    'Storage': '1TB SSD'
  });

  // Sticky Buy Bar state
  const [showStickyBar, setShowStickyBar] = useState(false);

  // Comparison module states
  const [comparisonTargetId, setComparisonTargetId] = useState<string>('prod-7'); // default: Lenovo Legion

  // Persistent Reviews list state
  const [reviews, setReviews] = useState([
    { id: 'r-omen-1', userName: 'Kweku Boateng', rating: 5, comment: 'Pure gaming beast! Running Cyberpunk and GTA V on ultra settings flawlessly in Kumasi. Thermal performance is stellar.', date: '2026-07-03' },
    { id: 'r-omen-2', userName: 'Esi Amankwah', rating: 5, comment: 'I use this for video editing and 3D architecture rendering at Osu. The render speeds are extremely fast. Beautiful premium build.', date: '2026-07-05' }
  ]);

  // Review Form state
  const [newReview, setNewReview] = useState({ userName: '', rating: 5, comment: '' });
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Scroll detection for sticky buy now bar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowStickyBar(true);
      } else {
        setShowStickyBar(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Hover image zoom calculations
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  // Location detection
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setDetectionMessage('Geolocation is not supported by your browser.');
      setTimeout(() => setDetectionMessage(''), 3000);
      return;
    }
    setIsDetecting(true);
    setDetectionMessage('Detecting nearest Accra hub...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        let nearestLoc = ACCRA_LOCATIONS[0];
        let minDistance = Infinity;

        const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
          const R = 6371; // Earth radius in km
          const dLat = (lat2 - lat1) * Math.PI / 180;
          const dLon = (lon2 - lon1) * Math.PI / 180;
          const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
          return R * c;
        };

        ACCRA_LOCATIONS.forEach((loc) => {
          const dist = getDistance(latitude, longitude, loc.lat, loc.lng);
          if (dist < minDistance) {
            minDistance = dist;
            nearestLoc = loc;
          }
        });

        setSelectedLocation(nearestLoc.name);
        setIsDetecting(false);
        setDetectionMessage(`Nearest location selected: ${nearestLoc.name}`);
        setTimeout(() => setDetectionMessage(''), 4000);
      },
      (error) => {
        setIsDetecting(false);
        setDetectionMessage('Location access denied. Please select manually.');
        setTimeout(() => setDetectionMessage(''), 4000);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  // Review Submitting Handler
  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.userName.trim() || !newReview.comment.trim()) {
      alert('Please fill out all fields in the review form.');
      return;
    }

    const createdReview = {
      id: `r-omen-new-${Date.now()}`,
      userName: newReview.userName,
      rating: newReview.rating,
      comment: newReview.comment,
      date: new Date().toISOString().split('T')[0]
    };

    setReviews(prev => [createdReview, ...prev]);
    setNewReview({ userName: '', rating: 5, comment: '' });
    setReviewSuccess(true);
    setTimeout(() => setReviewSuccess(false), 3500);
  };

  // Pre-fill WhatsApp URL link generator
  const getWhatsAppLink = (isDelivery = false) => {
    const textMsg = isDelivery 
      ? `Hello SwiftCom Accra! I would like to request high-speed DELIVERY for the HP Omen 16-c0009ne Gaming Laptop (GH₵ 10,800). Selected Location: ${selectedLocation}, Estimated delivery: ${ACCRA_LOCATIONS.find(l => l.name === selectedLocation)?.time}. Please confirm my priority order!`
      : `Hello SwiftCom Accra! I would like to order the HP Omen 16-c0009ne Gaming Laptop (GH₵ 10,800) with Memory: ${selectedVariants['Memory']} and Storage: ${selectedVariants['Storage']}. Please let me know how to make my payment.`;
    
    return `https://wa.me/233547956875?text=${encodeURIComponent(textMsg)}`;
  };

  // Filter comparison options (only other laptops in database)
  const comparisonLaptops = products.filter(p => p.category === 'Laptops' && p.id !== 'prod-hp-omen');
  const targetComparison = products.find(p => p.id === comparisonTargetId) || products.find(p => p.id === 'prod-7');

  const averageRating = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);

  return (
    <div className="bg-gray-950 text-gray-100 min-h-screen font-sans selection:bg-blue-600/35 selection:text-white">
      
      {/* Breadcrumb / Top Bar */}
      <div className="border-b border-gray-900 bg-gray-950/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <button 
            onClick={onBackToHome}
            className="flex items-center space-x-2 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors bg-blue-500/5 hover:bg-blue-500/10 px-3 py-1.5 rounded-xl border border-blue-500/10 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to SwiftCom Catalog</span>
          </button>

          <div className="hidden md:flex items-center space-x-2 text-xs text-gray-500 font-mono">
            <span>Home</span>
            <span>/</span>
            <span>Products</span>
            <span>/</span>
            <span>Laptops</span>
            <span>/</span>
            <span className="text-gray-300">HP Omen 16-c0009ne</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onToggleWishlist(product as Product)}
              className="p-2 bg-gray-900 hover:bg-gray-850 rounded-xl border border-gray-800 hover:border-gray-700 transition-colors text-gray-400 hover:text-red-500"
              title="Add to Wishlist"
            >
              <Heart className={`w-4 h-4 ${wishlist.some(w => w.id === 'prod-hp-omen') ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
            <button
              onClick={() => onToggleCompare(product as Product)}
              className="p-2 bg-gray-900 hover:bg-gray-850 rounded-xl border border-gray-800 hover:border-gray-700 transition-colors text-gray-400 hover:text-blue-400"
              title="Compare Specifications"
            >
              <ArrowLeftRight className={`w-4 h-4 ${compareList.some(c => c.id === 'prod-hp-omen') ? 'text-blue-400' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* LEFT: IMMERSIVE GALLERY SLIDER WITH ZOOM */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Main Interactive Zoom Stage */}
            <div 
              className="relative aspect-video bg-gray-900 rounded-3xl overflow-hidden border border-gray-800/80 shadow-2xl group cursor-zoom-in"
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
            >
              {/* Promo Discount Tag */}
              <div className="absolute top-4 left-4 z-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-[10px] uppercase tracking-wider px-3 py-1 rounded-full shadow-lg">
                13% OFF PREMIUM
              </div>

              {/* Live Specs Badges */}
              <div className="absolute top-4 right-4 z-10 flex space-x-1.5">
                <span className="bg-gray-950/80 backdrop-blur-md text-blue-400 border border-blue-500/15 font-mono text-[9px] px-2.5 py-1 rounded-lg">
                  Ryzen 7
                </span>
                <span className="bg-gray-950/80 backdrop-blur-md text-indigo-400 border border-indigo-500/15 font-mono text-[9px] px-2.5 py-1 rounded-lg">
                  RX 6600M 8GB
                </span>
              </div>

              {/* Main Zoomable Image */}
              <div className="w-full h-full overflow-hidden flex items-center justify-center">
                <img 
                  src={product.images[activeImageIndex]} 
                  alt={product.name} 
                  className="w-full h-full object-cover transition-transform duration-100 ease-out"
                  style={{
                    transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                    transform: isZoomed ? 'scale(2.2)' : 'scale(1)',
                  }}
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Helper Zoom Banner */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-gray-950/80 backdrop-blur-md text-gray-400 font-mono text-[10px] px-3.5 py-1.5 rounded-full pointer-events-none border border-gray-800/60 opacity-0 group-hover:opacity-100 transition-opacity">
                Hover to magnify hardware specifications
              </div>
            </div>

            {/* Thumbnail Navigation Row */}
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`aspect-video rounded-2xl overflow-hidden border bg-gray-900 shadow-md transition-all relative ${
                    idx === activeImageIndex 
                      ? 'border-blue-500 ring-2 ring-blue-500/20 scale-[1.02]' 
                      : 'border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  {idx === activeImageIndex && (
                    <div className="absolute inset-0 bg-blue-500/10 flex items-center justify-center">
                      <div className="bg-blue-600 rounded-full p-1 shadow-lg">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Quick Pitch Banner */}
            <div className="grid grid-cols-3 gap-4 py-3">
              <div className="bg-gray-900/40 border border-gray-900 p-4 rounded-2xl flex flex-col items-center text-center">
                <Award className="w-6 h-6 text-blue-400 mb-2" />
                <span className="text-xs font-bold text-gray-200">100% Genuine</span>
                <span className="text-[10px] text-gray-500 mt-1">Authorized Import</span>
              </div>
              <div className="bg-gray-900/40 border border-gray-900 p-4 rounded-2xl flex flex-col items-center text-center">
                <ShieldCheck className="w-6 h-6 text-indigo-400 mb-2" />
                <span className="text-xs font-bold text-gray-200">Local Warranty</span>
                <span className="text-[10px] text-gray-500 mt-1">Accra Support Desk</span>
              </div>
              <div className="bg-gray-900/40 border border-gray-900 p-4 rounded-2xl flex flex-col items-center text-center">
                <Zap className="w-6 h-6 text-amber-400 mb-2" />
                <span className="text-xs font-bold text-gray-200">Ultra Cooling</span>
                <span className="text-[10px] text-gray-500 mt-1">Omen Tempest System</span>
              </div>
            </div>
          </div>

          {/* RIGHT: DETAILED METADATA & ORDER ACTIONS */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Category / Brand / Title Header */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold font-mono px-2.5 py-0.5 rounded-full uppercase">
                  {product.category}
                </span>
                <span className="text-xs text-gray-500 font-mono">Brand: {product.brand}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-white leading-tight">
                {product.name}
              </h1>
              
              {/* Star Rating Overview */}
              <div className="flex items-center space-x-2 pt-1">
                <div className="flex text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="text-xs text-gray-300 font-mono font-bold">
                  {averageRating}
                </span>
                <span className="text-gray-600">|</span>
                <span className="text-xs text-gray-400">
                  {reviews.length} Verified Buyer Reviews in Accra
                </span>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="p-5 rounded-2xl bg-gray-900 border border-gray-850/80 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider block">Cash & Mobile Money COD Price</span>
                <div className="flex items-baseline space-x-3 mt-1">
                  <span className="text-3xl font-black text-white tracking-tight">
                    GH₵ 10,800
                  </span>
                  <span className="text-sm text-gray-500 line-through">
                    GH₵ {product.originalPrice}
                  </span>
                </div>
                <span className="text-[10px] text-emerald-400 font-bold block mt-1">
                  ✓ Save GH₵ {(product.originalPrice ?? 12500) - 10800} instantly
                </span>
              </div>
              <div className="text-right">
                <span className="bg-blue-600/15 border border-blue-500/20 text-blue-400 font-mono text-[10px] px-2.5 py-1 rounded-lg font-bold block">
                  IN STOCK
                </span>
                <span className="text-[10px] text-gray-500 block mt-1">Only 5 left in stock</span>
              </div>
            </div>

            {/* PRODUCT VARIANTS */}
            <div className="space-y-4">
              {product.variants && product.variants.map((v) => (
                <div key={v.name} className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400 uppercase font-mono text-[10px] tracking-wider">{v.name} Option</span>
                    <span className="text-blue-400 font-bold font-mono">{selectedVariants[v.name]}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {v.options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setSelectedVariants(prev => ({ ...prev, [v.name]: opt }))}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${
                          selectedVariants[v.name] === opt
                            ? 'border-blue-500 bg-blue-600/10 text-white font-black'
                            : 'border-gray-800 bg-gray-900 text-gray-400 hover:border-gray-700'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* LOCATION-AWARE DELIVERY ESTIMATOR (East Legon, Circle, Osu) */}
            <div className="p-4 rounded-2xl bg-blue-950/20 border border-blue-900/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-blue-400" />
                  <span className="text-xs font-bold text-gray-200">Accra Location Delivery Estimator</span>
                </div>
                
                {/* Locate Me Geolocation */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleDetectLocation}
                    disabled={isDetecting}
                    className="flex items-center space-x-1 text-[10px] font-bold text-blue-400 hover:text-blue-300 bg-gray-900 hover:bg-gray-850 px-2.5 py-1 rounded-lg border border-gray-800 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Locate className={`w-3 h-3 ${isDetecting ? 'animate-spin' : ''}`} />
                    <span>{isDetecting ? 'Locating...' : 'Locate Me'}</span>
                  </button>

                  <div className="relative group">
                    <Info className="w-3.5 h-3.5 text-gray-500 hover:text-gray-300 cursor-help" />
                    <div className="absolute bottom-full right-0 mb-2 w-64 p-3 bg-gray-900 text-white text-[11px] rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 shadow-2xl border border-gray-800">
                      <div className="font-bold text-blue-400 mb-1">Accra Hub Dispatch</div>
                      <p className="text-gray-400 leading-normal">
                        Deliveries are shipped directly from our main Accra branch. Geolocation checks the closest delivery hub (East Legon, Circle, or Osu) to estimate travel time.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Selection & Live Est Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[10px] text-gray-500 uppercase font-mono mb-1">Select Dispatch Hub</label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 rounded-xl px-2.5 py-1.5 text-xs font-bold text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                  >
                    {ACCRA_LOCATIONS.map((loc) => (
                      <option key={loc.name} value={loc.name}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-gray-900/60 p-2.5 rounded-xl border border-gray-800/80 flex flex-col justify-center">
                  <span className="text-[10px] text-gray-500 uppercase font-mono">Estimated Travel Time</span>
                  <div className="mt-0.5">
                    <span className="text-xs font-black text-white">
                      {ACCRA_LOCATIONS.find((loc) => loc.name === selectedLocation)?.time}
                    </span>
                    <span className="text-[10px] text-gray-400 block font-mono">
                      Hub Fee: GHS {ACCRA_LOCATIONS.find((loc) => loc.name === selectedLocation)?.fee} COD
                    </span>
                  </div>
                </div>
              </div>

              {/* Notification Message */}
              {detectionMessage && (
                <p className="text-[10px] font-bold text-emerald-400 animate-pulse text-center">
                  {detectionMessage}
                </p>
              )}
            </div>

            {/* PRIMARY CALL TO ACTIONS (Buy Now / WhatsApp Order / Request Delivery) */}
            <div className="space-y-3">
              <button
                onClick={() => onAddToCart(product as Product, selectedVariants)}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs py-3.5 rounded-2xl flex items-center justify-center space-x-2 shadow-lg shadow-blue-900/20 active:scale-98 transition-transform cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Buy Now (Add to Checkout Cart)</span>
              </button>

              <div className="grid grid-cols-2 gap-3">
                <a
                  href={getWhatsAppLink(false)}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs py-3 rounded-2xl flex items-center justify-center space-x-1.5 transition-colors cursor-pointer text-center"
                >
                  <MessageSquare className="w-4 h-4 fill-current" />
                  <span>WhatsApp Order</span>
                </a>

                <a
                  href={getWhatsAppLink(true)}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-gray-900 hover:bg-gray-850 border border-gray-800 text-gray-200 font-extrabold text-xs py-3 rounded-2xl flex items-center justify-center space-x-1.5 transition-colors cursor-pointer text-center"
                >
                  <Truck className="w-4 h-4 text-blue-400" />
                  <span>Request Delivery</span>
                </a>
              </div>
            </div>

            {/* Quick specifications breakdown card */}
            <div className="p-5 rounded-2xl bg-gray-900 border border-gray-850 text-xs space-y-3">
              <div className="font-bold text-gray-300 font-mono uppercase text-[10px] tracking-wider pb-1 border-b border-gray-800">
                Core Specifications
              </div>
              <div className="grid grid-cols-2 gap-y-2.5 font-mono text-gray-400 text-[11px]">
                <span className="text-gray-500">Processor:</span>
                <span className="text-gray-200 font-semibold">{product.specifications.Processor}</span>
                <span className="text-gray-500">Graphics:</span>
                <span className="text-gray-200 font-semibold">{product.specifications.Graphics}</span>
                <span className="text-gray-500">Display:</span>
                <span className="text-gray-200 font-semibold">{product.specifications.Display}</span>
                <span className="text-gray-500">Memory:</span>
                <span className="text-gray-200 font-semibold">{product.specifications.Memory}</span>
                <span className="text-gray-500">Storage:</span>
                <span className="text-gray-200 font-semibold">{product.specifications.Storage}</span>
                <span className="text-gray-500">Cooling:</span>
                <span className="text-gray-200 font-semibold">{product.specifications.Cooling}</span>
              </div>
            </div>

          </div>

        </div>

        {/* INTERACTIVE SIDE-BY-SIDE PRODUCT COMPARISON SECTION */}
        <section className="mt-16 bg-gray-900/40 border border-gray-900 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-display font-extrabold text-white tracking-tight flex items-center space-x-2">
                <ArrowLeftRight className="w-5 h-5 text-blue-400" />
                <span>Side-by-Side Laptop Specs Comparison</span>
              </h2>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                Compare the HP Omen 16 premium gaming layout with other laptops in the SwiftCom catalog.
              </p>
            </div>

            {/* Selection targets */}
            <div className="flex items-center space-x-2">
              <span className="text-[10px] uppercase font-mono text-gray-500">Compare With:</span>
              <select
                value={comparisonTargetId}
                onChange={(e) => setComparisonTargetId(e.target.value)}
                className="bg-gray-950 border border-gray-800 text-xs font-bold text-white rounded-xl px-3 py-1.5 focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {comparisonLaptops.map(laptop => (
                  <option key={laptop.id} value={laptop.id}>
                    {laptop.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Comparison Matrix Table */}
          {targetComparison && (
            <div className="overflow-x-auto rounded-2xl border border-gray-900">
              <table className="w-full text-left text-xs text-gray-300">
                <thead className="bg-gray-950 text-[10px] text-gray-400 uppercase font-mono border-b border-gray-900">
                  <tr>
                    <th className="p-4">Spec Matrix</th>
                    <th className="p-4 text-blue-400">HP Omen 16 (This Device)</th>
                    <th className="p-4 text-gray-200">{targetComparison.name}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-900 font-mono">
                  <tr>
                    <td className="p-4 text-gray-500 font-bold">Price</td>
                    <td className="p-4 text-white font-extrabold text-sm bg-blue-500/5">GH₵ 10,800</td>
                    <td className="p-4 text-gray-300 font-extrabold text-sm">GH₵ {targetComparison.price}</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-gray-500">Processor</td>
                    <td className="p-4 text-white font-bold bg-blue-500/5">{product.specifications.Processor}</td>
                    <td className="p-4">{targetComparison.specifications.Processor || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-gray-500">Graphics</td>
                    <td className="p-4 text-white font-bold bg-blue-500/5">{product.specifications.Graphics || 'Integrated'}</td>
                    <td className="p-4">{targetComparison.specifications.Graphics || 'Integrated'}</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-gray-500">Memory</td>
                    <td className="p-4 text-white font-bold bg-blue-500/5">{product.specifications.Memory}</td>
                    <td className="p-4">{targetComparison.specifications.Memory || targetComparison.specifications.RAM || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-gray-500">Storage</td>
                    <td className="p-4 text-white font-bold bg-blue-500/5">{product.specifications.Storage}</td>
                    <td className="p-4">{targetComparison.specifications.Storage || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-gray-500">Display</td>
                    <td className="p-4 text-white font-bold bg-blue-500/5">{product.specifications.Display}</td>
                    <td className="p-4">{targetComparison.specifications.Display || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-gray-500">OS</td>
                    <td className="p-4 text-white font-bold bg-blue-500/5">{product.specifications.OS}</td>
                    <td className="p-4">{targetComparison.specifications.OS || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-gray-500">Purchase Link</td>
                    <td className="p-4 bg-blue-500/5">
                      <button
                        onClick={() => onAddToCart(product as Product, selectedVariants)}
                        className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Add to Cart
                      </button>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => onAddToCart(targetComparison)}
                        className="bg-gray-800 hover:bg-gray-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Add to Cart
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* DETAILED EXPLAINER CONTENT (PRODUCT FEATURES, SWIFTCOM SERVICES) */}
        <section className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-12 border-t border-gray-900 pt-12">
          
          <div className="space-y-6">
            <h3 className="text-lg font-display font-black text-white flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-blue-400" />
              <span>Premium Product Features</span>
            </h3>
            <ul className="space-y-3 font-mono text-xs text-gray-400">
              <li className="flex items-start space-x-3 bg-gray-900/20 p-3 rounded-xl border border-gray-900/60">
                <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">AMD Ryzen™ 7 Processor:</strong> 8 powerful cores running up to 4.4 GHz peak clock speed for heavy engineering models and multitasking.</span>
              </li>
              <li className="flex items-start space-x-3 bg-gray-900/20 p-3 rounded-xl border border-gray-900/60">
                <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">16GB High-Speed RAM & 1TB SSD:</strong> Instantaneous read-writes and seamless background compilation buffers.</span>
              </li>
              <li className="flex items-start space-x-3 bg-gray-900/20 p-3 rounded-xl border border-gray-900/60">
                <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">AMD Radeon RX 6600M 8GB:</strong> Dedicated visual engine providing incredible framerates in heavy gaming or 3D CAD graphics.</span>
              </li>
              <li className="flex items-start space-x-3 bg-gray-900/20 p-3 rounded-xl border border-gray-900/60">
                <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Tempest Advanced Cooling:</strong> Four independent exhaust vents to run silent and cool under continuous heavy loads.</span>
              </li>
            </ul>
          </div>

          <div className="space-y-6">
            <h3 className="text-lg font-display font-black text-white flex items-center space-x-2">
              <Award className="w-5 h-5 text-indigo-400" />
              <span>Why Buy From Swiftcom?</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans text-gray-400">
              <div className="p-4 bg-gray-900/40 rounded-2xl border border-gray-900 space-y-1">
                <div className="font-bold text-white">Genuine Tech Only</div>
                <p className="text-[11px] leading-relaxed">All laptops carry original, serial-verified factory seals.</p>
              </div>
              <div className="p-4 bg-gray-900/40 rounded-2xl border border-gray-900 space-y-1">
                <div className="font-bold text-white">Competitive GHS Pricing</div>
                <p className="text-[11px] leading-relaxed">No bloated middleman rates. We provide direct global wholesale conversion prices.</p>
              </div>
              <div className="p-4 bg-gray-900/40 rounded-2xl border border-gray-900 space-y-1">
                <div className="font-bold text-white">Board-Level Repairs</div>
                <p className="text-[11px] leading-relaxed">Our in-house engineers in Circle handle diagnostics and part warranties instantly.</p>
              </div>
              <div className="p-4 bg-gray-900/40 rounded-2xl border border-gray-900 space-y-1">
                <div className="font-bold text-white">Fast Hub Delivery</div>
                <p className="text-[11px] leading-relaxed">MoMo COD delivery dispatch is completed under 3 hours to East Legon, Circle, and Osu.</p>
              </div>
            </div>
          </div>

        </section>

        {/* VERIFIED ACCRA BUYERS REVIEWS ENGINE */}
        <section className="mt-16 border-t border-gray-900 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Reviews List */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h3 className="text-lg font-display font-black text-white flex items-center space-x-2">
                <Star className="w-5 h-5 text-amber-400 fill-current" />
                <span>Verified Buyer Reviews ({reviews.length})</span>
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                Honest feedback from SwiftCom clients in Accra, Ghana.
              </p>
            </div>

            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="p-5 bg-gray-900/50 border border-gray-900 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center space-x-2">
                      <div className="w-7 h-7 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs uppercase font-mono">
                        {r.userName.charAt(0)}
                      </div>
                      <span className="font-bold text-gray-200">{r.userName}</span>
                      <span className="bg-emerald-500/10 text-emerald-400 text-[9px] px-2 py-0.5 rounded font-mono font-bold">
                        Verified Purchase
                      </span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono">{r.date}</span>
                  </div>

                  <div className="flex text-amber-400">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed font-sans">
                    "{r.comment}"
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Leave a Review Form */}
          <div className="lg:col-span-5">
            <div className="p-6 bg-gray-900 border border-gray-850 rounded-3xl space-y-4">
              <div>
                <h4 className="text-sm font-display font-extrabold text-white">Share Your Experience</h4>
                <p className="text-[11px] text-gray-400 mt-0.5">Purchased this laptop? Leave a public review to help others.</p>
              </div>

              {reviewSuccess && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl text-center animate-pulse">
                  ✓ Review submitted successfully and added to catalog!
                </div>
              )}

              <form onSubmit={handleAddReview} className="space-y-4">
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kwabena Mensah"
                    value={newReview.userName}
                    onChange={(e) => setNewReview(prev => ({ ...prev, userName: e.target.value }))}
                    className="w-full bg-gray-950 border border-gray-800 text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Rating</label>
                  <div className="flex items-center space-x-2">
                    {[1, 2, 3, 4, 5].map((stars) => (
                      <button
                        key={stars}
                        type="button"
                        onClick={() => setNewReview(prev => ({ ...prev, rating: stars }))}
                        className="text-amber-400 focus:outline-none cursor-pointer"
                      >
                        <Star className={`w-6 h-6 ${stars <= newReview.rating ? 'fill-current' : 'text-gray-700'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Your Review Comment</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe performance, battery, screen quality, and delivery experience..."
                    value={newReview.comment}
                    onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                    className="w-full bg-gray-950 border border-gray-800 text-xs text-white rounded-xl p-3 focus:outline-none focus:border-blue-500 font-sans"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  Submit Persistant Review
                </button>
              </form>
            </div>
          </div>

        </section>

        {/* RELATED LAPTOPS SECTION */}
        <section className="mt-20 border-t border-gray-900 pt-12 space-y-6">
          <div>
            <h3 className="text-lg font-display font-black text-white flex items-center space-x-2">
              <Cpu className="w-5 h-5 text-blue-400" />
              <span>Related Premium Devices</span>
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Browse similar high-performance laptops available in Accra stock.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products
              .filter(p => p.category === 'Laptops' && p.id !== 'prod-hp-omen')
              .map(laptop => (
                <div 
                  key={laptop.id}
                  className="bg-gray-900 border border-gray-850/80 rounded-2xl p-4 space-y-4 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5 transition-all flex flex-col justify-between"
                >
                  <div className="aspect-video bg-gray-950 rounded-xl overflow-hidden">
                    <img src={laptop.images[0]} alt={laptop.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <span className="text-[9px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-md font-mono font-bold">
                      {laptop.brand}
                    </span>
                    <h4 className="text-xs font-bold text-gray-100 line-clamp-2 leading-snug">
                      {laptop.name}
                    </h4>
                    <div className="text-sm font-black text-blue-400 mt-1">
                      GH₵ {laptop.price.toLocaleString()}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      // Navigate back to home catalog first, then search / open QuickView
                      alert(`Exploring ${laptop.name}. Let me locate this inside the home list!`);
                      onBackToHome();
                    }}
                    className="w-full bg-gray-800 hover:bg-gray-700 text-white font-bold text-xs py-2 rounded-xl transition-colors cursor-pointer mt-2"
                  >
                    Quick View Specs
                  </button>
                </div>
              ))}
          </div>
        </section>

      </div>

      {/* STICKY BOTTOM BUY BAR */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-0 left-0 right-0 bg-gray-950/95 backdrop-blur-md border-t border-gray-850 py-3.5 px-4 sm:px-6 lg:px-8 z-40 flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <img 
                src={product.images[0]} 
                alt="Mini HP Omen" 
                className="w-10 h-10 object-cover rounded-lg border border-gray-800"
                referrerPolicy="no-referrer"
              />
              <div className="hidden sm:block">
                <h4 className="text-xs font-bold text-white line-clamp-1">{product.name}</h4>
                <span className="text-[10px] text-gray-500 font-mono">Fast dispatch: {selectedLocation}</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right sm:pr-4 sm:border-r border-gray-850">
                <span className="text-xs text-gray-500 block font-mono">Special Price</span>
                <span className="text-sm font-black text-blue-400">GH₵ 10,800</span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onAddToCart(product as Product, selectedVariants)}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-black text-[11px] px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Add to Cart
                </button>
                <a
                  href={getWhatsAppLink(false)}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] px-4 py-2.5 rounded-xl flex items-center space-x-1.5 cursor-pointer text-center"
                >
                  <MessageSquare className="w-3.5 h-3.5 fill-current" />
                  <span className="hidden xs:inline">WhatsApp Order</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
