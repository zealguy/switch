import React, { useState } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Heart, 
  User as UserIcon, 
  Settings, 
  SlidersHorizontal, 
  PhoneCall, 
  Menu, 
  X,
  MessageSquare,
  Truck,
  Sun,
  Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, CartItem, Product } from '../types';

interface NavbarProps {
  user: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  cart: CartItem[];
  onOpenCart: () => void;
  wishlistCount: number;
  onOpenWishlist: () => void;
  compareList: Product[];
  onOpenCompare: () => void;
  onOpenAdmin: () => void;
  isAdmin: boolean;
  onOpenLoyalty: () => void;
  onOpenTracking: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  categories: string[];
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

export default function Navbar({
  user,
  onOpenAuth,
  onLogout,
  cart,
  onOpenCart,
  wishlistCount,
  onOpenWishlist,
  compareList,
  onOpenCompare,
  onOpenAdmin,
  isAdmin,
  onOpenLoyalty,
  onOpenTracking,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  categories,
  theme = 'light',
  onToggleTheme
}: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="sticky top-0 z-40 bg-white/95 dark:bg-gray-950/95 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 shadow-sm transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand Logo */}
          <div className="flex-shrink-0 flex items-center space-x-2 cursor-pointer" onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}>
            <div className="w-10 h-10 rounded-lg bg-[#FF6B00] flex items-center justify-center shadow-lg shadow-[#FF6B00]/20">
              <span className="text-white font-display font-bold text-xl">S</span>
            </div>
            <div>
              <span className="font-display font-bold text-xl tracking-tight text-gray-900 dark:text-white sm:text-2xl">
                SwiftCom<span className="text-[#FF6B00]">.</span>
              </span>
              <p className="text-[9px] text-gray-500 dark:text-gray-400 font-mono tracking-widest uppercase leading-none">Accra Electronics</p>
            </div>
          </div>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search smartphones, laptops, accessories in Accra..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2.5 pl-10 pr-4 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-950 dark:text-gray-50 focus:bg-white dark:focus:bg-gray-950 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20 focus:border-[#FF6B00] transition-all text-sm"
              />
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2.5 text-xs text-gray-400 hover:text-gray-600 font-medium"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Navigation Controls - Desktop */}
          <div className="hidden md:flex items-center space-x-5">
            
            {/* Quick Consultation Call */}
            <a 
              href="tel:+233245116789" 
              className="flex items-center space-x-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 px-3 py-2 rounded-full border border-gray-100 dark:border-gray-800 hover:bg-[#FF6B00]/5 dark:hover:bg-[#FF6B00]/10 hover:border-[#FF6B00]/30 transition-all cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Call Accra Shop</span>
            </a>

            {/* Order Tracking */}
            <button
              onClick={onOpenTracking}
              className="flex items-center space-x-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 px-3.5 py-2 rounded-full border border-gray-100 dark:border-gray-800 hover:bg-orange-50 dark:hover:bg-orange-950/20 hover:border-[#FF6B00]/30 hover:text-gray-900 dark:hover:text-white transition-all cursor-pointer shadow-sm"
              title="Track real-time shipment status"
            >
              <Truck className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Track Order</span>
            </button>

            {/* Compare Badge */}
            {compareList.length > 0 && (
              <button
                onClick={onOpenCompare}
                className="relative p-2.5 text-gray-600 dark:text-gray-300 hover:text-[#FF6B00] dark:hover:text-[#FF6B00] transition-colors"
                title="Compare Products"
              >
                <SlidersHorizontal className="w-5.5 h-5.5" />
                <span className="absolute -top-1 -right-1 bg-[#FF6B00] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {compareList.length}
                </span>
              </button>
            )}

            {/* Wishlist Badge */}
            <button
              onClick={onOpenWishlist}
              className="relative p-2.5 text-gray-600 dark:text-gray-300 hover:text-red-500 dark:hover:text-red-400 transition-colors"
              title="Wishlist"
            >
              <Heart className="w-5.5 h-5.5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Cart Badge */}
            <button
              onClick={onOpenCart}
              className="relative p-2.5 text-gray-600 dark:text-gray-300 hover:text-[#FF6B00] dark:hover:text-[#FF6B00] transition-colors"
              title="Shopping Cart"
            >
              <ShoppingCart className="w-5.5 h-5.5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#FF6B00] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-md shadow-[#FF6B00]/20">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={onToggleTheme}
              className="p-2.5 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900 hover:text-[#FF6B00] dark:hover:text-[#FF6B00] transition-all cursor-pointer"
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? (
                <Moon className="w-5.5 h-5.5" />
              ) : (
                <Sun className="w-5.5 h-5.5 text-[#FF6B00]" />
              )}
            </button>

            {/* Admin Dashboard Trigger */}
            {isAdmin && (
              <button
                onClick={onOpenAdmin}
                className="flex items-center space-x-1.5 text-xs font-semibold bg-[#111827] text-white px-3.5 py-2 rounded-full shadow-lg shadow-gray-900/10 hover:bg-gray-800 transition-all cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-[#FF6B00] animate-spin-slow" />
                <span>Admin Panel</span>
              </button>
            )}

            {/* User Account / Auth */}
            {user ? (
              <div className="flex items-center space-x-3">
                <button
                  onClick={onOpenLoyalty}
                  className="text-right hover:opacity-85 transition-opacity group cursor-pointer"
                  title="Open Loyalty Rewards Dashboard"
                  id="open-loyalty-desktop"
                >
                  <p className="text-xs font-bold text-gray-900 dark:text-white group-hover:text-[#FF6B00] transition-colors">{user.name}</p>
                  <p className="text-[10px] font-mono text-[#FF6B00] font-semibold flex items-center justify-end space-x-1">
                    <span>{user.loyaltyPoints} Points</span>
                    <span>🎁</span>
                  </p>
                </button>
                <button
                  onClick={onLogout}
                  className="text-xs text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors border-l pl-3 border-gray-200 dark:border-gray-800 py-1"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center space-x-1.5 bg-[#FF6B00] text-white text-xs font-bold px-4 py-2.5 rounded-full hover:bg-[#E05E00] shadow-lg shadow-[#FF6B00]/20 transition-all cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Login / Register</span>
              </button>
            )}

          </div>

          {/* Mobile Hamburguer & Quick Buttons */}
          <div className="md:hidden flex items-center space-x-3">
            
            {/* Quick Cart */}
            <button onClick={onOpenCart} className="relative p-2 text-gray-600 dark:text-gray-300">
              <ShoppingCart className="w-5.5 h-5.5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#FF6B00] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Category Ribbon - Scrollable */}
      <div className="bg-gray-50 dark:bg-gray-900 border-t border-b border-gray-100 dark:border-gray-800 overflow-x-auto whitespace-nowrap transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 py-2 sm:py-3 flex items-center space-x-2 sm:space-x-4 text-xs font-semibold text-gray-600 dark:text-gray-300">
          <span className="text-gray-400 dark:text-gray-500 uppercase font-mono tracking-wider pr-2 border-r border-gray-200 dark:border-gray-800">Categories:</span>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                selectedCategory === category
                  ? 'bg-[#FF6B00] text-white shadow-sm'
                  : 'hover:bg-gray-200 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 px-4 py-4 space-y-4 shadow-inner"
          >
            {/* Search - Mobile */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2.5 pl-10 pr-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-950 dark:text-gray-50 text-sm focus:outline-none"
              />
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            </div>

            {/* Quick links & profile */}
            <div className="flex flex-col space-y-2">
              {/* Theme Toggle - Mobile */}
              <button
                onClick={onToggleTheme}
                className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 text-sm font-semibold border border-gray-100 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all text-left"
              >
                <span className="flex items-center space-x-2.5">
                  {theme === 'light' ? (
                    <>
                      <Moon className="w-4 h-4 text-[#FF6B00]" />
                      <span>Dark Theme</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-4 h-4 text-[#FF6B00]" />
                      <span>Light Theme</span>
                    </>
                  )}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                  {theme === 'light' ? 'Off' : 'On'}
                </span>
              </button>

              <a 
                href="tel:+233245116789"
                className="flex items-center space-x-2.5 p-2.5 rounded-xl bg-[#FF6B00]/5 dark:bg-[#FF6B00]/10 text-gray-800 dark:text-gray-200 text-sm font-semibold border border-[#FF6B00]/10 dark:border-[#FF6B00]/20"
              >
                <PhoneCall className="w-4 h-4 text-[#FF6B00]" />
                <span>Call Accra Direct: +233 24 511 6789</span>
              </a>

              {isAdmin && (
                <button
                  onClick={() => { setIsMobileMenuOpen(false); onOpenAdmin(); }}
                  className="flex items-center space-x-2.5 p-2.5 rounded-xl bg-gray-900 dark:bg-gray-800 text-white text-sm font-semibold"
                >
                  <Settings className="w-4 h-4 text-[#FF6B00]" />
                  <span>Admin Panel</span>
                </button>
              )}

              <button
                onClick={() => { setIsMobileMenuOpen(false); onOpenWishlist(); }}
                className="flex items-center space-x-2.5 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-semibold text-left border border-gray-100 dark:border-gray-800"
              >
                <Heart className="w-4 h-4 text-red-500" />
                <span>My Wishlist ({wishlistCount})</span>
              </button>

              <button
                onClick={() => { setIsMobileMenuOpen(false); onOpenTracking(); }}
                className="flex items-center space-x-2.5 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-semibold text-left border border-gray-100 dark:border-gray-800"
              >
                <Truck className="w-4 h-4 text-[#FF6B00]" />
                <span>Track My Order</span>
              </button>

              {compareList.length > 0 && (
                <button
                  onClick={() => { setIsMobileMenuOpen(false); onOpenCompare(); }}
                  className="flex items-center space-x-2.5 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-semibold text-left border border-gray-100 dark:border-gray-800"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#FF6B00]" />
                  <span>Compare ({compareList.length})</span>
                </button>
              )}
            </div>

            {/* User State - Mobile */}
            <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
              {user ? (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
                  <button
                    onClick={() => { setIsMobileMenuOpen(false); onOpenLoyalty(); }}
                    className="text-left cursor-pointer"
                    id="open-loyalty-mobile"
                  >
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{user.name}</p>
                    <p className="text-[11px] font-mono text-[#FF6B00] font-semibold flex items-center space-x-1">
                      <span>{user.loyaltyPoints} Loyalty Points</span>
                      <span>🎁</span>
                    </p>
                  </button>
                  <button
                    onClick={() => { setIsMobileMenuOpen(false); onLogout(); }}
                    className="text-xs font-semibold text-red-500 bg-red-50 dark:bg-red-950/20 px-3 py-1.5 rounded-lg border border-red-100 dark:border-red-900/30"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => { setIsMobileMenuOpen(false); onOpenAuth(); }}
                  className="w-full flex items-center justify-center space-x-2 bg-[#FF6B00] text-white text-sm font-bold py-3 rounded-xl hover:bg-[#E05E00]"
                >
                  <UserIcon className="w-4 h-4" />
                  <span>Login / Create Account</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
