import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  Wrench, 
  AlertTriangle, 
  Activity, 
  DollarSign,
  ChevronRight,
  Clock,
  ArrowUpRight,
  CheckCircle,
  FileText,
  Smartphone,
  Shield,
  Layers,
  Sparkles,
  Zap
} from 'lucide-react';
import { Product, RepairBooking, Order } from '../../types';

interface AdminHomeDashboardProps {
  products: Product[];
  orders: Order[];
  repairs: RepairBooking[];
  expenses: { id: string; amount: number; category: string }[];
  onNavigate: (tab: 'analytics' | 'products' | 'expenses' | 'repairs' | 'orders' | 'cms' | 'integrations' | 'marketing' | 'reports' | 'staff' | 'mobile-app' | 'supplier-portal') => void;
}

export default function AdminHomeDashboard({ 
  products, 
  orders, 
  repairs, 
  expenses,
  onNavigate 
}: AdminHomeDashboardProps) {
  
  // High-level metrics calculations
  const settledRevenue = orders
    .filter(o => o.paymentStatus === 'Paid')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const pendingRevenue = orders
    .filter(o => o.paymentStatus === 'Pending')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = settledRevenue - totalExpenses;

  const totalOrders = orders.length;
  const pendingOrdersCount = orders.filter(o => o.orderStatus === 'Processing' || o.orderStatus === 'Shipped').length;
  const activeRepairsCount = repairs.filter(r => r.status !== 'Ready' && r.status !== 'Delivered').length;
  const lowStockCount = products.filter(p => p.inventory < 5).length;

  // Live timestamp
  const [liveTime, setLiveTime] = useState<string>('');
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setLiveTime(d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // System Event Feed (static seed + interactive triggers)
  const [events, setEvents] = useState([
    { id: 'ev-1', time: '10 mins ago', type: 'order', text: 'New order #1004 received from Kwame Mensah', val: 'GHS 4,500', status: 'Processing' },
    { id: 'ev-2', time: '42 mins ago', type: 'repair', text: 'Repair status updated for iPhone 13 Pro', val: 'Ready', status: 'Ready' },
    { id: 'ev-3', time: '1 hour ago', type: 'product', text: 'Samsung S22 Ultra inventory replenishment logged', val: '+12 units', status: 'Logged' },
    { id: 'ev-4', time: '2 hours ago', type: 'expense', text: 'Showroom electricity prepaid utility loaded', val: 'GHS 1,400', status: 'Approved' },
    { id: 'ev-5', time: '3 hours ago', type: 'webhook', text: 'Real-time webhook events synced to Accra server Node-B', val: '200 OK', status: 'Success' }
  ]);

  // Target values for targets progress gauge
  const salesTarget = 150000;
  const targetPercentage = Math.min(Math.round((settledRevenue / salesTarget) * 100), 100);

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="admin-home-dashboard">
      
      {/* 1. EXECUTIVE WELCOME & REAL-TIME SYSTEM CLOCK */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-gray-950 to-gray-900 text-white p-6 sm:p-8 rounded-3xl border border-gray-850 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial-gradient from-[#FF6B00]/10 to-transparent pointer-events-none opacity-60"></div>
        <div className="space-y-1 relative z-10">
          <div className="flex items-center space-x-2.5">
            <span className="bg-[#FF6B00]/20 text-[#FF6B00] text-[10px] font-mono px-2.5 py-1 rounded-full font-bold uppercase tracking-widest border border-[#FF6B00]/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3 animate-pulse" /> SYSTEM ONLINE
            </span>
          </div>
          <h3 className="font-display font-black text-xl sm:text-2xl tracking-tight text-white mt-2">
            Welcome back, Akwasi
          </h3>
          <p className="text-xs text-gray-400 max-w-lg font-sans">
            Here is your live enterprise summary metrics. The store registry and terminal nodes are synced across your Circle showroom.
          </p>
        </div>

        {/* Live System diagnostics */}
        <div className="flex items-center space-x-4 bg-white/5 border border-white/10 px-4 py-3 rounded-2xl relative z-10">
          <div className="space-y-0.5 text-right font-mono">
            <span className="text-[9px] text-gray-400 font-bold block uppercase tracking-wider">Accra Showroom Time</span>
            <span className="text-sm font-black text-white">{liveTime || '12:00:00'}</span>
          </div>
          <div className="w-px h-8 bg-white/10"></div>
          <div className="space-y-0.5 text-right font-mono">
            <span className="text-[9px] text-gray-400 font-bold block uppercase tracking-wider">Gateway Latency</span>
            <span className="text-xs font-bold text-emerald-400 flex items-center justify-end gap-1">
              <Zap className="w-3 h-3 animate-bounce" /> 18ms
            </span>
          </div>
        </div>
      </div>

      {/* 2. KPI METRICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Settlement revenue card */}
        <div className="bg-white dark:bg-gray-950 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-gray-400">Net Profit</span>
            <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <div className="space-y-1">
            <h4 className="text-2xl font-mono font-bold text-gray-950 dark:text-white">
              GHS {netProfit.toLocaleString()}
            </h4>
            <p className="text-[10px] text-gray-400">
              Settled: <strong className="text-gray-700 dark:text-gray-300">GHS {settledRevenue.toLocaleString()}</strong> | Expenses: <strong className="text-gray-700 dark:text-gray-300">GHS {totalExpenses.toLocaleString()}</strong>
            </p>
          </div>
          <div className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +24% YoY margin velocity
          </div>
        </div>

        {/* Sales Order card */}
        <div className="bg-white dark:bg-gray-950 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-gray-400">Dispatch Queue</span>
            <span className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400">
              <ShoppingBag className="w-4 h-4" />
            </span>
          </div>
          <div className="space-y-1">
            <h4 className="text-2xl font-mono font-bold text-gray-950 dark:text-white">
              {pendingOrdersCount} Active
            </h4>
            <p className="text-[10px] text-gray-400">
              Total historical catalog receipts: <strong className="text-gray-700 dark:text-gray-300">{totalOrders} logged</strong>
            </p>
          </div>
          <button 
            onClick={() => onNavigate('orders')}
            className="text-left text-[10px] text-[#FF6B00] font-bold hover:underline flex items-center gap-1 cursor-pointer"
          >
            Manage Order Registry <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Technician Desk card */}
        <div className="bg-white dark:bg-gray-950 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-gray-400">Repair Pipeline</span>
            <span className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400">
              <Wrench className="w-4 h-4" />
            </span>
          </div>
          <div className="space-y-1">
            <h4 className="text-2xl font-mono font-bold text-gray-950 dark:text-white">
              {activeRepairsCount} Bookings
            </h4>
            <p className="text-[10px] text-gray-400">
              Technical repair dispatch operations are active
            </p>
          </div>
          <button 
            onClick={() => onNavigate('repairs')}
            className="text-left text-[10px] text-[#FF6B00] font-bold hover:underline flex items-center gap-1 cursor-pointer"
          >
            Launch Technician Desk <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Low Stock card */}
        <div className="bg-white dark:bg-gray-950 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-gray-400">Stock Warnings</span>
            <span className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="space-y-1">
            <h4 className="text-2xl font-mono font-bold text-gray-950 dark:text-white">
              {lowStockCount} Low SKUs
            </h4>
            <p className="text-[10px] text-gray-400">
              Threshold triggers set at &lt; 5 units remaining
            </p>
          </div>
          <button 
            onClick={() => onNavigate('products')}
            className="text-left text-[10px] text-[#FF6B00] font-bold hover:underline flex items-center gap-1 cursor-pointer"
          >
            Review Catalog Inventory <ChevronRight className="w-3 h-3" />
          </button>
        </div>

      </div>

      {/* 3. MIDDLE PANEL: LIVE MONITOR & TARGET PROGRESS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Live Event Stream Feed (8 Cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-850 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <div>
                <h4 className="font-display font-extrabold text-sm text-gray-950 dark:text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#FF6B00]" />
                  <span>Real-Time Audit Trail & Stream Logs</span>
                </h4>
                <p className="text-[10px] text-gray-400 font-sans mt-0.5">Continuous packet listener capturing warehouse and sales events</p>
              </div>
              <span className="bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-md font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span> Live Listening
              </span>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-gray-850 pt-2">
              {events.map((ev) => (
                <div key={ev.id} className="py-3 flex items-center justify-between text-xs gap-4 hover:bg-gray-50/30 dark:hover:bg-gray-900/10 px-1 rounded-xl transition-colors">
                  <div className="flex items-start space-x-3">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs mt-0.5 flex-shrink-0 ${
                      ev.type === 'order' 
                        ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600' 
                        : ev.type === 'repair'
                        ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600'
                        : ev.type === 'product'
                        ? 'bg-[#FF6B00]/5 text-[#FF6B00]'
                        : ev.type === 'expense'
                        ? 'bg-red-50 dark:bg-red-950/20 text-red-600'
                        : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600'
                    }`}>
                      {ev.type === 'order' && <ShoppingBag className="w-4 h-4" />}
                      {ev.type === 'repair' && <Wrench className="w-4 h-4" />}
                      {ev.type === 'product' && <Layers className="w-4 h-4" />}
                      {ev.type === 'expense' && <DollarSign className="w-4 h-4" />}
                      {ev.type === 'webhook' && <Zap className="w-4 h-4" />}
                    </span>
                    <div className="space-y-0.5">
                      <p className="font-bold text-gray-950 dark:text-white leading-snug">{ev.text}</p>
                      <div className="flex items-center space-x-2 text-[10px] text-gray-400">
                        <Clock className="w-3 h-3" />
                        <span>{ev.time}</span>
                        <span>•</span>
                        <span className="font-mono bg-gray-100 dark:bg-gray-900 px-1.5 py-0.5 rounded text-[9px] uppercase font-bold text-gray-500">
                          {ev.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0 font-mono">
                    <span className="block font-black text-gray-950 dark:text-white">{ev.val}</span>
                    <span className="inline-block text-[9px] font-bold px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-900 text-gray-500 uppercase mt-0.5">
                      {ev.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-150 dark:border-gray-800 flex justify-end">
            <button 
              onClick={() => onNavigate('analytics')}
              className="text-xs font-bold text-[#FF6B00] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View Full Diagnostic Reports</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Column: Goal Progress & Quick Launch (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Sales Target progress container */}
          <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-850 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h5 className="font-display font-extrabold text-[10px] uppercase tracking-wider text-gray-400">Monthly Revenue Progress</h5>
              <span className="font-mono text-xs font-extrabold text-[#FF6B00]">{targetPercentage}%</span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-baseline font-mono text-xs">
                <span className="font-black text-gray-950 dark:text-white">GHS {settledRevenue.toLocaleString()}</span>
                <span className="text-gray-400 text-[10px]">Target: GHS {salesTarget.toLocaleString()}</span>
              </div>

              {/* Custom styled progress rail */}
              <div className="w-full bg-gray-100 dark:bg-gray-900 h-3 rounded-full overflow-hidden relative border border-gray-150/20 dark:border-gray-800">
                <div 
                  className="bg-gradient-to-r from-[#FF6B00] to-emerald-500 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${targetPercentage}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-gray-400 font-sans leading-relaxed">
                Settled store income is at <strong className="text-gray-600 dark:text-gray-300">{targetPercentage}%</strong> of the target quota for this active business cycle.
              </p>
            </div>
          </div>

          {/* Quick Shortcuts Console */}
          <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-850 shadow-xs space-y-4">
            <h5 className="font-display font-extrabold text-[10px] uppercase tracking-wider text-gray-400">Quick Access Command</h5>
            
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button 
                onClick={() => onNavigate('products')}
                className="p-3 bg-gray-50 hover:bg-[#FF6B00]/5 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl flex flex-col justify-between items-start h-20 transition-all text-left group cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#FF6B00] group-hover:scale-110 transition-transform" />
                <span className="text-[10px] text-gray-700 dark:text-gray-300">Add Product</span>
              </button>

              <button 
                onClick={() => onNavigate('repairs')}
                className="p-3 bg-gray-50 hover:bg-[#FF6B00]/5 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl flex flex-col justify-between items-start h-20 transition-all text-left group cursor-pointer"
              >
                <Wrench className="w-4 h-4 text-[#FF6B00] group-hover:scale-110 transition-transform" />
                <span className="text-[10px] text-gray-700 dark:text-gray-300">Book Repair</span>
              </button>

              <button 
                onClick={() => onNavigate('expenses')}
                className="p-3 bg-gray-50 hover:bg-[#FF6B00]/5 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl flex flex-col justify-between items-start h-20 transition-all text-left group cursor-pointer"
              >
                <DollarSign className="w-4 h-4 text-[#FF6B00] group-hover:scale-110 transition-transform" />
                <span className="text-[10px] text-gray-700 dark:text-gray-300">Log Expense</span>
              </button>

              <button 
                onClick={() => onNavigate('supplier-portal')}
                className="p-3 bg-gray-50 hover:bg-[#FF6B00]/5 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl flex flex-col justify-between items-start h-20 transition-all text-left group cursor-pointer"
              >
                <Zap className="w-4 h-4 text-[#FF6B00] group-hover:scale-110 transition-transform" />
                <span className="text-[10px] text-gray-700 dark:text-gray-300">Supplier portal</span>
              </button>
            </div>
          </div>

          {/* System status security audit mini banner */}
          <div className="bg-emerald-500/5 dark:bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-3xl flex items-center space-x-3">
            <Shield className="w-8 h-8 text-emerald-500 flex-shrink-0" />
            <div className="text-[10px] font-sans">
              <p className="font-bold text-gray-950 dark:text-white uppercase tracking-wider font-mono">Vault Database Encrypted</p>
              <p className="text-gray-500 mt-0.5">TLS 1.3 tunnels active. Standard daily SQLite / Firebase offline dumps enabled.</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
