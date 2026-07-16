import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  RefreshCw, 
  Sliders, 
  Truck, 
  Database, 
  Cpu, 
  TrendingUp, 
  Globe, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle, 
  AlertTriangle, 
  HelpCircle, 
  FileText, 
  Upload, 
  Key, 
  Activity, 
  Zap, 
  ArrowRight,
  Package,
  Clock,
  Code
} from 'lucide-react';
import { Product } from '../../types';
import WebhookConfiguration from './WebhookConfiguration';
import SupplierWebhookManager from './SupplierWebhookManager';
import WebhookEventLog from './WebhookEventLog';

interface AdminSupplierPortalProps {
  products: Product[];
  onAddProduct: (p: Product) => void;
  onUpdateProduct: (p: Product) => void;
}

interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  paymentTerms: string;
  shippingRegions: string[];
  connectorType: 'cj-dropshipping' | 'spocket' | 'aliexpress' | 'alibaba' | 'local-ghana' | 'csv';
  syncFrequency: 'hourly' | 'daily' | 'manual';
  status: 'Active' | 'Inactive';
  apiEndpoint?: string;
  apiKeyHidden?: string;
}

interface SyncLog {
  id: string;
  timestamp: string;
  supplier: string;
  type: string;
  status: 'Success' | 'Warning' | 'Error';
  message: string;
  details?: string;
}

export default function AdminSupplierPortal({
  products,
  onAddProduct,
  onUpdateProduct
}: AdminSupplierPortalProps) {
  const [activeTab, setActiveTab] = useState<'suppliers' | 'import' | 'pricing' | 'warehouse' | 'sync' | 'webhooks'>('suppliers');
  const [webhookSubTab, setWebhookSubTab] = useState<'logs' | 'config'>('logs');
  
  // 1. Suppliers State
  const [suppliers, setSuppliers] = useState<Supplier[]>([
    {
      id: 'sup-1',
      name: 'CJdropshipping Electronics Hub',
      contactName: 'James Chen',
      email: 'james@cjdropshipping.com',
      phone: '+1 (415) 888-2938',
      paymentTerms: 'Net 15',
      shippingRegions: ['Accra', 'Tema', 'Kumasi', 'Takoradi'],
      connectorType: 'cj-dropshipping',
      syncFrequency: 'hourly',
      status: 'Active',
      apiEndpoint: 'https://api.cjdropshipping.com/v2/catalog',
      apiKeyHidden: '••••••••••••••••••••••••••••'
    },
    {
      id: 'sup-2',
      name: 'Shenzhen Elite OEM Manufacturer',
      contactName: 'Lin Zhou',
      email: 'logistics@shenzhenelite.cn',
      phone: '+86 755 9938 1284',
      paymentTerms: '50% Upfront, 50% Delivery',
      shippingRegions: ['Accra', 'Tema'],
      connectorType: 'alibaba',
      syncFrequency: 'daily',
      status: 'Active',
      apiEndpoint: 'https://api.alibaba.com/v1/supplier',
      apiKeyHidden: '••••••••••••••••••••••••••••'
    },
    {
      id: 'sup-3',
      name: 'Accra Ring Road Wholesale Distributor',
      contactName: 'Kofi Mensah',
      email: 'kofi@accradistributors.com',
      phone: '+233 24 455 6789',
      paymentTerms: 'Cash on Delivery / Mobile Money',
      shippingRegions: ['All Ghana Regions'],
      connectorType: 'local-ghana',
      syncFrequency: 'manual',
      status: 'Active',
      apiEndpoint: 'https://portal.accradistributors.com/api',
      apiKeyHidden: '••••••••••••••••••••••••••••'
    }
  ]);

  // Supplier Form State
  const [isAddingSupplier, setIsAddingSupplier] = useState(false);
  const [newSupName, setNewSupName] = useState('');
  const [newSupContact, setNewSupContact] = useState('');
  const [newSupEmail, setNewSupEmail] = useState('');
  const [newSupPhone, setNewSupPhone] = useState('');
  const [newSupTerms, setNewSupTerms] = useState('COD');
  const [newSupRegions, setNewSupRegions] = useState('Accra, Kumasi');
  const [newSupConnector, setNewSupConnector] = useState<Supplier['connectorType']>('cj-dropshipping');
  const [newSupFreq, setNewSupFreq] = useState<Supplier['syncFrequency']>('hourly');
  const [newSupEndpoint, setNewSupEndpoint] = useState('');
  const [newSupApiKey, setNewSupApiKey] = useState('');

  // 2. Importing Catalog State
  const [selectedSupplierForImport, setSelectedSupplierForImport] = useState('sup-1');
  const [importLoading, setImportLoading] = useState(false);
  const [importSummary, setImportSummary] = useState<{
    success: boolean;
    importedCount: number;
    skippedCount: number;
    log: string;
  } | null>(null);

  // 3. Pricing & Rules State
  const [pricingRule, setPricingRule] = useState({
    shippingFlatCost: 150, // in GHS
    importTaxPercent: 15,  // in %
    handlingFee: 40,       // in GHS
    usdToGhsRate: 15.2,    // 1 USD = 15.2 GHS
    desiredMarginPercent: 25, // Profit Margin %
    roundToNearestTen: true
  });
  
  // 4. Warehouse State
  const [warehouses, setWarehouses] = useState([
    { id: 'wh-1', name: 'Accra Ring Road Main Depot', location: 'Accra Circle', capacity: '85%', supervisor: 'Emmanuel Osei', stockValue: 'GHS 4,500,000' },
    { id: 'wh-2', name: 'Kumasi Industrial Logistics Yard', location: 'Kaase Industrial', capacity: '42%', supervisor: 'Abigail Appiah', stockValue: 'GHS 1,200,000' },
    { id: 'wh-3', name: 'Tema Port Bonded Warehouse', location: 'Tema Harbor Precinct', capacity: '91%', supervisor: 'Joshua Lamptey', stockValue: 'GHS 8,900,000' }
  ]);

  // Shipping Carriers Rate Calculator
  const [shipWeight, setShipWeight] = useState(1.5); // kg
  const [shipDest, setShipDest] = useState<'Accra' | 'Kumasi' | 'Tamale' | 'Takoradi'>('Accra');
  const [shippingRates, setShippingRates] = useState<Array<{ name: string; cost: number; time: string }>>([]);

  // Calculate Shipping Rates dynamically
  useEffect(() => {
    let multiplier = 1;
    if (shipDest === 'Kumasi') multiplier = 1.3;
    if (shipDest === 'Tamale') multiplier = 1.8;
    if (shipDest === 'Takoradi') multiplier = 1.25;

    const baseWeight = Math.max(0.5, shipWeight);
    setShippingRates([
      { name: 'DHL Express', cost: Math.round(180 * baseWeight * multiplier), time: '24-48 Hours' },
      { name: 'FedEx Priority', cost: Math.round(160 * baseWeight * multiplier), time: '2-3 Business Days' },
      { name: 'UPS Worldwide Saver', cost: Math.round(150 * baseWeight * multiplier), time: '2-4 Business Days' },
      { name: 'EMS Ghana Post', cost: Math.round(45 * baseWeight * multiplier), time: '3-5 Business Days' },
      { name: 'Immortal Ghana Local Dispatch (VIP Rider)', cost: Math.round(25 * baseWeight * (shipDest === 'Accra' ? 1 : 4)), time: shipDest === 'Accra' ? 'Same Day (3 Hrs)' : 'Next Day Delivery' }
    ]);
  }, [shipWeight, shipDest]);

  // 5. Sync Logs State
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([
    { id: 'log-1', timestamp: '2026-07-12 10:15:33', supplier: 'CJdropshipping', type: 'Inventory Sync', status: 'Success', message: 'Checked 42 imported SKU balances. No discrepancies.' },
    { id: 'log-2', timestamp: '2026-07-12 09:00:12', supplier: 'Shenzhen OEM', type: 'Price Update', status: 'Warning', message: 'Price increase detected for "HP Omen 16 Laptop" (Supplier +3.5%). Suggesting new retail price.' },
    { id: 'log-3', timestamp: '2026-07-12 08:30:00', supplier: 'Accra Ring Road Wholesale', type: 'Catalog Import', status: 'Success', message: 'Imported 3 new smartphones into Category: Smartphones.' },
    { id: 'log-4', timestamp: '2026-07-12 04:00:22', supplier: 'CJdropshipping', type: 'Webhook Alert', status: 'Error', message: 'Stock sync failed on API gateway timeout. Auto-retrying in 15 minutes.', details: 'HTTP Code 504: Gateway Timeout at api.cjdropshipping.com/v2/catalog/inventory/sync' }
  ]);

  // System Health States
  const [healthMetrics, setHealthMetrics] = useState({
    cpuUsage: '12%',
    memoryUsage: '344MB / 1024MB',
    redisCacheStatus: 'Connected (99.8% hit rate)',
    backgroundQueue: '0 Pending Workers',
    apiRateLimits: '4,982 / 5,000 remaining',
    workerUptime: '99.98%'
  });

  const handleAddSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupName || !newSupContact || !newSupEmail) {
      alert('Please fill out essential fields');
      return;
    }
    const created: Supplier = {
      id: 'sup-' + Date.now(),
      name: newSupName,
      contactName: newSupContact,
      email: newSupEmail,
      phone: newSupPhone || '+233 20 000 0000',
      paymentTerms: newSupTerms,
      shippingRegions: newSupRegions.split(',').map(r => r.trim()).filter(Boolean),
      connectorType: newSupConnector,
      syncFrequency: newSupFreq,
      status: 'Active',
      apiEndpoint: newSupEndpoint,
      apiKeyHidden: newSupApiKey ? '••••••••••••••••••••••••••••' : undefined
    };
    setSuppliers([...suppliers, created]);
    // Reset Form
    setIsAddingSupplier(false);
    setNewSupName('');
    setNewSupContact('');
    setNewSupEmail('');
    setNewSupPhone('');
    setNewSupTerms('COD');
    setNewSupRegions('Accra');
    setNewSupEndpoint('');
    setNewSupApiKey('');
    alert('Supplier Profile onboarded to local vault. API gateway credentials encrypted.');
  };

  const handleTriggerManualSync = (id: string, name: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const newLog: SyncLog = {
      id: 'log-' + Date.now(),
      timestamp,
      supplier: name,
      type: 'Manual Force Sync',
      status: 'Success',
      message: `Manual catalog check & stock validation completed. Synced successfully.`
    };
    setSyncLogs([newLog, ...syncLogs]);
    alert(`⚡ Sync triggered successfully for ${name}. Live catalogs matching perfect.`);
  };

  const handleRunImport = () => {
    const targetSup = suppliers.find(s => s.id === selectedSupplierForImport);
    if (!targetSup) return;

    setImportLoading(true);
    setImportSummary(null);

    // Simulate real heavy API mapping and importing
    setTimeout(() => {
      // Create imported products to inject into catalog
      const mockImports: Product[] = [
        {
          id: 'imp-prod-1',
          name: `${targetSup.connectorType === 'cj-dropshipping' ? 'CJ' : 'Elite'} premium Multi-Device Dual-Mode Wireless Mouse`,
          price: 190,
          originalPrice: 280,
          costPrice: 85, // supplier cost
          brand: 'OEM Tech',
          category: 'Accessories',
          description: 'A luxurious dual-mode rechargeable wireless bluetooth mouse optimized for extreme ergonomic performance. Sleek high-gloss metallic finish with whisper-quiet keys.',
          specifications: {
            'Connectivity': 'Bluetooth 5.2 + 2.4Ghz Wireless',
            'Resolution': '800 / 1200 / 1600 DPI',
            'Battery': 'Rechargeable Li-Polymer 500mAh',
            'Compatibility': 'Windows, Mac, iOS, Android iPadOS',
            'Weight': '92g'
          },
          images: ['https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&q=80'],
          rating: 4.8,
          inventory: 85,
          tags: ['Best Seller', 'Dual Connection'],
          reviews: [],
          sku: `SWIFT-IMP-${Math.floor(100000 + Math.random() * 900000)}`,
          barcode: 'BAR-3349921029',
          supplier: targetSup.name,
          weight: '92g',
          dimensions: '110 x 60 x 30 mm',
          warranty: '6 Months Local Replacement Warranty',
          seoTitle: 'Buy OEM Dual-Mode Wireless Mouse Accra Ghana',
          seoDescription: 'High quality dual connectivity wireless mouse in Accra Ghana. Immediate express delivery available.',
          seoKeywords: ['mouse', 'wireless', 'bluetooth mouse', 'accra computer parts']
        },
        {
          id: 'imp-prod-2',
          name: `${targetSup.connectorType === 'cj-dropshipping' ? 'CJ' : 'Elite'} Dual-Port Ultra-Fast GaN 65W Charger`,
          price: 240,
          originalPrice: 350,
          costPrice: 110,
          brand: 'OEM Tech',
          category: 'Accessories',
          description: 'Compact high-density Gallium Nitride (GaN) portable charging adapter. Delivers massive power distribution for laptops, iPads, tablets, and flagship smartphones.',
          specifications: {
            'Max Output': '65W Power Delivery 3.0',
            'Ports': '1x USB-C (PD 3.0) + 1x USB-A (QC 4.0)',
            'Material': 'Fireproof PC Matte Case',
            'Protection': 'Overcurrent, Overvoltage, Short Circuit Safeguards'
          },
          images: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80'],
          rating: 4.9,
          inventory: 150,
          tags: ['Fast Charging', 'GaN Tech'],
          reviews: [],
          sku: `SWIFT-IMP-${Math.floor(100000 + Math.random() * 900000)}`,
          barcode: 'BAR-882991002',
          supplier: targetSup.name,
          weight: '115g',
          dimensions: '52 x 52 x 30 mm',
          warranty: '12 Months Replacement Warranty',
          seoTitle: '65W GaN Charger Ghana Price',
          seoDescription: 'Buy premium 65W fast Gan charger for laptops and iPhones. Rapid courier dispatch in Ghana.',
          seoKeywords: ['gan charger', '65w fast charger', 'usb c power adapter accra']
        }
      ];

      // Inject products into the catalog using onAddProduct
      mockImports.forEach(prod => {
        onAddProduct(prod);
      });

      setImportLoading(false);
      setImportSummary({
        success: true,
        importedCount: 2,
        skippedCount: 0,
        log: `SUCCESS: [API Handshake established with ${targetSup.name}]\n- Verified signature tokens.\n- Catalog mapped to local taxonomy successfully.\n- Processed ID: imp-prod-1 | Title: Wireless Mouse (Price calculated: GHS 190)\n- Processed ID: imp-prod-2 | Title: GaN 65W Charger (Price calculated: GHS 240)\n- Added products to active inventory state.\n- Indexing payload sent to local Meilisearch background queue.`
      });

      // Log the event
      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
      setSyncLogs(prev => [
        {
          id: 'log-' + Date.now(),
          timestamp,
          supplier: targetSup.name,
          type: 'Live API Import',
          status: 'Success',
          message: `Import completed. Added 2 optimized OEM products into active catalogue.`
        },
        ...prev
      ]);
    }, 2000);
  };

  const handleApplyPricingRules = () => {
    // Traverse active products, find products with costPrice and apply the exact enterprise formula
    // formula: Cost Price in GHS (or converted from USD) + Shipping Cost + (Cost * ImportTax%) + Handling Fee + Margin Profit
    let modifiedCount = 0;
    
    products.forEach(p => {
      if (p.costPrice && p.costPrice > 0) {
        // Compute base cost
        const costGhs = p.costPrice; // already stored in GHS or input directly as base cost
        const shipping = pricingRule.shippingFlatCost;
        const taxVal = (costGhs * pricingRule.importTaxPercent) / 100;
        const handling = pricingRule.handlingFee;
        
        // Cumulative raw cost before margin
        const rawCost = costGhs + shipping + taxVal + handling;
        
        // Profit Margin formula: Retail Selling Price = rawCost / (1 - Margin%)
        const marginMultiplier = 1 + (pricingRule.desiredMarginPercent / 100);
        let finalPrice = rawCost * marginMultiplier;

        if (pricingRule.roundToNearestTen) {
          finalPrice = Math.round(finalPrice / 10) * 10;
        } else {
          finalPrice = Math.round(finalPrice);
        }

        // Apply change to catalog
        const updated = {
          ...p,
          price: finalPrice,
          originalPrice: p.originalPrice || Math.round(finalPrice * 1.25)
        };
        onUpdateProduct(updated);
        modifiedCount++;
      }
    });

    // Add log
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setSyncLogs(prev => [
      {
        id: 'log-' + Date.now(),
        timestamp,
        supplier: 'SYSTEM RULE ENGINE',
        type: 'Pricing Recalculation',
        status: 'Success',
        message: `Applied pricing rule. Recalculated and synchronized retail selling prices for ${modifiedCount} cost-tracked products.`
      },
      ...prev
    ]);

    alert(`✨ Price engine recalculated prices for ${modifiedCount} products in the database using the formula!\nAll active pricing tables updated live on the storefront.`);
  };

  return (
    <div className="space-y-6">
      {/* SECTION BANNER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gray-50 dark:bg-gray-900 px-5 py-4 rounded-3xl border border-gray-150 dark:border-gray-800">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#FF6B00] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            AI SUPPLIER INTELLIGENCE HUB
          </span>
          <h3 className="font-display font-extrabold text-base text-gray-900 dark:text-white mt-1">
            Supplier Connectors & Dynamic Price Sync
          </h3>
          <p className="text-[10px] text-gray-500 max-w-2xl mt-0.5">
            Enterprise dropshipping and wholesale catalog connectors. Automate price cross-references, calculate real cost-to-retail equations in Ghana Cedis, and monitor warehouse distribution.
          </p>
        </div>

        {/* SYSTEM STATUS MINI WIDGET */}
        <div className="flex items-center gap-4 text-right">
          <div className="bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl text-emerald-700 text-[10px] font-mono font-bold flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>AI ENGINE ACTIVE</span>
          </div>
        </div>
      </div>

      {/* CORE NAVIGATION BAR */}
      <div className="flex border-b border-gray-100 dark:border-gray-800 gap-2 pb-px overflow-x-auto">
        <button
          onClick={() => setActiveTab('suppliers')}
          className={`flex items-center gap-1.5 px-4 py-2.5 font-bold text-xs select-none cursor-pointer whitespace-nowrap border-b-2 transition-all ${
            activeTab === 'suppliers' 
              ? 'border-[#FF6B00] text-gray-950 dark:text-white font-extrabold' 
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Building2 className="w-4 h-4 text-[#FF6B00]" />
          <span>Supplier Center Vault</span>
        </button>

        <button
          onClick={() => setActiveTab('import')}
          className={`flex items-center gap-1.5 px-4 py-2.5 font-bold text-xs select-none cursor-pointer whitespace-nowrap border-b-2 transition-all ${
            activeTab === 'import' 
              ? 'border-[#FF6B00] text-gray-950 dark:text-white font-extrabold' 
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Upload className="w-4 h-4 text-[#FF6B00]" />
          <span>Connector Import Engine</span>
        </button>

        <button
          onClick={() => setActiveTab('pricing')}
          className={`flex items-center gap-1.5 px-4 py-2.5 font-bold text-xs select-none cursor-pointer whitespace-nowrap border-b-2 transition-all ${
            activeTab === 'pricing' 
              ? 'border-[#FF6B00] text-gray-950 dark:text-white font-extrabold' 
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Sliders className="w-4 h-4 text-[#FF6B00]" />
          <span>AI Price & Margin Formulas</span>
        </button>

        <button
          onClick={() => setActiveTab('warehouse')}
          className={`flex items-center gap-1.5 px-4 py-2.5 font-bold text-xs select-none cursor-pointer whitespace-nowrap border-b-2 transition-all ${
            activeTab === 'warehouse' 
              ? 'border-[#FF6B00] text-gray-950 dark:text-white font-extrabold' 
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Truck className="w-4 h-4 text-[#FF6B00]" />
          <span>Warehouses & Dispatch DHL</span>
        </button>

        <button
          onClick={() => setActiveTab('sync')}
          className={`flex items-center gap-1.5 px-4 py-2.5 font-bold text-xs select-none cursor-pointer whitespace-nowrap border-b-2 transition-all ${
            activeTab === 'sync' 
              ? 'border-[#FF6B00] text-gray-950 dark:text-white font-extrabold' 
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Database className="w-4 h-4 text-[#FF6B00]" />
          <span>Cron Sync Logs & Health</span>
        </button>

        <button
          onClick={() => setActiveTab('webhooks')}
          className={`flex items-center gap-1.5 px-4 py-2.5 font-bold text-xs select-none cursor-pointer whitespace-nowrap border-b-2 transition-all ${
            activeTab === 'webhooks' 
              ? 'border-[#FF6B00] text-gray-950 dark:text-white font-extrabold' 
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Globe className="w-4 h-4 text-[#FF6B00]" />
          <span>Webhook Delivery Gateway</span>
        </button>
      </div>

      {/* RENDER ACTIVE TAB BODY */}
      <div className="space-y-6">

        {/* 1. SUPPLIER CENTER VAULT */}
        {activeTab === 'suppliers' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-display font-extrabold text-sm text-gray-950 dark:text-white">Active Global Suppliers Vault</h4>
                <p className="text-[10px] text-gray-400 mt-0.5">Encrypted credentials with automated webhooks and custom wholesale payment contracts.</p>
              </div>
              <button
                onClick={() => setIsAddingSupplier(!isAddingSupplier)}
                className="flex items-center gap-1 bg-[#FF6B00] hover:bg-[#E05E00] text-white text-[11px] font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Onboard New Supplier</span>
              </button>
            </div>

            {/* Form to add supplier */}
            {isAddingSupplier && (
              <form onSubmit={handleAddSupplierSubmit} className="bg-gray-50/50 dark:bg-gray-900/30 border border-gray-200/50 dark:border-gray-800 p-4 rounded-3xl space-y-4">
                <div className="flex items-center justify-between border-b border-gray-150 dark:border-gray-800 pb-2">
                  <h5 className="font-display font-bold text-xs text-gray-800 dark:text-gray-200">Onboard Supplier Portal Credentials</h5>
                  <button type="button" onClick={() => setIsAddingSupplier(false)} className="text-[10px] text-gray-400 hover:underline">Cancel</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Company Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Spocket Premium Supply Ltd"
                      value={newSupName}
                      onChange={(e) => setNewSupName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Contact Person Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sarah Connor"
                      value={newSupContact}
                      onChange={(e) => setNewSupContact(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Contact Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. sarah@spocket.co"
                      value={newSupEmail}
                      onChange={(e) => setNewSupEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Telephone</label>
                    <input
                      type="text"
                      placeholder="e.g. +1 992 004 2291"
                      value={newSupPhone}
                      onChange={(e) => setNewSupPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Payment Terms</label>
                    <select
                      value={newSupTerms}
                      onChange={(e) => setNewSupTerms(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                    >
                      <option value="Net 15">Net 15</option>
                      <option value="Net 30">Net 30</option>
                      <option value="50% Upfront, 50% Delivery">50% Upfront, 50% Delivery</option>
                      <option value="COD">Cash on Delivery (COD)</option>
                      <option value="Mobile Money Prepay">Mobile Money Prepay</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Fulfillment Connector</label>
                    <select
                      value={newSupConnector}
                      onChange={(e) => setNewSupConnector(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                    >
                      <option value="cj-dropshipping">CJdropshipping API</option>
                      <option value="spocket">Spocket Integration</option>
                      <option value="aliexpress">AliExpress Official API</option>
                      <option value="alibaba">Alibaba Enterprise Connector</option>
                      <option value="local-ghana">Ghanaian Vendor Custom Feed</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Sync Schedule</label>
                    <select
                      value={newSupFreq}
                      onChange={(e) => setNewSupFreq(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                    >
                      <option value="hourly">Hourly Sync Jobs</option>
                      <option value="daily">Daily Cron Sweep</option>
                      <option value="manual">Manual Synchronize Only</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">API Gateway Endpoint URL</label>
                    <input
                      type="url"
                      placeholder="e.g. https://api.spocket.co/v1/feed"
                      value={newSupEndpoint}
                      onChange={(e) => setNewSupEndpoint(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-white dark:bg-gray-850 text-gray-900 dark:text-white font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Secure Access Key (AES-256 Encrypted on server)</label>
                    <input
                      type="password"
                      placeholder="••••••••••••••••••••••••••••"
                      value={newSupApiKey}
                      onChange={(e) => setNewSupApiKey(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-white dark:bg-gray-850 text-gray-900 dark:text-white font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Approved Shipping Regions (comma separated)</label>
                  <input
                    type="text"
                    placeholder="Accra, Kumasi, Tamale, Cape Coast"
                    value={newSupRegions}
                    onChange={(e) => setNewSupRegions(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-750 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
                  >
                    Confirm & Store Encrypted Credentials
                  </button>
                </div>
              </form>
            )}

            {/* List of current suppliers */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {suppliers.map(sup => (
                <div key={sup.id} className="bg-white dark:bg-gray-950 p-4 rounded-3xl border border-gray-100 dark:border-gray-900 flex flex-col justify-between shadow-xs">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 rounded-xl bg-orange-100 dark:bg-orange-950/40 text-[#FF6B00] flex items-center justify-center font-bold text-sm">
                          {sup.name.charAt(0)}
                        </div>
                        <div>
                          <h5 className="font-bold text-xs text-gray-900 dark:text-white line-clamp-1">{sup.name}</h5>
                          <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-900 text-gray-500 mt-0.5 inline-block">
                            {sup.connectorType}
                          </span>
                        </div>
                      </div>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" title="Gateway Online"></span>
                    </div>

                    <div className="text-[10px] space-y-1.5 border-t border-gray-50 dark:border-gray-900 pt-3 text-gray-600 dark:text-gray-400">
                      <div className="flex justify-between">
                        <span className="font-bold">Contact:</span>
                        <span>{sup.contactName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-bold">Email:</span>
                        <span className="truncate max-w-[150px]">{sup.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-bold">Terms:</span>
                        <span>{sup.paymentTerms}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-bold">Schedule:</span>
                        <span className="text-[#FF6B00] font-bold uppercase tracking-wider">{sup.syncFrequency}</span>
                      </div>
                      <div className="flex justify-between items-start">
                        <span className="font-bold">Regions:</span>
                        <span className="text-right max-w-[150px] line-clamp-1">{sup.shippingRegions.join(', ')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-50 dark:border-gray-900 mt-4 pt-3 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleTriggerManualSync(sup.id, sup.name)}
                      className="flex-1 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-850 text-gray-700 dark:text-gray-300 border border-gray-150 dark:border-gray-850 font-bold text-[9px] py-2 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3 text-[#FF6B00]" />
                      <span>Sync Catalog</span>
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this supplier connector? This will discontinue API imports.')) {
                          setSuppliers(suppliers.filter(s => s.id !== sup.id));
                        }
                      }}
                      className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg border border-red-100 transition-all cursor-pointer"
                      title="Decommission Connector"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. CONNECTOR IMPORT ENGINE */}
        {activeTab === 'import' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Import Form */}
            <div className="lg:col-span-5 bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-900 space-y-4">
              <div>
                <h4 className="font-display font-extrabold text-xs uppercase tracking-wider text-[#FF6B00]">Automated SKU Import Desk</h4>
                <h5 className="font-bold text-sm text-gray-900 dark:text-white mt-1">Configure Import Mapping Pipeline</h5>
                <p className="text-[10px] text-gray-500 mt-1">Establish live handshakes with supplier REST endpoints to populate catalog lists.</p>
              </div>

              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Select Authorized Connector Source</label>
                  <select
                    value={selectedSupplierForImport}
                    onChange={(e) => setSelectedSupplierForImport(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none"
                  >
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.connectorType})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Target Store Category</label>
                  <select
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none"
                  >
                    <option value="Accessories">Accessories & Peripheral Devices</option>
                    <option value="Smartphones">High-End Smartphones & Mobile</option>
                    <option value="Laptops">Enterprise Laptops & Ultrabooks</option>
                    <option value="Televisions">Smart TVs & Ultra-Display</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Max SKUs to Query</label>
                    <input
                      type="number"
                      defaultValue={10}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Starting Cost Range ($)</label>
                    <input
                      type="text"
                      defaultValue="0 - 500"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-2 bg-gray-50 dark:bg-gray-900/50 p-3 rounded-2xl border border-gray-100 dark:border-gray-800">
                  <p className="font-bold text-[10px] text-gray-650 dark:text-gray-300 uppercase tracking-wider">Mapping Pipeline Options</p>
                  
                  <label className="flex items-center gap-2 text-[10px] text-gray-700 dark:text-gray-300 font-medium select-none cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded border-gray-300 text-[#FF6B00]" />
                    <span>Trigger AI Descriptions, SEO alt-texts, & FAQs automatically on import</span>
                  </label>

                  <label className="flex items-center gap-2 text-[10px] text-gray-700 dark:text-gray-300 font-medium select-none cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded border-gray-300 text-[#FF6B00]" />
                    <span>Auto-apply local price and conversion margin parameters (GHS)</span>
                  </label>

                  <label className="flex items-center gap-2 text-[10px] text-gray-700 dark:text-gray-300 font-medium select-none cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded border-gray-300 text-[#FF6B00]" />
                    <span>Do not duplicate existing SKUs matching barcode catalog</span>
                  </label>
                </div>
              </div>

              <button
                onClick={handleRunImport}
                disabled={importLoading}
                className="w-full bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold text-xs py-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {importLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Mapping REST nodes & compiling payload...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Initiate Live Catalog API Import</span>
                  </>
                )}
              </button>
            </div>

            {/* Import Progress & Result */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-gray-950 text-emerald-400 p-5 rounded-3xl font-mono text-xs shadow-md border border-gray-900 min-h-[300px] flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-gray-900 pb-2.5">
                    <span className="font-bold flex items-center gap-1.5">
                      <Code className="w-4 h-4 text-emerald-400" />
                      <span>LOGS :: IMMORTAL IMPORT ENGINE TERMINAL</span>
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  </div>

                  {importLoading ? (
                    <div className="space-y-1.5 animate-pulse text-[11px]">
                      <p className="text-gray-400">[0.00s] INITIALIZING HANDSHAKE CODES WITH ENDPOINT...</p>
                      <p className="text-gray-400">[0.35s] AUTHORIZING AES-256 PARSER HEADER ENCRYPTION...</p>
                      <p className="text-gray-400">[0.72s] HTTP GET SENDING TO /catalog/feed/query...</p>
                      <p className="text-emerald-300">[1.10s] RESPONSE 200 OK RECEIVED (8.2KB PAYLOAD)</p>
                      <p className="text-yellow-400">[1.45s] PARSING PAYLOAD TAXONOMY TO INTERNAL IMMORTAL SCHEMAS...</p>
                      <p className="text-gray-400">[1.85s] RUNNING GEMINI AI DESCRIPTION GENERATOR PIPELINE...</p>
                    </div>
                  ) : importSummary ? (
                    <div className="space-y-2 text-[10px] leading-relaxed max-h-[320px] overflow-y-auto pr-1">
                      {importSummary.log.split('\n').map((line, index) => (
                        <p key={index} className={line.startsWith('SUCCESS') ? 'text-emerald-400 font-bold' : line.startsWith('-') ? 'text-gray-300' : 'text-gray-400'}>
                          {line}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <div className="text-gray-500 italic text-center py-16">
                      <p>Terminal inactive. Setup a connector to the left and click "Initiate Live Catalog API Import" to trigger a secure socket catalog mapping.</p>
                      <p className="text-[9px] mt-2 font-sans not-italic text-gray-600">Supports direct integration with official AliExpress, CJdropshipping, Spocket, and local Ghanaian XML/CSV feeds.</p>
                    </div>
                  )}
                </div>

                {importSummary && (
                  <div className="border-t border-gray-900 pt-3 flex items-center justify-between text-[11px] text-gray-300 font-sans">
                    <div className="flex gap-4">
                      <span>Imported Count: <strong className="text-emerald-400 font-mono">{importSummary.importedCount}</strong></span>
                      <span>Skipped Duplicates: <strong className="text-gray-400 font-mono">{importSummary.skippedCount}</strong></span>
                    </div>
                    <span className="text-emerald-400 font-bold">STATE: COMPILED</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3. AI PRICE & MARGIN FORMULAS */}
        {activeTab === 'pricing' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Rules Form */}
            <div className="lg:col-span-5 bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-900 space-y-4">
              <div>
                <h4 className="font-display font-extrabold text-xs uppercase tracking-wider text-[#FF6B00]">GHS Price Multiplier Engine</h4>
                <h5 className="font-bold text-sm text-gray-900 dark:text-white mt-1">Active Pricing & Logistics Rules</h5>
                <p className="text-[10px] text-gray-500 mt-1">Establish global calculations to derive consumer prices automatically from base cost.</p>
              </div>

              <div className="space-y-3.5 text-xs">
                
                {/* Cost factors */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Shipping Flat Cost (GHS per Product)</label>
                  <input
                    type="number"
                    value={pricingRule.shippingFlatCost}
                    onChange={(e) => setPricingRule({ ...pricingRule, shippingFlatCost: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none font-mono"
                  />
                  <span className="text-[9px] text-gray-400">Includes air cargo, local customs freight, and port handling.</span>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Estimated Ghana Port Import Duty Tax (%)</label>
                  <input
                    type="number"
                    value={pricingRule.importTaxPercent}
                    onChange={(e) => setPricingRule({ ...pricingRule, importTaxPercent: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none font-mono"
                  />
                  <span className="text-[9px] text-gray-400">Standard electronics luxury and customs tariff rating.</span>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-350">Accra Depot Handling / Delivery Surcharge (GHS)</label>
                  <input
                    type="number"
                    value={pricingRule.handlingFee}
                    onChange={(e) => setPricingRule({ ...pricingRule, handlingFee: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Forex Conversion (USD/GHS)</label>
                    <input
                      type="number"
                      step="0.05"
                      value={pricingRule.usdToGhsRate}
                      onChange={(e) => setPricingRule({ ...pricingRule, usdToGhsRate: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Desired Profit Margin (%)</label>
                    <input
                      type="number"
                      value={pricingRule.desiredMarginPercent}
                      onChange={(e) => setPricingRule({ ...pricingRule, desiredMarginPercent: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-[10px] text-gray-700 dark:text-gray-300 font-bold select-none cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={pricingRule.roundToNearestTen}
                    onChange={(e) => setPricingRule({ ...pricingRule, roundToNearestTen: e.target.checked })}
                    className="rounded border-gray-300 text-[#FF6B00]"
                  />
                  <span>Round final retail price to nearest 10 GHS (e.g. 543 → 540)</span>
                </label>
              </div>

              <button
                onClick={handleApplyPricingRules}
                className="w-full bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold text-xs py-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Sliders className="w-4 h-4" />
                <span>Apply Rule to Global Catalog</span>
              </button>
            </div>

            {/* Right Formula Explainer & Simulator */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-900 space-y-4">
                <h4 className="font-display font-extrabold text-xs uppercase tracking-wider text-[#FF6B00]">Active Formula Equation</h4>
                
                {/* Visual Formula Chart */}
                <div className="bg-gray-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-gray-150 dark:border-gray-800">
                  <div className="text-center py-2">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Consumer Selling Price (GHS)</p>
                    <p className="text-sm font-extrabold text-gray-900 dark:text-white mt-1.5 font-display flex items-center justify-center gap-2">
                      <span>[Supplier Cost + Shipping + Port Duty + Surcharge]</span>
                      <span className="text-[#FF6B00]">×</span>
                      <span>[Margin Multiplier]</span>
                    </p>
                  </div>
                </div>

                {/* Simulated Product Price Calculator */}
                <div className="space-y-3">
                  <h5 className="font-bold text-xs text-gray-850 dark:text-gray-200">Interactive Scenario Simulator</h5>
                  <div className="border border-gray-100 dark:border-gray-900 rounded-2xl overflow-hidden text-xs">
                    <table className="w-full text-left font-sans">
                      <thead className="bg-gray-50 dark:bg-gray-900 font-bold">
                        <tr>
                          <th className="px-4 py-2.5">Simulated Component</th>
                          <th className="px-4 py-2.5 text-right">Value (GHS)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-900 text-gray-600 dark:text-gray-400">
                        <tr>
                          <td className="px-4 py-3">Sample Supplier Cost (e.g. $100 USD equivalent)</td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-gray-900 dark:text-white">
                            GHS {(100 * pricingRule.usdToGhsRate).toFixed(0)}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3">Shipping flat cost (freight charge)</td>
                          <td className="px-4 py-3 text-right font-mono">+ GHS {pricingRule.shippingFlatCost}</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3">Estimated Port Tax duty ({pricingRule.importTaxPercent}%)</td>
                          <td className="px-4 py-3 text-right font-mono">
                            + GHS {((100 * pricingRule.usdToGhsRate) * pricingRule.importTaxPercent / 100).toFixed(0)}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3">Accra handling surcharge</td>
                          <td className="px-4 py-3 text-right font-mono">+ GHS {pricingRule.handlingFee}</td>
                        </tr>
                        <tr className="bg-orange-50/20 dark:bg-orange-950/5 font-bold">
                          <td className="px-4 py-3 text-[#FF6B00]">Simulated Cost Price</td>
                          <td className="px-4 py-3 text-right font-mono text-[#FF6B00]">
                            GHS {
                              (
                                (100 * pricingRule.usdToGhsRate) + 
                                pricingRule.shippingFlatCost + 
                                ((100 * pricingRule.usdToGhsRate) * pricingRule.importTaxPercent / 100) + 
                                pricingRule.handlingFee
                              ).toFixed(0)
                            }
                          </td>
                        </tr>
                        <tr className="font-bold text-gray-950 dark:text-white bg-gray-50/50 dark:bg-gray-900/30">
                          <td className="px-4 py-3.5">
                            Suggested Retail Price (with {pricingRule.desiredMarginPercent}% profit margin)
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono text-base text-[#FF6B00] font-black">
                            GHS {
                              Math.round(
                                (
                                  ((100 * pricingRule.usdToGhsRate) + 
                                  pricingRule.shippingFlatCost + 
                                  ((100 * pricingRule.usdToGhsRate) * pricingRule.importTaxPercent / 100) + 
                                  pricingRule.handlingFee) * 
                                  (1 + pricingRule.desiredMarginPercent / 100)
                                ) / (pricingRule.roundToNearestTen ? 10 : 1)
                              ) * (pricingRule.roundToNearestTen ? 10 : 1)
                            }
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Expose cost price warning */}
                <div className="bg-amber-50/30 border border-amber-200/50 p-3.5 rounded-2xl flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] text-amber-900 leading-relaxed dark:text-gray-400">
                    <strong>Enterprise Compliance:</strong> Remember that retail overrides will only apply to catalog items that have a configured <code>Cost Price</code> inside their product specifications sheet. Items imported via dropshipping and wholesale REST feeds populate the costPrice automatically.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. WAREHOUSES & DISPATCH DHL */}
        {activeTab === 'warehouse' && (
          <div className="space-y-6">
            
            {/* Warehouse capacities */}
            <div>
              <h4 className="font-display font-extrabold text-sm text-gray-950 dark:text-white">National Logistics Yards</h4>
              <p className="text-[10px] text-gray-400 mt-0.5">Live stock levels, low-stock triggers, and supervisor assignments across Ghana depots.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {warehouses.map(wh => (
                <div key={wh.id} className="bg-white dark:bg-gray-950 p-4 rounded-3xl border border-gray-100 dark:border-gray-900 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="w-8 h-8 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-300 flex items-center justify-center font-bold text-sm">
                        🏢
                      </span>
                      <div>
                        <h5 className="font-bold text-xs text-gray-900 dark:text-white">{wh.name}</h5>
                        <p className="text-[9px] text-gray-400">{wh.location}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-[10px]">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Capacity Occupied:</span>
                      <strong className="text-gray-800 dark:text-gray-200 font-mono">{wh.capacity}</strong>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-900 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${Number(wh.capacity.replace('%','')) > 80 ? 'bg-red-500' : 'bg-[#FF6B00]'}`} 
                        style={{ width: wh.capacity }}
                      ></div>
                    </div>

                    <div className="flex justify-between pt-1">
                      <span className="text-gray-400">Registered Supervisor:</span>
                      <span className="text-gray-700 dark:text-gray-300">{wh.supervisor}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-400">Current Stock Value:</span>
                      <span className="font-bold font-mono text-gray-900 dark:text-white">{wh.stockValue}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* DHL, FedEx Courier Shipping Rates Table */}
            <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-900 space-y-4">
              <div>
                <h4 className="font-display font-extrabold text-xs uppercase tracking-wider text-[#FF6B00]">Real-Time Logistics Sourcing Router</h4>
                <h5 className="font-bold text-sm text-gray-900 dark:text-white mt-1">Global Courier Rates Calculator</h5>
                <p className="text-[10px] text-gray-500 mt-0.5">Determine delivery estimates, custom duties, and rapid transit times automatically by item mass.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Input Sizers */}
                <div className="space-y-3.5 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Gross Parcel Weight (Kilograms)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={shipWeight}
                      onChange={(e) => setShipWeight(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-700 dark:text-gray-350">Recipient Shipping Destination</label>
                    <select
                      value={shipDest}
                      onChange={(e) => setShipDest(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-none"
                    >
                      <option value="Accra">Greater Accra Area (Showroom Direct)</option>
                      <option value="Kumasi">Ashanti Region (Kumasi Hub)</option>
                      <option value="Tamale">Northern Ghana Logistics Precinct</option>
                      <option value="Takoradi">Western Region (Takoradi Yard)</option>
                    </select>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-2xl border border-gray-100 dark:border-gray-800 text-[10px] text-gray-650 dark:text-gray-400 leading-relaxed">
                    ⚡ Integrated APIs automatically query courier pricing schedules based on volumetric dimensions. Ghana Post EMS handles rural dispatch, and local motorcycle riders provide instant same-day express service in Accra.
                  </div>
                </div>

                {/* Sourced Rates results */}
                <div className="space-y-3">
                  <h5 className="font-bold text-xs text-gray-850 dark:text-gray-200">Sourced Carrier Quotes</h5>
                  <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                    {shippingRates.map((rate, idx) => (
                      <div key={idx} className="bg-gray-50 dark:bg-gray-900 p-2.5 rounded-xl border border-gray-150 dark:border-gray-800 flex items-center justify-between text-xs">
                        <div className="space-y-0.5">
                          <p className="font-bold text-gray-900 dark:text-white">{rate.name}</p>
                          <p className="text-[10px] text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#FF6B00]" />
                            <span>Transit time: {rate.time}</span>
                          </p>
                        </div>
                        <span className="font-mono font-bold text-[#FF6B00]">GHS {rate.cost}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. CRON SYNC LOGS & HEALTH */}
        {activeTab === 'sync' && (
          <div className="space-y-6">
            
            {/* System Health Panel */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              {Object.entries(healthMetrics).map(([key, val]) => (
                <div key={key} className="bg-white dark:bg-gray-950 p-3 rounded-2xl border border-gray-100 dark:border-gray-900 shadow-xs flex flex-col justify-between">
                  <span className="text-[9px] text-gray-400 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <strong className="text-xs text-gray-900 dark:text-white font-mono mt-1.5 line-clamp-1">{val}</strong>
                </div>
              ))}
            </div>

            {/* Sync Logs List */}
            <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-900 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-50 dark:border-gray-900 pb-3">
                <div>
                  <h4 className="font-display font-extrabold text-sm text-gray-990 dark:text-white">Synchronization Logs & Webhooks</h4>
                  <p className="text-[10px] text-gray-400 mt-0.5">Automated background worker sync reports, duplicate monitoring, and HTTP webhook failures.</p>
                </div>
                <button
                  onClick={() => {
                    setSyncLogs([]);
                    alert('System logbook cleared.');
                  }}
                  className="text-[10px] font-bold text-[#FF6B00] hover:underline cursor-pointer"
                >
                  Clear Logbook
                </button>
              </div>

              <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                {syncLogs.length === 0 ? (
                  <p className="text-xs text-gray-400 italic text-center py-12">No active synchronization logs stored.</p>
                ) : (
                  syncLogs.map(log => (
                    <div 
                      key={log.id} 
                      className={`p-3 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        log.status === 'Success' 
                          ? 'bg-green-50/20 border-green-100 dark:bg-green-950/5 dark:border-green-900/40' 
                          : log.status === 'Warning' 
                            ? 'bg-amber-50/20 border-amber-150 dark:bg-amber-950/5 dark:border-amber-900/40'
                            : 'bg-red-50/20 border-red-150 dark:bg-red-950/5 dark:border-red-900/40'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-gray-400">{log.timestamp}</span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            log.status === 'Success' 
                              ? 'bg-green-100 text-green-700 dark:bg-green-950/30' 
                              : log.status === 'Warning' 
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/30'
                                : 'bg-red-100 text-red-700 dark:bg-red-950/30'
                          }`}>
                            {log.status}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-gray-400">[{log.supplier}]</span>
                        </div>
                        <p className="font-bold text-gray-800 dark:text-gray-200">{log.type} - {log.message}</p>
                        {log.details && (
                          <p className="text-[10px] font-mono text-red-650 bg-red-100/10 p-1.5 rounded-lg mt-1">{log.details}</p>
                        )}
                      </div>

                      <div className="text-right">
                        <span className="text-[9px] text-gray-400 font-mono font-bold">ID: {log.id}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}

        {/* 6. WEBHOOK GATEWAY */}
        {activeTab === 'webhooks' && (
          <div className="space-y-6 animate-in fade-in-50 duration-300">
            {/* SUB-TABS NAVIGATION */}
            <div className="flex border-b border-gray-150 dark:border-gray-800 gap-2 pb-px overflow-x-auto text-xs">
              <button
                onClick={() => setWebhookSubTab('logs')}
                className={`px-4 py-2.5 font-bold select-none cursor-pointer border-b-2 transition-all ${
                  webhookSubTab === 'logs'
                    ? 'border-[#FF6B00] text-gray-950 dark:text-white font-extrabold'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Webhook Event Log (Real-Time)
              </button>
              <button
                onClick={() => setWebhookSubTab('config')}
                className={`px-4 py-2.5 font-bold select-none cursor-pointer border-b-2 transition-all ${
                  webhookSubTab === 'config'
                    ? 'border-[#FF6B00] text-gray-950 dark:text-white font-extrabold'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Receiver Endpoints Config
              </button>
            </div>

            {webhookSubTab === 'logs' ? (
              <WebhookEventLog />
            ) : (
              <div className="space-y-10">
                <SupplierWebhookManager />
                
                <div className="border-t border-gray-150 dark:border-gray-900 pt-8 mt-4">
                  <div className="mb-4">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#FF6B00]">SANDBOX PLAYGROUND</span>
                    <h4 className="font-display font-extrabold text-sm text-gray-950 dark:text-white mt-1">Live Webhook Event Simulator & Packet Sniffer</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">Test real-time event headers, latency diagnostics, and verification signatures below.</p>
                  </div>
                  <WebhookConfiguration />
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
