import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  TrendingUp, 
  Users, 
  ShoppingBag, 
  Wrench, 
  Save, 
  FileText, 
  Settings, 
  AlertTriangle, 
  DollarSign, 
  Activity, 
  Layers, 
  AppWindow, 
  Mail, 
  Shield, 
  Sparkles, 
  Bell, 
  Send, 
  RefreshCw, 
  ChevronRight, 
  Smartphone,
  Eye,
  LayoutDashboard
} from 'lucide-react';
import { Product, RepairBooking, Order, Coupon } from '../types';

// Import modular sub-components
import AdminHomeDashboard from './admin/AdminHomeDashboard';
import AdminAnalytics from './admin/AdminAnalytics';
import AdminExpenses, { Expense } from './admin/AdminExpenses';
import AdminProducts from './admin/AdminProducts';
import AdminCMS from './admin/AdminCMS';
import AdminIntegrations from './admin/AdminIntegrations';
import AdminMarketing from './admin/AdminMarketing';
import AdminRepairs from './admin/AdminRepairs';
import AdminReports from './admin/AdminReports';
import AdminStaff from './admin/AdminStaff';
import AdminMobileApp from './admin/AdminMobileApp';
import AdminSupplierPortal from './admin/AdminSupplierPortal';

interface AdminDashboardProps {
  products: Product[];
  repairs: RepairBooking[];
  orders: Order[];
  coupons: Coupon[];
  onClose: () => void;
  onAddProduct: (p: Product) => void;
  onUpdateProduct: (p: Product) => void;
  onDeleteProduct: (id: string) => void;
  onUpdateRepair: (id: string, status: RepairBooking['status'], notes?: string) => void;
  onUpdateOrder: (id: string, orderStatus: Order['orderStatus'], paymentStatus: Order['paymentStatus']) => void;
  onSaveSettings: (settings: any) => void;
  settings: {
    storeName: string;
    contactPhone: string;
    contactWhatsapp: string;
    contactEmail: string;
    address: string;
    hours: string;
    deliveryFeeAccra: number;
    deliveryFeeOther: number;
    referralPoints: number;
  };
}

export default function AdminDashboard({
  products,
  repairs,
  orders,
  coupons,
  onClose,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateRepair,
  onUpdateOrder,
  onSaveSettings,
  settings
}: AdminDashboardProps) {
  
  // Navigation tabs state
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'analytics' | 'products' | 'expenses' | 'repairs' | 'orders' | 'cms' | 'integrations' | 'marketing' | 'reports' | 'staff' | 'mobile-app' | 'supplier-portal'
  >('dashboard');

  // Grounded custom React state for operating expenses
  const [expenses, setExpenses] = useState<Expense[]>([
    { id: 'exp-1', category: 'Rent', amount: 5500, description: 'Accra Retail Showroom Rental', date: '2026-07-01', receiptAttached: 'Attached PDF' },
    { id: 'exp-2', category: 'Salaries', amount: 12000, description: 'Lead Technician & Staff Payroll', date: '2026-07-01', receiptAttached: 'Attached PDF' },
    { id: 'exp-3', category: 'Electricity', amount: 1400, description: 'Showroom cooling & logic desk utilities', date: '2026-07-02', receiptAttached: 'Attached PDF' },
    { id: 'exp-4', category: 'Internet', amount: 850, description: 'Fiber-optic store and CRM pipeline gateway', date: '2026-07-02', receiptAttached: 'Attached PDF' },
    { id: 'exp-5', category: 'Marketing', amount: 3200, description: 'Google Ads & Instagram lead targeting Accra', date: '2026-07-03', receiptAttached: 'Attached PDF' },
    { id: 'exp-6', category: 'Miscellaneous', amount: 900, description: 'Courier logistics dispatch materials', date: '2026-07-04' }
  ]);

  // AI Assistant drawer / chat states
  const [aiOpen, setAiOpen] = useState(true);
  const [aiMessage, setAiMessage] = useState('');
  const [aiChat, setAiChat] = useState<{ role: 'user' | 'model'; text: string }[]>([
    { role: 'model', text: 'Hello! I am SwiftCom AI, your executive business analyst. I am grounded in your live products catalog, orders logbook, technical repair pipelines, and recorded monthly operating expenses. How can I assist you with profitability analysis or inventory forecasts today?' }
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  // Settings tab form states
  const [storeName, setStoreName] = useState(settings.storeName);
  const [contactPhone, setContactPhone] = useState(settings.contactPhone);
  const [contactWhatsapp, setContactWhatsapp] = useState(settings.contactWhatsapp);
  const [contactEmail, setContactEmail] = useState(settings.contactEmail);
  const [address, setAddress] = useState(settings.address);
  const [deliveryFeeAccra, setDeliveryFeeAccra] = useState(settings.deliveryFeeAccra);
  const [deliveryFeeOther, setDeliveryFeeOther] = useState(settings.deliveryFeeOther);

  const totalRevenue = orders
    .filter(o => o.paymentStatus === 'Paid')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const handleAddExpense = (newExp: Expense) => {
    setExpenses(prev => [newExp, ...prev]);
  };

  const handleEditExpense = (updatedExp: Expense) => {
    setExpenses(prev => prev.map(e => e.id === updatedExp.id ? updatedExp : e));
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const handleSaveStoreSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...settings,
      storeName,
      contactPhone,
      contactWhatsapp,
      contactEmail,
      address,
      deliveryFeeAccra: Number(deliveryFeeAccra),
      deliveryFeeOther: Number(deliveryFeeOther)
    });
    alert('Website store configurations updated successfully!');
  };

  // AI assistant network caller
  const handleSendAiMessage = async (msgText: string) => {
    if (!msgText.trim() || aiLoading) return;
    
    const userMsg = msgText.trim();
    setAiChat(prev => [...prev, { role: 'user', text: userMsg }]);
    setAiMessage('');
    setAiLoading(true);

    try {
      // Build advanced custom context that includes expenses & orders metrics for the AI Business Analyst
      const totalExp = expenses.reduce((sum, e) => sum + e.amount, 0);
      const profit = totalRevenue - totalExp;
      
      const customBusinessContext = `
[SYSTEM BRIEF: The user is the BUSINESS OWNER of SwiftCom Electronics. You must act as their Operational CEO assistant and Financial Analyst. You have permission to discuss revenues, costs, and profit strategies.]
- Monthly gross settled revenue: GHS ${totalRevenue.toLocaleString()}
- Total recorded operational expenses: GHS ${totalExp.toLocaleString()}
- Net operational profit: GHS ${profit.toLocaleString()}
- Active items in inventory: ${products.length} devices
- Active technician repair queue count: ${repairs.filter(r => r.status !== 'Ready' && r.status !== 'Delivered').length} bookings
- Low stock warning count: ${products.filter(p => p.inventory < 5).length} items
`;

      const res = await fetch('/api/gemini/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `${customBusinessContext}\nOwner Query: ${userMsg}`,
          chatHistory: aiChat.map(h => ({ role: h.role, text: h.text }))
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAiChat(prev => [...prev, { role: 'model', text: data.text }]);
      } else {
        throw new Error('AI gateway timeout');
      }
    } catch (err) {
      setAiChat(prev => [...prev, { role: 'model', text: 'Error connecting to Gemini operational analysis node. Please confirm your GEMINI_API_KEY is configured in S2 dashboard.' }]);
    } finally {
      setAiLoading(false);
    }
  };

  // Clickable suggested prompts for rapid owner assessment
  const suggestedPrompts = [
    { label: 'Analyze Profit Margin', prompt: 'Please look at our monthly settled revenue against our expenses and calculate our exact net profit margin. Suggest 3 concrete cost saving steps.' },
    { label: 'Low Stock Risks', prompt: 'Which products are currently low on stock, and what are the inventory replacement priorities?' },
    { label: 'Repair Performance', prompt: 'How is our repair department performing based on active bookings? Do we need to order more spare screens/batteries?' }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-gray-900/40 dark:bg-black/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4 overflow-hidden">
      
      <div className="bg-white dark:bg-gray-950 w-full h-full sm:rounded-3xl sm:h-[95vh] sm:max-w-[96vw] xl:max-w-[90vw] shadow-2xl border border-gray-100 dark:border-gray-900 flex flex-col overflow-hidden animate-scale-up">
        
        {/* HEADER BAR */}
        <div className="bg-gray-950 text-white px-6 py-4 flex items-center justify-between border-b border-gray-850">
          <div className="flex items-center space-x-3">
            <span className="w-8 h-8 rounded-xl bg-[#FF6B00] flex items-center justify-center text-white font-extrabold shadow-md">
              ⚡
            </span>
            <div>
              <h2 className="font-display font-extrabold text-sm sm:text-base tracking-tight text-white flex items-center gap-1.5">
                <span>SwiftCom Control Desk</span>
                <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Enterprise Plus
                </span>
              </h2>
              <p className="text-[10px] text-gray-400 font-sans mt-0.5">Shopify & Amazon-grade control room for Immortal Electronics</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-[10px] font-mono font-bold bg-white/10 text-gray-300 px-3 py-1.5 rounded-xl border border-white/5">
              📍 Circle showroom, Accra
            </span>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
              title="Exit Dashboard"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* WORKSPACE MIDDLE BODY */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* SIDEBAR NAVIGATION (LEFT) */}
          <div className="w-16 md:w-64 bg-gray-950 text-gray-400 border-r border-gray-900 flex flex-col justify-between py-4 flex-shrink-0">
            
            <div className="space-y-1 px-2">
              <span className="hidden md:block text-[9px] font-bold font-mono tracking-widest uppercase text-gray-500 px-3 pb-2">Business Operations</span>
              
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'dashboard' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline">Dashboard Overview</span>
              </button>

              <button
                onClick={() => setActiveTab('analytics')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'analytics' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <Activity className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline">Real-Time Intelligence</span>
              </button>

              <button
                onClick={() => setActiveTab('products')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'products' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <ShoppingBag className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline">Inventory & Bulk Loader</span>
              </button>

              <button
                onClick={() => setActiveTab('supplier-portal')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'supplier-portal' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <RefreshCw className="w-4 h-4 text-[#FF6B00] animate-spin-slow" />
                <span className="hidden md:inline">AI Supplier Engine</span>
              </button>

              <button
                onClick={() => setActiveTab('expenses')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'expenses' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <DollarSign className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline">Expense & Profit Ledger</span>
              </button>

              <button
                onClick={() => setActiveTab('repairs')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'repairs' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <Wrench className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline">Technician Workspace</span>
              </button>

              <button
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'orders' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <FileText className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline">Order Registry</span>
              </button>

              <span className="hidden md:block text-[9px] font-bold font-mono tracking-widest uppercase text-gray-500 px-3 pt-4 pb-2">Digital Marketing & CMS</span>

              <button
                onClick={() => setActiveTab('cms')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'cms' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <Layers className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline">CMS & Section Builder</span>
              </button>

              <button
                onClick={() => setActiveTab('marketing')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'marketing' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <Mail className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline">Campaign Command</span>
              </button>

              <button
                onClick={() => setActiveTab('integrations')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'integrations' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <AppWindow className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline">App Store Marketplace</span>
              </button>

              <span className="hidden md:block text-[9px] font-bold font-mono tracking-widest uppercase text-gray-500 px-3 pt-4 pb-2">Admin & Security</span>

              <button
                onClick={() => setActiveTab('reports')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'reports' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <FileText className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline">Report Export Center</span>
              </button>

              <button
                onClick={() => setActiveTab('staff')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'staff' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <Shield className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline">Staff & Security Matrix</span>
              </button>

              <button
                onClick={() => setActiveTab('mobile-app')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all font-bold text-xs cursor-pointer ${
                  activeTab === 'mobile-app' ? 'bg-white/10 text-white font-black' : 'hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <Smartphone className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden md:inline">Mobile Owner Simulator</span>
              </button>
            </div>

            {/* Bottom mini user tag */}
            <div className="px-3 border-t border-gray-900 pt-4 hidden md:flex items-center space-x-3">
              <span className="text-xl">🇬🇭</span>
              <div>
                <p className="font-bold text-white text-xs">Akwasi Prempeh</p>
                <p className="text-[10px] text-gray-500 font-mono uppercase">Super Owner</p>
              </div>
            </div>

          </div>

          {/* DYNAMIC VIEW CONTAINER AREA (MIDDLE PANEL) */}
          <div className="flex-1 bg-gray-50/50 dark:bg-gray-900/40 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
            
            {/* Real-time active alerts banner */}
            <div className="bg-[#FF6B00]/5 border border-[#FF6B00]/10 p-3.5 rounded-2xl flex items-center justify-between text-xs font-sans text-gray-700 dark:text-gray-300">
              <div className="flex items-center space-x-2.5">
                <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-ping flex-shrink-0"></span>
                <p>
                  <strong>Active Operations Alerts:</strong> <span className="text-gray-500 font-medium">Currently showing {products.filter(p => p.inventory < 5).length} low stock SKUs. Technical diagnostics desk active.</span>
                </p>
              </div>
              <button onClick={() => setActiveTab('analytics')} className="text-[#FF6B00] font-bold hover:underline cursor-pointer flex items-center space-x-1 font-mono text-[10px] uppercase">
                <span>View Stats</span> <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            {/* Switch modular content */}
            {activeTab === 'dashboard' && (
              <AdminHomeDashboard 
                products={products} 
                orders={orders} 
                repairs={repairs} 
                expenses={expenses} 
                onNavigate={(tab) => setActiveTab(tab)} 
              />
            )}

            {activeTab === 'analytics' && (
              <AdminAnalytics 
                products={products} 
                orders={orders} 
                repairs={repairs} 
                expenses={expenses} 
              />
            )}

            {activeTab === 'products' && (
              <AdminProducts 
                products={products} 
                onAddProduct={onAddProduct} 
                onUpdateProduct={onUpdateProduct} 
                onDeleteProduct={onDeleteProduct} 
              />
            )}

            {activeTab === 'supplier-portal' && (
              <AdminSupplierPortal 
                products={products} 
                onAddProduct={onAddProduct} 
                onUpdateProduct={onUpdateProduct} 
              />
            )}

            {activeTab === 'expenses' && (
              <AdminExpenses 
                expenses={expenses} 
                onAddExpense={handleAddExpense} 
                onEditExpense={handleEditExpense} 
                onDeleteExpense={handleDeleteExpense} 
                settledRevenue={totalRevenue} 
              />
            )}

            {activeTab === 'repairs' && (
              <AdminRepairs 
                repairs={repairs} 
                onUpdateRepair={onUpdateRepair} 
              />
            )}

            {activeTab === 'cms' && (
              <AdminCMS 
                onSaveSettings={onSaveSettings} 
                settings={settings} 
              />
            )}

            {activeTab === 'integrations' && (
              <AdminIntegrations />
            )}

            {activeTab === 'marketing' && (
              <AdminMarketing />
            )}

            {activeTab === 'reports' && (
              <AdminReports 
                products={products} 
                orders={orders} 
                repairs={repairs} 
                expenses={expenses} 
              />
            )}

            {activeTab === 'staff' && (
              <AdminStaff />
            )}

            {activeTab === 'mobile-app' && (
              <AdminMobileApp 
                products={products} 
                orders={orders} 
                repairs={repairs} 
                expenses={expenses} 
              />
            )}

            {/* ORDER REGISTRY FALLBACK TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-900 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-800">
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-400">Order Dispatch registry</h4>
                    <p className="text-[10px] text-gray-500 mt-0.5">Control payment milestones and trigger delivery statuses instantly</p>
                  </div>
                </div>

                <div className="border border-gray-100 dark:border-gray-850 bg-white dark:bg-gray-950 rounded-3xl overflow-hidden shadow-xs text-xs">
                  <table className="w-full text-left font-sans">
                    <thead className="bg-gray-950 text-white text-[10px] font-display uppercase tracking-widest">
                      <tr>
                        <th className="px-4 py-3">Order ID</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Paid amount</th>
                        <th className="px-4 py-3">Payment Status</th>
                        <th className="px-4 py-3">Order Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center py-8 text-gray-400 italic">No customer orders recorded in system database.</td>
                        </tr>
                      ) : (
                        orders.map((o) => {
                          const paymentStatusClass = 
                            o.paymentStatus === 'Paid'
                              ? 'bg-green-50 text-green-700 border-green-100 dark:bg-green-950/20 dark:text-green-400 dark:border-green-900/30'
                              : o.paymentStatus === 'Failed'
                              ? 'bg-red-50 text-red-700 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30'
                              : 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30';

                          const orderStatusClass = 
                            o.orderStatus === 'Delivered'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
                              : o.orderStatus === 'Cancelled'
                              ? 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30'
                              : o.orderStatus === 'Shipped'
                              ? 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30'
                              : o.orderStatus === 'Out for Delivery'
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30'
                              : 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30';

                          return (
                            <tr key={o.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/50">
                              <td className="px-4 py-4 font-mono">
                                <span className="font-extrabold text-gray-950 dark:text-white">{o.id}</span>
                                <p className="text-[10px] text-gray-400">{o.createdAt}</p>
                              </td>

                              <td className="px-4 py-4">
                                <p className="font-bold text-gray-900 dark:text-white">{o.customerName}</p>
                                <p className="text-[10px] text-gray-400 font-mono">{o.phoneNumber}</p>
                              </td>

                              <td className="px-4 py-4 font-mono font-bold text-gray-950 dark:text-white">
                                GHS {o.totalAmount.toLocaleString()}
                              </td>

                              <td className="px-4 py-4">
                                <motion.div
                                  key={`payment-${o.id}-${o.paymentStatus}`}
                                  initial={{ scale: 0.95, opacity: 0.8 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{ type: "spring", stiffness: 350, damping: 20 }}
                                  className="inline-block"
                                >
                                  <select
                                    value={o.paymentStatus}
                                    onChange={(e) => onUpdateOrder(o.id, o.orderStatus, e.target.value as any)}
                                    className={`px-2 py-1 rounded font-mono font-bold text-[10px] border outline-none cursor-pointer transition-all duration-300 ${paymentStatusClass}`}
                                  >
                                    <option value="Pending">Pending</option>
                                    <option value="Paid">Paid</option>
                                    <option value="Failed">Failed</option>
                                  </select>
                                </motion.div>
                              </td>

                              <td className="px-4 py-4">
                                <motion.div
                                  key={`order-${o.id}-${o.orderStatus}`}
                                  initial={{ scale: 0.95, opacity: 0.8 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{ type: "spring", stiffness: 350, damping: 20 }}
                                  className="inline-block"
                                >
                                  <select
                                    value={o.orderStatus}
                                    onChange={(e) => onUpdateOrder(o.id, e.target.value as any, o.paymentStatus)}
                                    className={`px-2 py-1.5 rounded-lg border font-mono font-bold text-[10px] outline-none cursor-pointer transition-all duration-300 ${orderStatusClass}`}
                                  >
                                    <option value="Processing">Processing</option>
                                    <option value="Shipped">Shipped</option>
                                    <option value="Out for Delivery">Out for Delivery</option>
                                    <option value="Delivered">Delivered</option>
                                    <option value="Cancelled">Cancelled</option>
                                  </select>
                                </motion.div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>

          {/* FLOAT AI BUSINESS ANALYST DESK (RIGHT DRAWER PANEL) */}
          {aiOpen && (
            <div className="w-80 border-l border-gray-100 dark:border-gray-900 bg-white dark:bg-gray-950 flex flex-col justify-between flex-shrink-0 relative">
              
              {/* Drawer header */}
              <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-900 flex items-center justify-between bg-gray-50/50 dark:bg-gray-900/50">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-pulse"></span>
                  <h4 className="font-display font-extrabold text-xs text-gray-950 dark:text-white flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#FF6B00]" />
                    <span>SwiftCom CEO Analyst AI</span>
                  </h4>
                </div>
                <button
                  onClick={() => setAiOpen(false)}
                  className="p-1 rounded-full hover:bg-gray-200 text-gray-400"
                  title="Minimize assistant"
                >
                  ✕
                </button>
              </div>

              {/* Chat Feed */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-[11px] font-sans">
                {aiChat.map((chat, idx) => (
                  <div 
                    key={idx} 
                    className={`p-3 rounded-2xl max-w-[85%] ${
                      chat.role === 'user' 
                        ? 'bg-gray-950 text-white rounded-tr-none ml-auto border border-gray-800' 
                        : 'bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-tl-none border border-gray-100 dark:border-gray-850 leading-relaxed'
                    }`}
                  >
                    {chat.text}
                  </div>
                ))}

                {aiLoading && (
                  <div className="flex items-center space-x-2 text-gray-400 font-semibold text-[10px] italic">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#FF6B00]" />
                    <span>Compiling margin analytics...</span>
                  </div>
                )}
              </div>

              {/* Quick Prompt recommendations */}
              <div className="px-4 py-2 bg-gray-50/40 dark:bg-gray-900/30 border-t border-gray-100 dark:border-gray-900 space-y-1 text-left">
                <span className="text-[9px] font-bold font-mono text-gray-400 uppercase tracking-widest block mb-1">Analytical Prompts</span>
                {suggestedPrompts.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendAiMessage(p.prompt)}
                    className="w-full text-left bg-white dark:bg-gray-950 border border-gray-150 dark:border-gray-850 hover:border-[#FF6B00] px-2.5 py-1.5 rounded-lg text-[9px] font-semibold text-gray-600 dark:text-gray-300 transition-colors truncate block cursor-pointer"
                  >
                    ⚡ {p.label}
                  </button>
                ))}
              </div>

              {/* Input row */}
              <div className="p-3 border-t border-gray-150 dark:border-gray-900 flex items-center space-x-2 bg-white dark:bg-gray-950 z-10">
                <input
                  type="text"
                  placeholder="Ask for cost audit, stock warns..."
                  value={aiMessage}
                  onChange={(e) => setAiMessage(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSendAiMessage(aiMessage); }}
                  className="flex-1 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 text-[10px] focus:outline-none"
                />
                <button
                  onClick={() => handleSendAiMessage(aiMessage)}
                  className="p-2 rounded-xl bg-gray-950 hover:bg-gray-900 dark:bg-gray-800 dark:hover:bg-gray-700 text-white cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-[#FF6B00]" />
                </button>
              </div>

            </div>
          )}

          {/* Mini closed AI toggle button */}
          {!aiOpen && (
            <button
              onClick={() => setAiOpen(true)}
              className="absolute bottom-5 right-5 z-40 bg-gray-950 text-white rounded-full p-4 border border-gray-800 flex items-center justify-center shadow-2xl hover:scale-105 transition-transform cursor-pointer"
              title="Expand Executive Assistant"
            >
              <Sparkles className="w-5 h-5 text-[#FF6B00]" />
            </button>
          )}

        </div>

      </div>
    </div>
  );
}
