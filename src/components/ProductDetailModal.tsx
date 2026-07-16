import React, { useState } from 'react';
import { 
  X, 
  Star, 
  ShoppingCart, 
  Heart, 
  SlidersHorizontal, 
  Share2, 
  MessageSquare, 
  ShieldCheck, 
  Truck, 
  Activity,
  Maximize2,
  MapPin,
  Info,
  Locate
} from 'lucide-react';
import { Product, CartItem, Order, User } from '../types';
import ProductReviews from './ProductReviews';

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

interface ProductDetailModalProps {
  product: Product;
  orders: Order[];
  currentUser: User | null;
  onClose: () => void;
  onAddToCart: (p: Product, variant?: Record<string, string>) => void;
  isWishlisted: boolean;
  onToggleWishlist: (p: Product) => void;
  isCompared: boolean;
  onToggleCompare: (p: Product) => void;
  onProductUpdate: (updatedProduct: Product) => void;
}

export default function ProductDetailModal({
  product,
  orders,
  currentUser,
  onClose,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
  isCompared,
  onToggleCompare,
  onProductUpdate
}: ProductDetailModalProps) {
  const [selectedLocation, setSelectedLocation] = useState<string>('East Legon');
  const [isDetecting, setIsDetecting] = useState<boolean>(false);
  const [detectionMessage, setDetectionMessage] = useState<string>('');

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setDetectionMessage('Geolocation is not supported by your browser.');
      setTimeout(() => setDetectionMessage(''), 3000);
      return;
    }
    setIsDetecting(true);
    setDetectionMessage('Detecting location...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        let nearestLoc = ACCRA_LOCATIONS[0];
        let minDistance = Infinity;

        const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
          const R = 6371; // Radius of the earth in km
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
        setDetectionMessage(`Nearest location: ${nearestLoc.name}`);
        setTimeout(() => setDetectionMessage(''), 3000);
      },
      (error) => {
        setIsDetecting(false);
        setDetectionMessage('Location access denied or unavailable.');
        setTimeout(() => setDetectionMessage(''), 3000);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(() => {
    const defaults: Record<string, string> = {};
    if (product.variants) {
      product.variants.forEach(v => {
        defaults[v.name] = v.options[0];
      });
    }
    return defaults;
  });
  const [zoomScale, setZoomScale] = useState(false);
  const [showShareNotification, setShowShareNotification] = useState(false);

  const handleVariantSelect = (variantName: string, option: string) => {
    setSelectedVariants(prev => ({ ...prev, [variantName]: option }));
  };

  const handleShare = () => {
    const shareText = `Check out this ${product.name} at SwiftCom Electronics Accra for GHS ${product.price}! \nLink: ${window.location.href}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setShowShareNotification(true);
      setTimeout(() => setShowShareNotification(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative border border-gray-100">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors border border-gray-200 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left Column: Gallery with zoom & thumbs */}
          <div className="space-y-4">
            
            {/* Main Interactive Zoom Panel */}
            <div className="border border-gray-100 bg-gray-50 rounded-2xl p-6 relative aspect-square flex items-center justify-center overflow-hidden">
              <img
                src={product.images[activeImageIndex] || product.images[0]}
                alt={product.name}
                className={`max-h-64 object-contain transition-transform duration-300 filter drop-shadow-lg ${
                  zoomScale ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                }`}
                onClick={() => setZoomScale(!zoomScale)}
              />
              <button 
                onClick={() => setZoomScale(!zoomScale)}
                className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm p-1.5 rounded-lg border border-gray-100 text-gray-500 hover:text-[#FF6B00]"
                title="Zoom Image"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Thumbnails Row */}
            {product.images.length > 1 && (
              <div className="flex space-x-2.5">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setActiveImageIndex(idx); setZoomScale(false); }}
                    className={`w-16 h-16 border rounded-xl p-1.5 flex items-center justify-center bg-gray-50 hover:border-gray-300 transition-all ${
                      idx === activeImageIndex ? 'border-[#FF6B00] ring-2 ring-[#FF6B00]/10' : 'border-gray-100'
                    }`}
                  >
                    <img src={img} alt="Thumbnail" className="max-h-full object-contain" />
                  </button>
                ))}
              </div>
            )}

            {/* Quick Guarantees */}
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-3">
              <div className="flex items-center space-x-3 text-xs text-gray-700">
                <ShieldCheck className="w-5 h-5 text-[#FF6B00]" />
                <div>
                  <p className="font-bold">Comprehensive SwiftCom Warranty</p>
                  <p className="text-gray-500">12 Months (New), 3 Months (Grade A Used)</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-xs text-gray-700">
                <Truck className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="font-bold">Accra Next-Day MoMo COD Delivery</p>
                  <p className="text-gray-500">GHS 30 Flat Accra. Nationwide parcel express GHS 80.</p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Info & Actions */}
          <div className="space-y-6">
            
            {/* Header info */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF6B00]">{product.brand} Official</span>
                <span className="text-xs text-green-600 font-bold">● In Stock (Accra Main)</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-extrabold text-gray-900 tracking-tight leading-tight">
                {product.name}
              </h2>
              
              {/* Star line */}
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating) 
                          ? 'text-amber-400 fill-current' 
                          : 'text-gray-200'
                      }`} 
                    />
                  ))}
                </div>
                <span className="font-bold text-gray-800">{product.rating}</span>
                <span>•</span>
                <span>{(product.reviews || []).length} reviews</span>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex items-baseline justify-between">
              <div>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-mono">Retail Price (Accra)</p>
                <div className="flex items-baseline space-x-2.5 mt-0.5">
                  <span className="text-2xl sm:text-3xl font-mono font-bold text-gray-950">GHS {product.price.toLocaleString()}</span>
                  {product.originalPrice && (
                    <span className="text-sm font-mono text-gray-400 line-through">GHS {product.originalPrice.toLocaleString()}</span>
                  )}
                </div>
              </div>
              {product.originalPrice && (
                <span className="bg-red-100 text-red-600 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                  Save GHS {(product.originalPrice - product.price).toLocaleString()}
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-sans">
              {product.description}
            </p>

            {/* Location-Aware Delivery Estimator Info-Bar & Tooltip */}
            <div className="p-4 rounded-2xl bg-orange-50/50 border border-orange-100 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-[#FF6B00]" />
                  <span className="text-xs font-bold text-gray-800">Accra Delivery Estimate</span>
                </div>
                
                {/* Geolocation Trigger & Tooltip */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleDetectLocation}
                    disabled={isDetecting}
                    className="flex items-center space-x-1 text-[10px] font-bold text-[#FF6B00] hover:text-[#E05E00] bg-white px-2 py-1 rounded-lg border border-orange-200 shadow-sm transition-all cursor-pointer disabled:opacity-50"
                    title="Detect your nearest Accra region"
                  >
                    <Locate className={`w-3 h-3 ${isDetecting ? 'animate-spin' : ''}`} />
                    <span>{isDetecting ? 'Detecting...' : 'Locate Me'}</span>
                  </button>

                  {/* Elegant Tooltip */}
                  <div className="relative group flex items-center">
                    <Info className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 cursor-help" />
                    <div className="absolute bottom-full right-0 mb-2 w-64 p-3 bg-gray-900 text-white text-[11px] rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 shadow-xl border border-gray-800">
                      <div className="font-bold text-[#FF6B00] mb-1">SwiftCom Accra Delivery</div>
                      <p className="text-gray-300 leading-normal">
                        Deliveries are dispatched from our main Accra branch. Times are estimated and depend on real-time transit status, weather, and order confirmation times.
                      </p>
                      <div className="absolute top-full right-2 -mt-1 border-4 border-transparent border-t-gray-900"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Location Select and Active Estimation Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Select Delivery Region</label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => {
                      setSelectedLocation(e.target.value);
                    }}
                    className="w-full bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#FF6B00] shadow-sm cursor-pointer"
                  >
                    {ACCRA_LOCATIONS.map((loc) => (
                      <option key={loc.name} value={loc.name}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-white p-2.5 rounded-xl border border-orange-100/50 flex flex-col justify-center">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[10px] text-gray-400 uppercase font-mono">Est. Delivery Time</span>
                  </div>
                  <div className="mt-0.5">
                    <span className="text-xs font-black text-gray-950">
                      {ACCRA_LOCATIONS.find((loc) => loc.name === selectedLocation)?.time}
                    </span>
                    <span className="text-[10px] text-gray-500 block">
                      Fee: GHS {ACCRA_LOCATIONS.find((loc) => loc.name === selectedLocation)?.fee} Flat
                    </span>
                  </div>
                </div>
              </div>

              {/* Success Notification for detection */}
              {detectionMessage && (
                <p className="text-[10px] font-bold text-emerald-600 animate-pulse text-center">
                  {detectionMessage}
                </p>
              )}
            </div>

            {/* Variants Selector */}
            {product.variants && product.variants.map((v) => (
              <div key={v.name} className="space-y-2">
                <span className="text-xs font-bold text-gray-700">{v.name}:</span>
                <div className="flex flex-wrap gap-2">
                  {v.options.map((opt) => {
                    const isSelected = selectedVariants[v.name] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => handleVariantSelect(v.name, opt)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                            : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Core Action Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              <button
                onClick={() => onAddToCart(product, selectedVariants)}
                disabled={product.inventory === 0}
                className={`w-full flex items-center justify-center space-x-2 py-3.5 rounded-xl font-bold text-sm shadow-lg transition-all border cursor-pointer ${
                  product.inventory === 0
                    ? 'bg-gray-100 text-gray-400 border-gray-200 shadow-none cursor-not-allowed'
                    : 'bg-[#FF6B00] text-white border-[#FF6B00] hover:bg-[#E05E00] shadow-[#FF6B00]/25'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Shopping Cart</span>
              </button>

              {/* Direct WhatsApp Ordering */}
              <a
                href={`https://wa.me/233245116789?text=Hello%20SwiftCom%20Electronics%20Accra,%20I%20would%20like%20to%20place%20an%20order%20for%20the%20${encodeURIComponent(product.name)}%20(Price:%20GHS%20${product.price}).%20Selected%20details:%20${encodeURIComponent(JSON.stringify(selectedVariants))}.%20Can%20you%20confirm%20delivery%20to%20my%20address?`}
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm py-3.5 rounded-xl shadow-lg shadow-emerald-600/10 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 animate-bounce-slow" />
                <span>Order via MoMo WhatsApp</span>
              </a>

            </div>

            {/* Secondary Widgets & Sharing */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex space-x-3">
                <button
                  onClick={() => onToggleWishlist(product)}
                  className={`flex items-center space-x-1.5 text-xs font-semibold cursor-pointer ${
                    isWishlisted ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                  }`}
                >
                  <Heart className="w-4 h-4 fill-current" />
                  <span>{isWishlisted ? 'Wishlisted' : 'Add Wishlist'}</span>
                </button>

                <button
                  onClick={() => onToggleCompare(product)}
                  className={`flex items-center space-x-1.5 text-xs font-semibold cursor-pointer ${
                    isCompared ? 'text-[#FF6B00]' : 'text-gray-500 hover:text-[#FF6B00]'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>{isCompared ? 'Compared' : 'Add Compare'}</span>
                </button>
              </div>

              {/* Share button */}
              <div className="relative">
                <button
                  onClick={handleShare}
                  className="flex items-center space-x-1.5 text-xs font-semibold text-gray-500 hover:text-gray-800 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share Product</span>
                </button>
                {showShareNotification && (
                  <span className="absolute bottom-8 right-0 bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded-md whitespace-nowrap">
                    Link copied to clipboard!
                  </span>
                )}
              </div>
            </div>

          </div>

        </div>

        {/* Bottom Tab Layout: Specs & Reviews */}
        <div className="border-t border-gray-100 p-6 sm:p-8 bg-gray-50/50">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Specs Table */}
            <div className="lg:col-span-6 space-y-4">
              <h3 className="font-display font-extrabold text-base text-gray-900 tracking-tight">Technical Specifications</h3>
              
              {/* Extra Logistics Specs Row */}
              <div className="grid grid-cols-2 gap-2 text-[10px] mb-2">
                {product.sku && (
                  <div className="bg-white p-2.5 rounded-xl border border-gray-100 font-mono">
                    <span className="text-gray-400 block uppercase font-mono tracking-wider">SKU Code</span>
                    <span className="font-bold text-gray-800">{product.sku}</span>
                  </div>
                )}
                {product.barcode && (
                  <div className="bg-white p-2.5 rounded-xl border border-gray-100 font-mono">
                    <span className="text-gray-400 block uppercase font-mono tracking-wider">UPC Barcode</span>
                    <span className="font-bold text-gray-800">{product.barcode}</span>
                  </div>
                )}
                {product.weight && (
                  <div className="bg-white p-2.5 rounded-xl border border-gray-100">
                    <span className="text-gray-400 block uppercase font-mono tracking-wider">Net Weight</span>
                    <span className="font-bold text-gray-800">{product.weight}</span>
                  </div>
                )}
                {product.dimensions && (
                  <div className="bg-white p-2.5 rounded-xl border border-gray-100">
                    <span className="text-gray-400 block uppercase font-mono tracking-wider">Dimensions</span>
                    <span className="font-bold text-gray-800">{product.dimensions}</span>
                  </div>
                )}
              </div>

              <div className="border border-gray-100 rounded-xl overflow-hidden bg-white">
                <table className="w-full text-xs text-left">
                  <tbody>
                    {Object.entries(product.specifications).map(([key, value], idx) => (
                      <tr key={key} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-4 py-3 font-semibold text-gray-500 border-r border-gray-100 w-1/3">{key}</td>
                        <td className="px-4 py-3 text-gray-800 font-medium">{value}</td>
                      </tr>
                    ))}
                    {product.warranty && (
                      <tr className="bg-white border-t border-gray-100">
                        <td className="px-4 py-3 font-semibold text-gray-500 border-r border-gray-100 w-1/3">Warranty</td>
                        <td className="px-4 py-3 text-[#FF6B00] font-bold">{product.warranty}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Dynamic FAQs Accordion Section */}
              {product.faqs && product.faqs.length > 0 && (
                <div className="pt-4 space-y-3">
                  <h4 className="font-display font-extrabold text-sm text-gray-900 tracking-tight">Frequently Asked Questions (FAQs)</h4>
                  <div className="space-y-2">
                    {product.faqs.map((faq, idx) => (
                      <details key={idx} className="group bg-white p-3 rounded-xl border border-gray-100 cursor-pointer [&_summary::-webkit-details-marker]:hidden">
                        <summary className="flex items-center justify-between font-bold text-xs text-gray-900">
                          <span>Q: {faq.question}</span>
                          <span className="transition duration-300 group-open:-rotate-180 text-[#FF6B00] font-black">+</span>
                        </summary>
                        <p className="mt-2 text-xs text-gray-650 leading-relaxed font-sans">
                          A: {faq.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Customer Reviews Section */}
            <div className="lg:col-span-6 space-y-4">
              <ProductReviews
                product={product}
                orders={orders}
                currentUser={currentUser}
                onReviewAdded={onProductUpdate}
              />
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
