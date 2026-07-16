import React from 'react';
import { ShoppingBag, Flame, ShieldCheck, HeartCrack, ChevronRight, PhoneCall, Clock } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroProps {
  onShopNow: () => void;
  onBookRepair: () => void;
}

export default function Hero({ onShopNow, onBookRepair }: HeroProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-slate-900 text-white py-12 lg:py-24 px-4 sm:px-6 lg:px-8">
      {/* Absolute Decorative Circles */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#FF6B00]/10 rounded-full filter blur-3xl -mr-32 -mt-32"></div>
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/10 rounded-full filter blur-3xl -ml-32 -mb-32"></div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        
        {/* Left column: Text details */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-8">
          
          {/* Tagline Badge */}
          <div className="inline-flex items-center space-x-2 bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm">
            <Flame className="w-4 h-4 text-[#FF6B00] animate-pulse" />
            <span className="text-gray-200">Official Retailer & Professional Repairs in Accra</span>
          </div>

          {/* Primary Pitch */}
          <div className="space-y-4">
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.1] text-white">
              Next-Gen Tech.<br />
              <span className="text-[#FF6B00] bg-gradient-to-r from-[#FF6B00] to-orange-400 bg-clip-text text-transparent">Accra’s Best Pricing.</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-300 max-w-xl font-sans leading-relaxed">
              Explore premium brand new smartphones, Grade A certified pre-owned devices, and professional 30-minute repair services at SwiftCom Electronics. Operating with fully transparent warranty claims in Circle, Accra.
            </p>
          </div>

          {/* Call to Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
            <button
              onClick={onShopNow}
              className="flex items-center justify-center space-x-2 bg-[#FF6B00] hover:bg-[#E05E00] text-white text-sm font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-[#FF6B00]/30 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Shop All Products</span>
            </button>

            <button
              onClick={onBookRepair}
              className="flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white text-sm font-bold px-8 py-3.5 rounded-xl transition-all cursor-pointer"
            >
              <HeartCrack className="w-4 h-4 text-[#FF6B00]" />
              <span>Book Repair Appointment</span>
            </button>
          </div>

          {/* Trust points */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
            <div className="flex items-start space-x-2">
              <ShieldCheck className="w-5 h-5 text-[#FF6B00] mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white">Authentic Warranty</p>
                <p className="text-[10px] text-gray-400">All phones & repairs</p>
              </div>
            </div>

            <div className="flex items-start space-x-2">
              <Clock className="w-5 h-5 text-blue-400 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white">Rapid Repair</p>
                <p className="text-[10px] text-gray-400">Under 30 minutes</p>
              </div>
            </div>

            <div className="flex items-start space-x-2">
              <PhoneCall className="w-5 h-5 text-green-400 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white">MoMo Accepted</p>
                <p className="text-[10px] text-gray-400">MTN, Telecel & Cash</p>
              </div>
            </div>
          </div>

        </div>

        {/* Right column: Interactive showcase block */}
        <div className="lg:col-span-5 relative mt-6 lg:mt-0 flex justify-center">
          
          {/* Main Visual Card Showcase */}
          <div className="w-full max-w-sm rounded-3xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm shadow-2xl relative overflow-hidden">
            
            {/* Promo Tag */}
            <div className="absolute top-4 left-4 bg-red-500 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider animate-pulse">
              HOT TODAY’S DEAL
            </div>

            {/* Product image mock */}
            <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden mb-5 bg-gray-950/40 border border-white/5 relative flex items-center justify-center">
              <img 
                src="https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&auto=format&fit=crop&q=80" 
                alt="iPhone 15 Pro Max" 
                className="h-44 object-contain filter drop-shadow-[0_20px_20px_rgba(255,107,0,0.15)] hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Product Info */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-mono font-bold text-[#FF6B00] uppercase tracking-wider">Premium Smartphone</span>
                <span className="text-xs text-green-400 font-bold">● In Stock (Accra)</span>
              </div>
              <h3 className="font-display font-bold text-lg text-white">iPhone 15 Pro Max (256GB)</h3>
              <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                Brand new in sealed box with full original accessories. Natural Titanium.
              </p>

              {/* Price Tag with discount */}
              <div className="flex items-baseline space-x-3 pt-2">
                <span className="text-2xl font-mono font-bold text-white">GHS 18,500</span>
                <span className="text-sm font-mono text-gray-400 line-through">GHS 19,500</span>
              </div>

              {/* Quick Order Action */}
              <a 
                href="https://wa.me/233245116789?text=Hello%20SwiftCom,%20I%20am%20interested%20in%20the%20iPhone%2015%20Pro%20Max%20advertised%20on%20the%20homepage!"
                target="_blank"
                rel="noreferrer"
                className="mt-4 w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 rounded-xl shadow-lg transition-colors cursor-pointer"
              >
                <span>WhatsApp Instant Order</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
            </div>

          </div>

          {/* Small overlapping service badge */}
          <div className="absolute -bottom-4 -left-4 sm:-left-6 bg-[#111827] border border-white/10 p-3 rounded-2xl shadow-xl flex items-center space-x-3.5 max-w-[200px]">
            <div className="w-9 h-9 bg-emerald-500/10 rounded-xl flex items-center justify-center">
              <span className="text-emerald-500 font-bold font-mono text-sm">30m</span>
            </div>
            <div>
              <p className="text-[10px] uppercase font-mono tracking-wider text-gray-400">Screen Repair</p>
              <p className="text-xs font-bold text-white">Immediate Swap</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
