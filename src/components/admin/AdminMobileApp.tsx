import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Smartphone, 
  TrendingUp, 
  ShoppingBag, 
  Wrench, 
  AlertTriangle, 
  Check, 
  Bell, 
  ShieldAlert 
} from 'lucide-react';
import { Product, Order, RepairBooking } from '../../types';
import BatteryDiagnosticsD3 from './BatteryDiagnosticsD3';

interface AdminMobileAppProps {
  products: Product[];
  orders: Order[];
  repairs: RepairBooking[];
  expenses: { id: string; amount: number }[];
}

export default function AdminMobileApp({ products, orders, repairs, expenses }: AdminMobileAppProps) {
  const [activeAlert, setActiveAlert] = useState<string | null>('🚨 SwiftCom: New Order #ORD-8419 for GHS 17,500 has been paid successfully!');
  const [isSimulatorDarkMode, setIsSimulatorDarkMode] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState<{ active: boolean; type: string } | null>(null);
  const [currentBatteryLevel, setCurrentBatteryLevel] = useState<number>(100);
  const [currentBatteryCaseName, setCurrentBatteryCaseName] = useState<string>('REP-409');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    if (showResetConfirm) {
      const timer = setTimeout(() => {
        setShowResetConfirm(false);
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [showResetConfirm]);

  const touchStartX = useRef<number | null>(null);
  const frameTouchStartX = useRef<number | null>(null);
  const frameTouchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchEndX - touchStartX.current;
    if (diff > 15) {
      setIsSimulatorDarkMode(true);
      triggerHaptic('Toggle Swiped Right [Double Pulse]');
    } else if (diff < -15) {
      setIsSimulatorDarkMode(false);
      triggerHaptic('Toggle Swiped Left [Single Pulse]');
    }
    touchStartX.current = null;
  };

  const handleFrameTouchStart = (e: React.TouchEvent) => {
    frameTouchStartX.current = e.touches[0].clientX;
    frameTouchStartY.current = e.touches[0].clientY;
  };

  const handleFrameTouchEnd = (e: React.TouchEvent) => {
    if (frameTouchStartX.current === null || frameTouchStartY.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const diffX = touchEndX - frameTouchStartX.current;
    const diffY = touchEndY - frameTouchStartY.current;

    // Minimum swipe threshold: 30px
    if (Math.abs(diffX) > 30 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX > 0) {
        setIsSimulatorDarkMode(true);
        triggerHaptic('Swipe Right: Dark Theme [Double Pulse]');
      } else {
        setIsSimulatorDarkMode(false);
        triggerHaptic('Swipe Left: Light Theme [Single Pulse]');
      }
    } else if (Math.abs(diffY) > 30 && Math.abs(diffY) > Math.abs(diffX)) {
      if (diffY > 0) {
        triggerTestAlert();
        triggerHaptic('Swipe Down: Generated Notification [Heavy Tap]');
      } else {
        setActiveAlert(null);
        triggerHaptic('Swipe Up: Alerts Dismissed [Light Tap]');
      }
    }

    frameTouchStartX.current = null;
    frameTouchStartY.current = null;
  };

  const triggerHaptic = (type: string) => {
    setHapticFeedback({ active: true, type });
    // Simulate real hardware vibration audio pattern if audioContext is available
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContext) {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(65, ctx.currentTime); // low hum frequency
        
        if (type.includes('Double')) {
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.05);
          gain.gain.setValueAtTime(0, ctx.currentTime + 0.1);
          gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.15);
          gain.gain.setValueAtTime(0, ctx.currentTime + 0.2);
          osc.start();
          osc.stop(ctx.currentTime + 0.25);
        } else if (type.includes('Heavy')) {
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.05);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15);
          osc.start();
          osc.stop(ctx.currentTime + 0.2);
        } else {
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.05);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.1);
          osc.start();
          osc.stop(ctx.currentTime + 0.15);
        }
      }
    } catch (e) {
      // Ignore audio context errors gracefully
    }

    setTimeout(() => {
      setHapticFeedback(prev => prev ? { ...prev, active: false } : null);
    }, 1000);
  };

  const settledRevenue = orders
    .filter(o => o.paymentStatus === 'Paid')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const activeRepairsCount = repairs.filter(r => r.status !== 'Ready' && r.status !== 'Delivered').length;
  const lowStockCount = products.filter(p => p.inventory < 5).length;

  const triggerTestAlert = () => {
    const alertsList = [
      '🚨 SwiftCom: MTN MoMo Payment received of GHS 8,500 for order #ORD-2489.',
      '⚠️ Alert: HP Pavilion 15 stock fell below 3 units. Reorder soon!',
      '🔧 Workshop: Kwame diagnosed Smartphone rep-2 as [Logic Board Defect].',
      '🚚 Logistics: Same-day delivery courier booked via DHL API for Accra central.'
    ];
    const randomAlert = alertsList[Math.floor(Math.random() * alertsList.length)];
    setActiveAlert(randomAlert);
  };

  return (
    <div className="space-y-6" id="admin-mobile-app-simulator">
      
      {/* INTRO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50 dark:bg-gray-900 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-400">Mobile Companion App Simulator</h4>
          <p className="text-[10px] text-gray-500 mt-0.5">Test simulated push notifications and view live store operations from an executive mobile viewport</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-xs font-sans items-start">
        
        {/* EXPLANATION PANEL (6 COLS) */}
        <div className="md:col-span-6 bg-white dark:bg-gray-950 p-6 rounded-3xl border border-gray-100 dark:border-gray-850 space-y-4 shadow-xs">
          <h5 className="font-extrabold uppercase font-display text-gray-950 dark:text-white text-xs flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-[#FF6B00]" /> CEO Mobile Dashboard Simulator
          </h5>
          
          <p className="text-gray-500 leading-relaxed text-[11px]">
            The <strong>SwiftCom Owner Mobile App</strong> delivers real-time notifications to the business owner's smartphone whenever high-value purchases are settled or technician states update.
          </p>

          <div className="space-y-2 text-[10px] bg-gray-50 dark:bg-gray-900 p-3.5 rounded-2xl border border-gray-100 dark:border-gray-800">
            <p className="font-bold text-gray-700 dark:text-gray-300">Features Tested in this Simulator:</p>
            <ul className="list-disc list-inside space-y-1 text-gray-500 leading-relaxed">
              <li>Automatic push notifications on order completions</li>
              <li>Real-time stock depletion alarm systems</li>
              <li>Live repair pipeline metrics mirroring main database</li>
              <li>Instant MoMo payment status ledger logs</li>
            </ul>
          </div>

          <button
            onClick={triggerTestAlert}
            className="w-full flex items-center justify-center space-x-1 bg-gray-950 hover:bg-gray-900 dark:bg-gray-800 dark:hover:bg-gray-700 text-white font-bold py-3.5 rounded-xl cursor-pointer shadow-sm transition-all"
          >
            <Bell className="w-4 h-4 text-[#FF6B00]" />
            <span>Generate Simulated Push Notification</span>
          </button>
        </div>

        {/* SMARTPHONE FRAME (6 COLS) */}
        <div className="md:col-span-6 flex justify-center">
          
          {/* Visual iPhone outer frame */}
          <motion.div 
            animate={{
              backgroundColor: isSimulatorDarkMode ? '#030712' : '#ffffff',
              color: isSimulatorDarkMode ? '#ffffff' : '#111827'
            }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
            onTouchStart={handleFrameTouchStart}
            onTouchEnd={handleFrameTouchEnd}
            className="rounded-[40px] p-4 border-[8px] border-gray-900 shadow-2xl relative min-h-[500px] w-72 flex flex-col justify-between overflow-hidden cursor-grab active:cursor-grabbing select-none"
          >
            
            {/* Dynamic camera notch island */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-black w-24 h-5 rounded-full z-20 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-900/40 mr-12"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-gray-900"></div>
            </div>

            {/* Simulated status bar */}
            <div className={`flex justify-between items-center px-3 pt-3 text-[8px] font-mono font-bold transition-colors duration-300 ${
              isSimulatorDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              <span>9:41 AM</span>
              <div className="flex items-center space-x-1.5">
                <span>5G</span>
                <span>📶</span>
                <span className={currentBatteryLevel < 20 ? 'text-red-500 animate-pulse font-extrabold flex items-center gap-0.5' : 'flex items-center gap-0.5'}>
                  {currentBatteryLevel < 20 ? '🪫' : '🔋'} {currentBatteryLevel}%
                </span>
              </div>
            </div>

            {/* SCREEN CONTENT AREA */}
            <div className="flex-1 py-4 text-left space-y-4">
              
              {/* Dynamic simulated push notification alert */}
              {activeAlert && (
                <div className={`p-2.5 rounded-2xl shadow-lg relative flex items-start space-x-2 animate-bounce border transition-colors duration-200 ${
                  isSimulatorDarkMode 
                    ? 'bg-gray-900/90 border-gray-800' 
                    : 'bg-gray-100/90 border-gray-200'
                }`}>
                  <div className="w-5 h-5 rounded-full bg-[#FF6B00] flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                    ⚡
                  </div>
                  <div className="text-[8px] leading-relaxed">
                    <p className={`font-black ${isSimulatorDarkMode ? 'text-white' : 'text-gray-900'}`}>SwiftCom Alerts</p>
                    <p className={isSimulatorDarkMode ? 'text-gray-300' : 'text-gray-700'}>{activeAlert}</p>
                  </div>
                  <button onClick={() => setActiveAlert(null)} className="absolute top-1 right-1.5 text-gray-400 font-bold hover:text-red-500">×</button>
                </div>
              )}

              {/* Critical Battery Warning Badge */}
              {currentBatteryLevel < 20 && (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: [0.95, 1.03, 0.95], opacity: 1 }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
                  className="bg-red-500 text-white p-2.5 rounded-2xl flex items-center space-x-2.5 shadow-lg border border-red-400/35"
                >
                  <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center text-[10px] font-bold text-red-600 flex-shrink-0 animate-pulse">
                    ⚠️
                  </div>
                  <div className="flex-1 text-[8px] font-mono leading-tight">
                    <p className="font-black uppercase tracking-wider text-[9px]">Critical Battery: {currentBatteryLevel}%</p>
                    <p className="text-red-100 font-sans text-[7.5px]">Rapid depletion alert on {currentBatteryCaseName}</p>
                  </div>
                </motion.div>
              )}

              {/* Companion App logo */}
              <div className={`flex items-center justify-between p-2.5 rounded-xl border transition-colors duration-200 ${
                isSimulatorDarkMode 
                  ? 'bg-gray-900 border-gray-800' 
                  : 'bg-gray-100 border-gray-200'
              }`}>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">🟠</span>
                  <div>
                    <h6 className={`text-[10px] font-extrabold leading-tight ${isSimulatorDarkMode ? 'text-white' : 'text-gray-900'}`}>SwiftCom Business</h6>
                    <p className="text-[6px] text-emerald-500 font-bold uppercase tracking-widest font-mono">Operations: Online</p>
                  </div>
                </div>

                {/* Theme Toggle switch */}
                <button
                  onClick={() => setIsSimulatorDarkMode(!isSimulatorDarkMode)}
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  className={`relative inline-flex h-4 w-8 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-250 ease-in-out focus:outline-none ${
                    isSimulatorDarkMode ? 'bg-emerald-500' : 'bg-gray-300'
                  }`}
                  aria-label="Toggle Simulator Theme"
                  id="simulator-theme-toggle"
                >
                  <span
                    className={`pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow-sm transition duration-250 ease-in-out ${
                      isSimulatorDarkMode ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Mobile Stats grid */}
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                
                {/* Revenue */}
                <div className={`p-2.5 rounded-xl border text-left space-y-1 transition-colors duration-200 ${
                  isSimulatorDarkMode 
                    ? 'bg-gray-900 border-gray-800' 
                    : 'bg-gray-100 border-gray-200'
                }`}>
                  <span className="text-[6px] text-gray-500 font-mono font-bold uppercase">GHS Inflows</span>
                  <p className="font-mono font-black text-[11px] text-emerald-500">GHS {settledRevenue.toLocaleString()}</p>
                </div>

                {/* Orders */}
                <div className={`p-2.5 rounded-xl border text-left space-y-1 transition-colors duration-200 ${
                  isSimulatorDarkMode 
                    ? 'bg-gray-900 border-gray-800' 
                    : 'bg-gray-100 border-gray-200'
                }`}>
                  <span className="text-[6px] text-gray-500 font-mono font-bold uppercase">Today's Sales</span>
                  <p className={`font-mono font-black text-[11px] ${isSimulatorDarkMode ? 'text-white' : 'text-gray-900'}`}>{orders.length} Orders</p>
                </div>

                {/* Repairs */}
                <div className={`p-2.5 rounded-xl border text-left space-y-1 transition-colors duration-200 ${
                  isSimulatorDarkMode 
                    ? 'bg-gray-900 border-gray-800' 
                    : 'bg-gray-100 border-gray-200'
                }`}>
                  <span className="text-[6px] text-gray-500 font-mono font-bold uppercase">Active Repairs</span>
                  <p className="font-mono font-black text-[11px] text-amber-500">{activeRepairsCount} Devices</p>
                </div>

                {/* Inventory warning */}
                <div className={`p-2.5 rounded-xl border text-left space-y-1 transition-colors duration-200 ${
                  isSimulatorDarkMode 
                    ? 'bg-gray-900 border-gray-800' 
                    : 'bg-gray-100 border-gray-200'
                }`}>
                  <span className="text-[6px] text-gray-500 font-mono font-bold uppercase">Low Stock SKUs</span>
                  <p className="font-mono font-black text-[11px] text-red-500">{lowStockCount} Products</p>
                </div>

              </div>

              {/* D3 Battery Depletion Diagnostics chart */}
              <BatteryDiagnosticsD3 
                isDarkMode={isSimulatorDarkMode} 
                onBatteryLevelChange={(level, caseName) => {
                  setCurrentBatteryLevel(level);
                  setCurrentBatteryCaseName(caseName);
                }}
                onReset={() => setShowResetConfirm(true)}
              />

              {/* Mini quick activity feed */}
              <div className={`p-2.5 rounded-xl border space-y-1.5 text-[7px] transition-colors duration-200 ${
                isSimulatorDarkMode 
                  ? 'bg-gray-900 border-gray-800 text-gray-300' 
                  : 'bg-gray-100 border-gray-200 text-gray-700'
              }`}>
                <span className="text-[6px] font-bold font-mono text-gray-500 uppercase tracking-widest">Active Operations Logger</span>
                <p className={isSimulatorDarkMode ? 'text-gray-300' : 'text-gray-700'}>✓ Kofi assigned Kwame to diagnostic case rep-2</p>
                <p className={isSimulatorDarkMode ? 'text-gray-300' : 'text-gray-700'}>✓ New inventory snapshot exported by Owner</p>
              </div>

            </div>

            {/* Bottom home handle bar indicator */}
            <div className={`w-24 h-1 rounded-full mx-auto mt-2 transition-colors duration-200 ${
              isSimulatorDarkMode ? 'bg-white/45' : 'bg-gray-300'
            }`}></div>

            {/* Simulated Haptic Feedback visual animation overlay */}
            {hapticFeedback && hapticFeedback.active && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 1, 0] }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
                className="absolute inset-0 z-50 pointer-events-none flex flex-col items-center justify-center bg-emerald-500/10 backdrop-blur-[1px]"
              >
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: [0.7, 1.2, 1.4, 1.6], opacity: [0, 0.9, 0.9, 0] }}
                  transition={{ duration: 0.75, ease: "easeOut" }}
                  className="relative w-28 h-28 flex items-center justify-center"
                >
                  <div className="absolute inset-0 rounded-full border-4 border-emerald-500/60 animate-ping" />
                  <div className="absolute inset-4 rounded-full border-2 border-emerald-400/40" />
                  <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-sm font-bold text-white shadow-xl animate-bounce">
                    📳
                  </div>
                </motion.div>
                
                <motion.div 
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="mt-6 mx-4 bg-gray-950/95 border border-gray-800 px-3.5 py-2 rounded-2xl text-[9px] font-mono font-bold text-white uppercase tracking-wider text-center shadow-2xl space-y-1"
                >
                  <p className="text-[#FF6B00] text-[10px] font-black flex items-center justify-center gap-1">
                    <span>⚡</span> Haptic Simulated <span>⚡</span>
                  </p>
                  <p className="text-gray-300 text-[8px] lowercase font-normal">{hapticFeedback.type}</p>
                </motion.div>
              </motion.div>
            )}

            {/* Temporary floating confirmation message for resetting diagnostics */}
            {showResetConfirm && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 450, damping: 25 }}
                className="absolute top-16 left-4 right-4 z-40 bg-emerald-600 dark:bg-emerald-500 text-white px-3.5 py-2 rounded-2xl flex items-center justify-center space-x-2 shadow-2xl border border-emerald-400/30 text-center font-bold"
              >
                <span className="text-[10px] animate-bounce">✨</span>
                <span className="text-[8px] font-mono tracking-wider font-extrabold uppercase">Diagnostic Reset Successfully</span>
                <span className="text-[10px] animate-bounce">✨</span>
              </motion.div>
            )}

          </motion.div>

        </div>

      </div>

    </div>
  );
}
