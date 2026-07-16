import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit, 
  Save, 
  X, 
  FileSpreadsheet, 
  ArrowUpRight, 
  Search, 
  Copy, 
  Upload, 
  Check, 
  HelpCircle,
  Database
} from 'lucide-react';
import { Product } from '../../types';

interface AdminProductsProps {
  products: Product[];
  onAddProduct: (p: Product) => void;
  onUpdateProduct: (p: Product) => void;
  onDeleteProduct: (id: string) => void;
}

export default function AdminProducts({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct
}: AdminProductsProps) {
  // Form modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Bulk Import modal
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [importLogs, setImportLogs] = useState<string[]>([]);
  const [parsedPreview, setParsedPreview] = useState<any[]>([]);

  // Form states
  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState(0);
  const [pOriginalPrice, setPOriginalPrice] = useState(0);
  const [pCostPrice, setPCostPrice] = useState(0);
  const [pBrand, setPBrand] = useState('Apple');
  const [pCategory, setPCategory] = useState('Smartphones');
  const [pDescription, setPDescription] = useState('');
  const [pImages, setPImages] = useState<string[]>(['']);
  const [pSpecs, setPSpecs] = useState<[string, string][]>([['Display', '']]);
  const [pInventory, setPInventory] = useState(10);
  const [pSku, setPSku] = useState('');
  const [pBarcode, setPBarcode] = useState('');
  const [pSupplier, setPSupplier] = useState('');
  const [pWeight, setPWeight] = useState('');
  const [pDimensions, setPDimensions] = useState('');
  const [pWarranty, setPWarranty] = useState('12 Months Warranty');
  const [pSeoTitle, setPSeoTitle] = useState('');
  const [pSeoDescription, setPSeoDescription] = useState('');
  const [pSeoKeywords, setPSeoKeywords] = useState('');
  const [pFAQs, setPFAQs] = useState<{ question: string; answer: string }[]>([]);
  const [isAiOptimizing, setIsAiOptimizing] = useState(false);

  // Search/Filter state
  const [search, setSearch] = useState('');

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setPName('');
    setPPrice(0);
    setPOriginalPrice(0);
    setPCostPrice(0);
    setPBrand('Apple');
    setPCategory('Smartphones');
    setPDescription('');
    setPImages(['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=80']);
    setPSpecs([['Display', '6.1-inch OLED'], ['Processor', 'Octa-core']]);
    setPInventory(10);
    setPSku(`SWIFT-${Math.floor(100000 + Math.random() * 900000)}`);
    setPBarcode(`BAR-${Math.floor(1000000 + Math.random() * 9000000)}`);
    setPSupplier('Accra Tech Distributors');
    setPWeight('187g');
    setPDimensions('146.6 x 70.6 x 8.3 mm');
    setPWarranty('12 Months Service Warranty');
    setPSeoTitle('');
    setPSeoDescription('');
    setPSeoKeywords('');
    setPFAQs([
      { question: "Is delivery available in Accra?", answer: "Yes, we offer instant express bike delivery inside Accra." },
      { question: "Does it come with warranty?", answer: "Yes, 12 months comprehensive physical warranty included." }
    ]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setPName(p.name);
    setPPrice(p.price);
    setPOriginalPrice(p.originalPrice || 0);
    setPCostPrice(p.costPrice || 0);
    setPBrand(p.brand);
    setPCategory(p.category);
    setPDescription(p.description);
    setPImages(p.images.length > 0 ? p.images : ['']);
    setPSpecs(Object.entries(p.specifications).length > 0 ? Object.entries(p.specifications) : [['Display', '']]);
    setPInventory(p.inventory);
    setPSku(p.sku || `SWIFT-${Math.floor(100000 + Math.random() * 900000)}`);
    setPBarcode(p.barcode || `BAR-${Math.floor(1000000 + Math.random() * 9000000)}`);
    setPSupplier(p.supplier || 'Accra Tech Distributors');
    setPWeight(p.weight || '187g');
    setPDimensions(p.dimensions || '146.6 x 70.6 x 8.3 mm');
    setPWarranty(p.warranty || '12 Months Service Warranty');
    setPSeoTitle(p.seoTitle || '');
    setPSeoDescription(p.seoDescription || '');
    setPSeoKeywords(p.seoKeywords ? p.seoKeywords.join(', ') : '');
    setPFAQs(p.faqs || [
      { question: "Is delivery available in Accra?", answer: "Yes, we offer instant express bike delivery inside Accra." },
      { question: "Does it come with warranty?", answer: "Yes, 12 months comprehensive physical warranty included." }
    ]);
    setIsModalOpen(true);
  };

  const handleTriggerAiOptimize = async () => {
    if (!pName || !pBrand || !pCategory) {
      alert('Please fill out the Name, Brand, and Category fields first so the AI can optimize them!');
      return;
    }

    setIsAiOptimizing(true);
    try {
      const specsRecord: Record<string, string> = {};
      pSpecs.forEach(([k, v]) => {
        if (k.trim()) specsRecord[k] = v;
      });

      const response = await fetch('/api/gemini/product-engine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: pName,
          brand: pBrand,
          category: pCategory,
          description: pDescription,
          specifications: specsRecord,
          costPrice: pCostPrice,
          price: pPrice
        })
      });

      if (!response.ok) {
        throw new Error('AI optimization request failed');
      }

      const data = await response.json();
      
      // Successfully received optimized parameters!
      setPName(data.name || pName);
      setPDescription(data.description || pDescription);
      setPSeoTitle(data.seoTitle || '');
      setPSeoDescription(data.seoDescription || '');
      if (data.seoKeywords) {
        setPSeoKeywords(data.seoKeywords.join(', '));
      }
      if (data.suggestedPrice && (!pPrice || pPrice === 0)) {
        setPPrice(data.suggestedPrice);
      }
      if (data.faqs && data.faqs.length > 0) {
        setPFAQs(data.faqs);
      }
      alert('✨ Product specifications optimized successfully by Gemini AI Product Engine!');
    } catch (err: any) {
      console.error(err);
      alert('Failed to optimize product details. Please check your network or try again.');
    } finally {
      setIsAiOptimizing(false);
    }
  };

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName || pPrice <= 0 || !pDescription) return;

    const specsRecord: Record<string, string> = {};
    pSpecs.forEach(([k, v]) => {
      if (k.trim()) specsRecord[k] = v;
    });

    const payload: Product = {
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      name: pName,
      price: Number(pPrice),
      originalPrice: pOriginalPrice > 0 ? Number(pOriginalPrice) : undefined,
      costPrice: pCostPrice > 0 ? Number(pCostPrice) : undefined,
      brand: pBrand,
      category: pCategory,
      description: pDescription,
      images: pImages.filter(img => img.trim() !== ''),
      specifications: specsRecord,
      tags: editingProduct ? editingProduct.tags : ['New'],
      inventory: Number(pInventory),
      rating: editingProduct ? editingProduct.rating : 5,
      reviews: editingProduct ? editingProduct.reviews : [],
      sku: pSku,
      barcode: pBarcode,
      supplier: pSupplier,
      weight: pWeight,
      dimensions: pDimensions,
      warranty: pWarranty,
      seoTitle: pSeoTitle,
      seoDescription: pSeoDescription,
      seoKeywords: pSeoKeywords.split(',').map(k => k.trim()).filter(Boolean),
      faqs: pFAQs
    };

    if (editingProduct) {
      onUpdateProduct(payload);
    } else {
      onAddProduct(payload);
    }
    setIsModalOpen(false);
  };

  // Bulk Import Parsing Engine
  const handleParseBulk = () => {
    if (!bulkText.trim()) {
      setImportLogs(['Error: Input text box is empty!']);
      return;
    }

    try {
      setImportLogs(['Initiating Amazon-grade parsing algorithm...', 'Scanning columns for: Product Name, SKU, Price, Brand, Category, Quantity']);
      const rows = bulkText.split('\n').map(r => r.trim()).filter(Boolean);
      
      const parsed: any[] = [];
      const logs: string[] = [];

      rows.forEach((row, idx) => {
        // Simple comma/tab split fallback
        const cells = row.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
        if (cells.length < 3) {
          logs.push(`⚠️ Row ${idx + 1} skipped - insufficient parameters: "${row.substring(0, 30)}..."`);
          return;
        }

        const name = cells[0];
        const brand = cells[1] || 'Generic';
        const category = cells[2] || 'Smartphones';
        const price = Number(cells[3]) || 500;
        const qty = Number(cells[4]) || 5;
        const sku = cells[5] || `BULK-${Math.floor(100000 + Math.random() * 900000)}`;

        parsed.push({
          name,
          brand,
          category,
          price,
          inventory: qty,
          sku,
          description: `Certified premium ${brand} ${category} imported via SwiftCom bulk upload. Full GHS warranty included.`,
          images: ['https://images.unsplash.com/photo-1546054454-aa26e2b734c7?w=500&auto=format&fit=crop&q=80'],
          specifications: { 'Origin': 'Imported', 'Condition': 'Brand New' }
        });
      });

      logs.push(`✅ Successfully mapped and validated ${parsed.length} devices!`, 'Ready for immediate visual validation.');
      setParsedPreview(parsed);
      setImportLogs(logs);
    } catch (e: any) {
      setImportLogs([`Error during compilation: ${e.message}`]);
    }
  };

  const handleApplyBulkImport = () => {
    if (parsedPreview.length === 0) return;

    parsedPreview.forEach((p, idx) => {
      const newProduct: Product = {
        id: `bulk-${Date.now()}-${idx}`,
        name: p.name,
        brand: p.brand,
        category: p.category,
        price: p.price,
        inventory: p.inventory,
        description: p.description,
        images: p.images,
        specifications: p.specifications,
        rating: 5,
        reviews: [],
        tags: ['New', 'Imported']
      };
      (newProduct as any).sku = p.sku;
      onAddProduct(newProduct);
    });

    alert(`Successfully imported and published ${parsedPreview.length} products to SwiftCom catalog!`);
    setIsImportOpen(false);
    setBulkText('');
    setParsedPreview([]);
    setImportLogs([]);
  };

  // Demo Dataset Templates
  const loadDemoCatalog = (brand: 'apple' | 'samsung' | 'hp') => {
    let text = '';
    if (brand === 'apple') {
      text = `"iPhone 15 Pro Max (512GB)", Apple, Smartphones, 19500, 15, SW-IPH15P512\n"iPad Air M2 (128GB)", Apple, Tablets, 11200, 8, SW-IPADAIRM2\n"Apple Watch Series 9", Apple, Smartwatches, 5800, 20, SW-AWATCH9`;
    } else if (brand === 'samsung') {
      text = `"Galaxy S24 Ultra", Samsung, Smartphones, 17800, 12, SW-GALS24U\n"Galaxy Buds2 Pro", Samsung, Earbuds, 1850, 45, SW-GALAXYBUDS\n"Galaxy Watch 6 Classic", Samsung, Smartwatches, 4200, 10, SW-GALWATCH6`;
    } else {
      text = `"HP EliteBook 840 G10", HP, Laptops, 14200, 6, SW-HPELITE10\n"HP Pavilion 15 Core i5", HP, Laptops, 8900, 14, SW-HPPAV15\n"HP LaserJet Pro M404n", HP, Accessories, 4500, 5, SW-HPLASER404`;
    }
    setBulkText(text);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase()) ||
    ((p as any).sku && (p as any).sku.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6" id="admin-products-module">
      
      {/* 1. CONTROLS HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50 dark:bg-gray-900 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-400">Inventory & Database Engine</h4>
          <p className="text-[10px] text-gray-500 mt-0.5">Manage details, prices, and configure low stock thresholds</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsImportOpen(true)}
            className="flex items-center space-x-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 text-gray-700 dark:text-gray-200 text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
            <span>Bulk Product Import</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center space-x-1 bg-[#FF6B00] hover:bg-[#E05E00] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Single Device</span>
          </button>
        </div>
      </div>

      {/* SEARCH AND TABLE */}
      <div className="space-y-4">
        <div className="relative max-w-sm">
          <input
            type="text"
            placeholder="Filter by name, brand, category, or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2.5 pl-10 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-xs text-gray-900 dark:text-white focus:outline-none"
          />
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
        </div>

        <div className="border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 rounded-2xl overflow-hidden shadow-xs">
          <table className="w-full text-xs text-left">
            <thead className="bg-gray-950 text-white text-[10px] uppercase tracking-widest font-display">
              <tr>
                <th className="px-4 py-3">Device Detail</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 font-mono">GHS Price</th>
                <th className="px-4 py-3 text-center">Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-400 italic">No devices found in store database.</td>
                </tr>
              ) : (
                filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/50">
                    <td className="px-4 py-3.5 flex items-center space-x-3">
                      <img src={p.images[0]} alt="" className="w-9 h-9 object-contain rounded-md bg-gray-50 dark:bg-gray-900 p-1" />
                      <div>
                        <p className="font-bold text-gray-950 dark:text-white">{p.name}</p>
                        <p className="text-[10px] text-gray-400">Brand: <strong className="text-gray-600 dark:text-gray-300">{p.brand}</strong></p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-gray-700 dark:text-gray-300">
                      {(p as any).sku || 'SW-LEGACY'}
                    </td>
                    <td className="px-4 py-3.5 text-gray-600 dark:text-gray-300 font-medium">
                      {p.category}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-gray-950 dark:text-white">
                      GHS {p.price.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className={`px-2.5 py-1 rounded-md font-mono font-bold text-[10px] ${
                        p.inventory > 5 
                          ? 'bg-green-50 dark:bg-green-950/20 text-green-700 border border-green-100 dark:border-green-900/30' 
                          : p.inventory === 0
                            ? 'bg-red-50 dark:bg-red-950/20 text-red-700 border border-red-100 dark:border-red-900/30'
                            : 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 border border-amber-100 dark:border-amber-900/30'
                      }`}>
                        {p.inventory === 0 ? 'Out of Stock' : `${p.inventory} Units`}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 text-blue-600 cursor-pointer"
                        title="Edit specifications"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => { if (confirm('Are you sure you want to delete this product?')) onDeleteProduct(p.id); }}
                        className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/20 hover:bg-red-100 text-red-600 cursor-pointer"
                        title="Remove device"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. ADD/EDIT SINGLE PRODUCT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[70] bg-gray-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-xl p-6 sm:p-8 relative shadow-2xl border border-gray-100 dark:border-gray-800 max-h-[90vh] overflow-y-auto font-sans">
            
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-500 hover:text-gray-950"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-display font-extrabold text-base text-gray-950 dark:text-white mb-5">
              {editingProduct ? 'Modify Device Specifications' : 'Publish Brand New Product to Database'}
            </h3>

            <form onSubmit={handleSubmitProduct} className="space-y-4 text-xs">
              
              {/* GEMINI AI PRODUCT OPTIMIZATION ENGINE CONTROL PANEL */}
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-gray-800/40 dark:to-orange-950/20 p-4 rounded-2xl border border-orange-200/50 dark:border-orange-900/30">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-orange-950 dark:text-orange-400 flex items-center gap-1.5 font-display">
                      <span>✨ Gemini AI Product Optimizer</span>
                    </h4>
                    <p className="text-[10px] text-orange-800/80 dark:text-gray-400 mt-0.5">
                      Automatically optimize title, descriptions, generate professional GHS price recommendations, tags, FAQs, and meta tags.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isAiOptimizing}
                    onClick={handleTriggerAiOptimize}
                    className="flex items-center justify-center space-x-1.5 bg-gray-950 hover:bg-gray-900 text-white dark:bg-orange-600 dark:hover:bg-orange-700 text-[10px] font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer select-none whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAiOptimizing ? (
                      <>
                        <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        <span>Optimizing catalog...</span>
                      </>
                    ) : (
                      <>
                        <span>Optimize Specs with AI</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-300">Device Name / Model</label>
                  <input
                    type="text"
                    placeholder="e.g. Apple iPhone 15 Pro Max (256GB)"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-300">SKU Code</label>
                  <input
                    type="text"
                    value={pSku}
                    onChange={(e) => setPSku(e.target.value)}
                    required
                    placeholder="SW-IPH15P256"
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-950 dark:text-white font-mono uppercase focus:outline-none"
                  />
                </div>
              </div>

              {/* PRICING & LOGISTICS COSTS */}
              <div className="grid grid-cols-3 gap-3 bg-gray-50/50 dark:bg-gray-900/40 p-3 rounded-2xl border border-gray-100 dark:border-gray-800">
                <div className="space-y-1">
                  <label className="font-bold text-gray-500 dark:text-gray-400">Cost Price (GHS)</label>
                  <input
                    type="number"
                    placeholder="e.g. 5000"
                    value={pCostPrice || ''}
                    onChange={(e) => setPCostPrice(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-300">Retail Price (GHS)</label>
                  <input
                    type="number"
                    value={pPrice || ''}
                    onChange={(e) => setPPrice(Number(e.target.value))}
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-500 dark:text-gray-400">Original Price (GHS)</label>
                  <input
                    type="number"
                    value={pOriginalPrice || ''}
                    onChange={(e) => setPOriginalPrice(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* ADVANCED LOGISTICS & BARCODE */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-gray-700 dark:text-gray-300">Barcode / UPC</label>
                    <button
                      type="button"
                      onClick={() => setPBarcode('BAR-' + Math.floor(10000000 + Math.random() * 90000000))}
                      className="text-[9px] text-[#FF6B00] hover:underline"
                    >
                      Generate Barcode
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="UPC-A or EAN Barcode"
                    value={pBarcode}
                    onChange={(e) => setPBarcode(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-300">Supplier Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Accra Tech Distributors"
                    value={pSupplier}
                    onChange={(e) => setPSupplier(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* DEVICE PHYSICAL SPECS */}
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-300">Weight</label>
                  <input
                    type="text"
                    placeholder="e.g. 187g"
                    value={pWeight}
                    onChange={(e) => setPWeight(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-300">Dimensions</label>
                  <input
                    type="text"
                    placeholder="e.g. 146.6 x 70.6 mm"
                    value={pDimensions}
                    onChange={(e) => setPDimensions(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-300">Warranty</label>
                  <input
                    type="text"
                    placeholder="e.g. 12 Months Warranty"
                    value={pWarranty}
                    onChange={(e) => setPWarranty(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-300">Brand</label>
                  <select
                    value={pBrand}
                    onChange={(e) => setPBrand(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                  >
                    {['Apple', 'Samsung', 'Xiaomi', 'Tecno', 'Infinix', 'Lenovo', 'HP', 'Dell', 'Anker'].map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-300">Category</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                  >
                    {['Smartphones', 'Used Phones', 'Laptops', 'Earbuds', 'Smartwatches', 'Power Banks', 'Chargers'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700 dark:text-gray-300">Inventory Stock</label>
                  <input
                    type="number"
                    value={pInventory}
                    onChange={(e) => setPInventory(Number(e.target.value))}
                    required
                    min={0}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-300">Display Image URL</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={pImages[0]}
                  onChange={(e) => setPImages([e.target.value])}
                  required
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white font-mono text-[10px]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-300">Specifications (Key-Value)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Display Size"
                    value={pSpecs[0][0]}
                    onChange={(e) => setPSpecs([[e.target.value, pSpecs[0][1]]])}
                    className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-950 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="e.g. 6.7-inch Super Retina"
                    value={pSpecs[0][1]}
                    onChange={(e) => setPSpecs([[pSpecs[0][0], e.target.value]])}
                    className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-950 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 dark:text-gray-300">Marketing Description</label>
                <textarea
                  placeholder="Describe hardware details, warranties, and key selling points..."
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  required
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white resize-none"
                ></textarea>
              </div>

              {/* SEARCH ENGINE OPTIMIZATION (SEO) META DETAILS */}
              <div className="space-y-2 border-t border-gray-100 dark:border-gray-800 pt-3">
                <h4 className="font-bold text-gray-850 dark:text-gray-200 font-display text-[11px] uppercase tracking-wider text-[#FF6B00]">
                  Search Engine Optimization (SEO)
                </h4>
                
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-gray-650 dark:text-gray-400">SEO Meta Title</label>
                      <input
                        type="text"
                        placeholder="Google/Bing Search Result Title"
                        value={pSeoTitle}
                        onChange={(e) => setPSeoTitle(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-gray-650 dark:text-gray-400">SEO Meta Keywords</label>
                      <input
                        type="text"
                        placeholder="comma-separated list, e.g. flagship, apple, ghs"
                        value={pSeoKeywords}
                        onChange={(e) => setPSeoKeywords(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-650 dark:text-gray-400">SEO Meta Description</label>
                    <textarea
                      placeholder="Snippet visible on search engines (under 150 characters)..."
                      value={pSeoDescription}
                      onChange={(e) => setPSeoDescription(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white resize-none"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* DYNAMIC FREQUENTLY ASKED QUESTIONS MANAGER */}
              <div className="space-y-2 border-t border-gray-100 dark:border-gray-800 pt-3">
                <h4 className="font-bold text-gray-850 dark:text-gray-200 font-display text-[11px] uppercase tracking-wider text-[#FF6B00]">
                  Frequently Asked Questions (FAQs)
                </h4>

                <div className="space-y-2">
                  {pFAQs.length === 0 ? (
                    <p className="text-[10px] text-gray-400 italic">No FAQs configured. Let the Gemini AI generate them or add one below.</p>
                  ) : (
                    <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
                      {pFAQs.map((faq, idx) => (
                        <div key={idx} className="bg-gray-50 dark:bg-gray-900 border border-gray-150 dark:border-gray-800 p-2 rounded-xl flex items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <p className="font-bold text-gray-900 dark:text-white">Q: {faq.question}</p>
                            <p className="text-gray-600 dark:text-gray-400 text-[10px]">A: {faq.answer}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPFAQs(pFAQs.filter((_, i) => i !== idx))}
                            className="text-red-500 hover:text-red-700 p-1 cursor-pointer font-bold select-none text-[10px]"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add New Custom FAQ Fields */}
                  <div className="bg-gray-50/50 dark:bg-gray-900/30 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800 space-y-2">
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Add Custom FAQ</p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        id="faq-q-input"
                        placeholder="FAQ Question"
                        className="px-2.5 py-1.5 text-[10px] rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                      />
                      <input
                        type="text"
                        id="faq-a-input"
                        placeholder="FAQ Answer"
                        className="px-2.5 py-1.5 text-[10px] rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 text-gray-900 dark:text-white"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const qEl = document.getElementById('faq-q-input') as HTMLInputElement;
                          const aEl = document.getElementById('faq-a-input') as HTMLInputElement;
                          if (qEl && aEl && qEl.value.trim() && aEl.value.trim()) {
                            setPFAQs([...pFAQs, { question: qEl.value.trim(), answer: aEl.value.trim() }]);
                            qEl.value = '';
                            aEl.value = '';
                          } else {
                            alert('Please enter both a question and answer for your custom FAQ!');
                          }
                        }}
                        className="bg-gray-950 hover:bg-gray-900 dark:bg-gray-850 dark:hover:bg-gray-850 text-white text-[9px] font-bold px-3 py-1.5 rounded-lg transition-all"
                      >
                        Add FAQ Entry
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold text-xs py-3.5 rounded-xl shadow-lg transition-colors cursor-pointer mt-6"
              >
                {editingProduct ? 'Save Specifications Changes' : 'Confirm & Publish Product Live'}
              </button>

            </form>

          </div>
        </div>
      )}

      {/* 3. BULK IMPORT ENGINE MODAL */}
      {isImportOpen && (
        <div className="fixed inset-0 z-[70] bg-gray-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-3xl p-6 sm:p-8 relative shadow-2xl border border-gray-100 dark:border-gray-800 max-h-[92vh] overflow-y-auto font-sans flex flex-col">
            
            <button
              onClick={() => setIsImportOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 text-gray-500"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-display font-extrabold text-base text-gray-950 dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
              <span>Amazon-grade CSV & Excel Bulk Product Import Engine</span>
            </h3>
            <p className="text-[10px] text-gray-400 mt-1">Copy-paste CSV catalog rows or import from official manufacturer specs instantly</p>

            {/* Template Selector */}
            <div className="flex items-center gap-2 mt-4 text-[10px] bg-gray-50 dark:bg-gray-950 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
              <span className="font-mono text-gray-400 uppercase font-bold tracking-wider mr-1">Demo Catalogs:</span>
              <button
                onClick={() => loadDemoCatalog('apple')}
                className="px-2.5 py-1 rounded bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-100 dark:border-gray-700 hover:border-[#FF6B00] transition-colors cursor-pointer font-semibold"
              >
                Apple Catalog
              </button>
              <button
                onClick={() => loadDemoCatalog('samsung')}
                className="px-2.5 py-1 rounded bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-100 dark:border-gray-700 hover:border-[#FF6B00] transition-colors cursor-pointer font-semibold"
              >
                Samsung Catalog
              </button>
              <button
                onClick={() => loadDemoCatalog('hp')}
                className="px-2.5 py-1 rounded bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-100 dark:border-gray-700 hover:border-[#FF6B00] transition-colors cursor-pointer font-semibold"
              >
                HP Catalog
              </button>
            </div>

            {/* Main Editor area */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 flex-1">
              
              <div className="space-y-2">
                <label className="text-[10px] font-bold font-mono uppercase tracking-wider text-gray-400">Paste CSV Contents</label>
                <p className="text-[9px] text-gray-500 font-sans">Format: Device Name, Brand, Category, Price(GHS), Stock, SKU Code</p>
                <textarea
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={`"iPhone 15 Pro Max", Apple, Smartphones, 18500, 10, SW-IPH15PM\n"Galaxy S24 Ultra", Samsung, Smartphones, 17800, 15, SW-GALS24U`}
                  rows={8}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-200 border border-gray-200 dark:border-gray-800 rounded-2xl text-[10px] font-mono focus:outline-none resize-none h-[220px]"
                ></textarea>
              </div>

              {/* Parsing Logs & Validation */}
              <div className="flex flex-col space-y-2">
                <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-gray-400">System Mapping Logs</span>
                <div className="bg-gray-950 text-gray-300 p-3 rounded-2xl font-mono text-[9px] h-[220px] overflow-y-auto border border-gray-800 space-y-1">
                  {importLogs.map((log, idx) => (
                    <p key={idx} className={log.includes('✅') ? 'text-emerald-400 font-bold' : log.includes('Error') ? 'text-red-400 font-bold' : 'text-gray-400'}>
                      &gt; {log}
                    </p>
                  ))}
                  {importLogs.length === 0 && (
                    <span className="text-gray-500 italic">Configure input above and tap "Initiate Mapping Scan".</span>
                  )}
                </div>
              </div>

            </div>

            {/* Visual confirmation preview */}
            {parsedPreview.length > 0 && (
              <div className="mt-4 bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
                <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5 text-emerald-600">
                  <Check className="w-3.5 h-3.5" /> Checked and Mapped Catalog List ({parsedPreview.length} Devices)
                </h4>
                <div className="max-h-32 overflow-y-auto space-y-1 text-[10px]">
                  {parsedPreview.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-2 rounded-lg">
                      <span className="font-bold text-gray-950 dark:text-white">{item.name} <strong className="font-mono text-[9px] text-gray-400">({item.sku})</strong></span>
                      <span className="font-mono text-gray-600 dark:text-gray-300 font-bold">{item.brand} | {item.category} | GHS {item.price} | Stock: {item.inventory}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-2 mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={handleParseBulk}
                className="bg-gray-950 hover:bg-gray-900 dark:bg-gray-800 dark:hover:bg-gray-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
              >
                Initiate Mapping Scan
              </button>

              <button
                onClick={handleApplyBulkImport}
                disabled={parsedPreview.length === 0}
                className={`flex items-center space-x-1 font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer ${
                  parsedPreview.length > 0 
                    ? 'bg-[#FF6B00] text-white hover:bg-[#E05E00]' 
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>Publish Catalog</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
