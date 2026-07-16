import React from 'react';
import { 
  Smartphone, 
  RotateCcw, 
  Laptop, 
  Headphones, 
  Watch, 
  BatteryCharging, 
  Cpu, 
  Wrench, 
  Layers,
  Heart
} from 'lucide-react';
import { Product } from '../types';

interface CategoriesProps {
  onSelectCategory: (cat: string) => void;
  activeCategory: string;
  products: Product[];
  wishlist?: Product[];
}

export default function Categories({ onSelectCategory, activeCategory, products, wishlist = [] }: CategoriesProps) {
  
  // Calculate quantity of items inside each category for accurate badge indicators
  const getCount = (catName: string) => {
    if (catName === 'All') return products.length;
    if (catName === 'Wishlist') return wishlist.length;
    return products.filter(p => p.category === catName).length;
  };

  const CATEGORY_ITEMS = [
    { name: 'All', icon: Layers, color: 'bg-gray-100 text-gray-700 hover:bg-[#FF6B00]/10 hover:text-[#FF6B00]' },
    { name: 'Smartphones', icon: Smartphone, color: 'bg-orange-50 text-orange-600 hover:bg-orange-100' },
    { name: 'Used Phones', icon: RotateCcw, color: 'bg-amber-50 text-amber-600 hover:bg-amber-100' },
    { name: 'Laptops', icon: Laptop, color: 'bg-blue-50 text-blue-600 hover:bg-blue-100' },
    { name: 'Earbuds', icon: Headphones, color: 'bg-purple-50 text-purple-600 hover:bg-purple-100' },
    { name: 'Smartwatches', icon: Watch, color: 'bg-pink-50 text-pink-600 hover:bg-pink-100' },
    { name: 'Power Banks', icon: BatteryCharging, color: 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' },
    { name: 'Chargers', icon: BatteryCharging, color: 'bg-teal-50 text-teal-600 hover:bg-teal-100' },
    { name: 'Repairs', icon: Wrench, color: 'bg-red-50 text-red-600 hover:bg-red-100' },
    { name: 'Wishlist', icon: Heart, color: 'bg-rose-50 text-rose-600 hover:bg-rose-100' },
  ];

  return (
    <div className="py-12 bg-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Title and Intro */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-2">
          <span className="text-[#FF6B00] text-xs font-mono font-bold tracking-wider uppercase">High Performance Catalog</span>
          <h2 className="text-3xl font-display font-extrabold text-gray-900 tracking-tight">Featured Categories</h2>
          <p className="text-sm text-gray-500 max-w-lg mx-auto">
            Browse our wide collection of premium electronics, certified pre-owned options, power accessories, and direct certified repair packages.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-4">
          {CATEGORY_ITEMS.map((cat) => {
            const Icon = cat.icon;
            const count = getCount(cat.name);
            const isActive = activeCategory === cat.name;

            return (
              <button
                key={cat.name}
                onClick={() => onSelectCategory(cat.name)}
                className={`flex flex-col items-center justify-center p-5 rounded-2xl border transition-all text-center group cursor-pointer relative overflow-hidden ${
                  isActive 
                    ? 'border-[#FF6B00] bg-[#FF6B00]/5 shadow-md shadow-[#FF6B00]/5' 
                    : 'border-gray-100 bg-gray-50 hover:border-gray-300'
                }`}
              >
                {/* Visual Circle Backing */}
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${cat.color}`}>
                  <Icon className="w-5.5 h-5.5" />
                </div>

                <span className="text-xs font-bold text-gray-900 group-hover:text-[#FF6B00] transition-colors">{cat.name}</span>
                <span className="text-[10px] text-gray-400 font-mono mt-1 font-semibold">{count} Items</span>

                {/* Left Active bar */}
                {isActive && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-[#FF6B00]"></div>
                )}
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
}
