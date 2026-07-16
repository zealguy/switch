import React from 'react';
import { Heart, Star, ShoppingCart, SlidersHorizontal, Eye, MessageSquare, MessageCircle } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  key?: string;
  product: Product;
  onOpenQuickView: (p: Product) => void;
  onAddToCart: (p: Product) => void;
  isWishlisted: boolean;
  onToggleWishlist: (p: Product) => void;
  isCompared: boolean;
  onToggleCompare: (p: Product) => void;
}

export default function ProductCard({
  product,
  onOpenQuickView,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
  isCompared,
  onToggleCompare
}: ProductCardProps) {
  
  const discountPercent = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

  const handleProductClick = () => {
    if (product.id === 'prod-hp-omen') {
      window.history.pushState({}, '', '/products/hp-omen-gaming-laptop-16-c0009ne');
      window.dispatchEvent(new Event('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onOpenQuickView(product);
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:border-gray-200 transition-all flex flex-col justify-between h-full relative">
      
      {/* Absolute Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col space-y-1">
        {product.tags.map((tag) => (
          <span 
            key={tag}
            className={`text-[9px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider ${
              tag === 'New' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : tag === 'Used' || tag === 'Grade A'
                ? 'bg-amber-600 text-white shadow-sm'
                : tag === 'Best Seller'
                ? 'bg-[#FF6B00] text-white shadow-sm'
                : 'bg-gray-800 text-white'
            }`}
          >
            {tag}
          </span>
        ))}
        {discountPercent > 0 && (
          <span className="bg-red-500 text-white text-[9px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider">
            -{discountPercent}% OFF
          </span>
        )}
      </div>

      {/* Action Badges - Top Right */}
      <div className="absolute top-3 right-3 z-10 flex flex-col space-y-2">
        {/* Wishlist Toggle */}
        <button
          onClick={() => onToggleWishlist(product)}
          className={`p-2 rounded-full border shadow-sm transition-all cursor-pointer bg-white/90 backdrop-blur-sm ${
            isWishlisted 
              ? 'text-red-500 border-red-100 hover:bg-red-50' 
              : 'text-gray-400 hover:text-red-500 border-gray-100 hover:bg-gray-50'
          }`}
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <Heart className="w-4 h-4 fill-current" />
        </button>

        {/* Compare Toggle */}
        <button
          onClick={() => onToggleCompare(product)}
          className={`p-2 rounded-full border shadow-sm transition-all cursor-pointer bg-white/90 backdrop-blur-sm ${
            isCompared 
              ? 'text-[#FF6B00] border-orange-100 hover:bg-orange-50' 
              : 'text-gray-400 hover:text-[#FF6B00] border-gray-100 hover:bg-gray-50'
          }`}
          title={isCompared ? "Remove from Comparison" : "Add to Compare"}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Card Header: Product Image */}
      <div 
        onClick={handleProductClick}
        className="w-full aspect-[4/3] bg-gray-50/50 p-4 flex items-center justify-center cursor-pointer overflow-hidden relative"
      >
        <img 
          src={product.images[0]} 
          alt={product.name} 
          className="h-28 sm:h-36 object-contain filter drop-shadow-md group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Hover overlay quick-view */}
        <div className="absolute inset-0 bg-[#111827]/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="flex items-center space-x-1 bg-white/90 text-gray-900 text-xs font-bold px-4 py-2 rounded-full shadow-lg border border-gray-100 transition-transform group-hover:scale-105">
            <Eye className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>{product.id === 'prod-hp-omen' ? 'View Spec Page' : 'Quick View'}</span>
          </span>
        </div>

        {/* Floating WhatsApp Quick-Chat */}
        <a
          href={`https://wa.me/233245116789?text=Hello%20SwiftCom%20Electronics%20Accra,%20I%20am%20interested%20in%20the%20${encodeURIComponent(product.name)}%20currently%20priced%20at%20GHS%20${product.price.toLocaleString()}.%20Can%20you%20tell%20me%20more%20about%20its%20warranty%20and%2520delivery%2520options?`}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-3 right-3 z-20 p-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-md hover:scale-110 transition-transform flex items-center justify-center"
          title={`Chat on WhatsApp about ${product.name}`}
        >
          <MessageCircle className="w-4 h-4" />
        </a>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        
        <div className="space-y-1.5">
          {/* Brand & Stars */}
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span className="font-mono font-bold uppercase tracking-wider text-[#FF6B00]">{product.brand}</span>
            <div className="flex items-center space-x-1">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
              <span className="font-bold text-gray-700">{product.rating}</span>
            </div>
          </div>

          {/* Name & Snippet */}
          <h3 
            onClick={handleProductClick}
            className="font-display font-bold text-sm sm:text-base text-gray-900 hover:text-[#FF6B00] transition-colors cursor-pointer line-clamp-2 leading-tight"
          >
            {product.name}
          </h3>
          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed font-sans font-light">
            {product.description}
          </p>
        </div>

        {/* Pricing, stock, & button */}
        <div className="pt-4 mt-4 border-t border-gray-100 space-y-3">
          
          {/* Pricing & Stock */}
          <div className="flex items-baseline justify-between">
            <div className="space-y-0.5">
              <div className="flex items-baseline space-x-2">
                <span className="text-lg sm:text-xl font-mono font-bold text-gray-900">GHS {product.price.toLocaleString()}</span>
                {product.originalPrice && (
                  <span className="text-xs sm:text-sm font-mono text-gray-400 line-through">GHS {product.originalPrice.toLocaleString()}</span>
                )}
              </div>
              <p className="text-[10px] text-gray-400 font-sans">VAT inclusive (Accra)</p>
            </div>
            
            {/* Stock indicator */}
            <span className={`text-[10px] font-bold ${
              product.inventory > 5 
                ? 'text-green-600' 
                : product.inventory > 0 
                ? 'text-amber-600 animate-pulse' 
                : 'text-red-600'
            }`}>
              {product.inventory > 5 
                ? `${product.inventory} In Stock` 
                : product.inventory > 0 
                ? `Only ${product.inventory} Left!` 
                : 'Out of Stock'}
            </span>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            
            <button
              onClick={() => onAddToCart(product)}
              disabled={product.inventory === 0}
              className={`flex items-center justify-center space-x-1 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                product.inventory === 0
                  ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                  : 'bg-[#FF6B00]/5 text-[#FF6B00] border-[#FF6B00]/20 hover:bg-[#FF6B00] hover:text-white hover:border-[#FF6B00]'
              }`}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </button>

            {/* Quick WhatsApp Inquiry */}
            <a
              href={`https://wa.me/233245116789?text=Hello%20SwiftCom%20Electronics%20Accra,%20I%20would%20like%20to%20order%20the%20${encodeURIComponent(product.name)}%20for%20GHS%20${product.price}.%20Is%20it%20available%20for%20delivery%20today?`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center space-x-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm shadow-emerald-600/10"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>MoMo Order</span>
            </a>

          </div>

        </div>

      </div>
    </div>
  );
}
