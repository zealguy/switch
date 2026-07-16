import React, { useState } from 'react';
import { 
  Palette, 
  Type, 
  Plus, 
  Layers, 
  Save, 
  ChevronUp, 
  ChevronDown, 
  BookOpen, 
  Send, 
  Check, 
  Laptop, 
  Play,
  AppWindow,
  ImageIcon,
  X
} from 'lucide-react';

interface AdminCMSProps {
  onSaveSettings: (settings: any) => void;
  settings: any;
}

export default function AdminCMS({ onSaveSettings, settings }: AdminCMSProps) {
  // Theme styling states
  const [primaryColor, setPrimaryColor] = useState('#FF6B00');
  const [typography, setTypography] = useState('Space Grotesk');
  
  // Section layout sequence
  const [sections, setSections] = useState([
    { id: 'hero', name: 'Premium Hero Header', active: true },
    { id: 'featured', name: 'Featured Catalog Carousel', active: true },
    { id: 'promo', name: 'Daily Super Deal Banners', active: true },
    { id: 'services', name: 'Guaranteed 24H Repairs Block', active: true },
    { id: 'testimonials', name: 'Verified Customer Reviews', active: true }
  ]);

  // Section fields state
  const [heroTitle, setHeroTitle] = useState('Ghana\'s Most Reliable Tech Store');
  const [heroDesc, setHeroDesc] = useState('Certified Premium Apple, Samsung and HP products at unbeatable Accra price rates. Same-day logistics across Ghana.');
  const [promoText, setPromoText] = useState('Get Up To GHS 1,500 Crossout Discount on Certified Pre-Owned iPhones with Code SWIFTCOM.');

  // Blog creation states
  const [blogTitle, setBlogTitle] = useState('');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogCategory, setBlogCategory] = useState('Repairs');
  const [blogContent, setBlogContent] = useState('');
  const [blogImage, setBlogImage] = useState('https://images.unsplash.com/photo-1546054454-aa26e2b734c7?w=500&auto=format&fit=crop&q=80');

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const updated = [...sections];
    if (direction === 'up' && index > 0) {
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
    } else if (direction === 'down' && index < updated.length - 1) {
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
    }
    setSections(updated);
  };

  const handleSaveCMS = () => {
    alert('Website CMS adjustments deployed successfully!');
  };

  const handlePublishBlog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogTitle || !blogContent) return;
    alert(`Successfully published blog post "${blogTitle}" to website frontend!`);
    setBlogTitle('');
    setBlogExcerpt('');
    setBlogContent('');
  };

  return (
    <div className="space-y-6" id="admin-cms-module">
      
      {/* 1. TOP HEADER CMS DESK */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50 dark:bg-gray-900 px-5 py-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-400">Section CMS & Theme Composer</h4>
          <p className="text-[10px] text-gray-500 mt-0.5">Control website layouts, brand accent colorways, and publish blog logs</p>
        </div>

        <button
          onClick={handleSaveCMS}
          className="flex items-center space-x-1 bg-[#FF6B00] hover:bg-[#E05E00] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save Layout Updates</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: CONTROLS (8 COLS) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* A. VISUAL ACCENT THEME & TYPOGRAPHY */}
          <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 space-y-4 shadow-sm">
            <h5 className="text-xs font-bold text-gray-950 dark:text-white flex items-center gap-1.5 uppercase font-display tracking-wide">
              <Palette className="w-4 h-4 text-[#FF6B00]" /> Accent branding and visual design presets
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold font-mono text-gray-400 uppercase">Primary Accent Colorway</label>
                <div className="flex items-center space-x-2">
                  {['#FF6B00', '#10B981', '#2563EB', '#D946EF', '#1E293B'].map(col => (
                    <button
                      key={col}
                      onClick={() => setPrimaryColor(col)}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                        primaryColor === col ? 'border-gray-950 dark:border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: col }}
                    ></button>
                  ))}
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-7 h-7 rounded-md cursor-pointer border border-gray-200"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold font-mono text-gray-400 uppercase">Primary Brand Typography</label>
                <select
                  value={typography}
                  onChange={(e) => setTypography(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl text-xs"
                >
                  <option value="Space Grotesk">Space Grotesk (Tech Forward)</option>
                  <option value="Inter">Inter (Swiss Modern)</option>
                  <option value="JetBrains Mono">JetBrains Mono (Industrial)</option>
                  <option value="Outfit">Outfit (Clean Geometric)</option>
                </select>
              </div>

            </div>
          </div>

          {/* B. DRAG-AND-DROP STYLE SEQUENCE REARRANGER */}
          <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 space-y-4 shadow-sm">
            <h5 className="text-xs font-bold text-gray-950 dark:text-white flex items-center gap-1.5 uppercase font-display tracking-wide">
              <Layers className="w-4 h-4 text-[#FF6B00]" /> Homepage Section Layout Ordering Manager
            </h5>
            <p className="text-[10px] text-gray-400 font-sans">Rearrange layout priority sequence to emphasize deals or repairs instantly</p>

            <div className="space-y-2 text-xs">
              {sections.map((sec, idx) => (
                <div 
                  key={sec.id} 
                  className="flex items-center justify-between border border-gray-100 dark:border-gray-800 p-3 bg-gray-50/50 dark:bg-gray-900 rounded-2xl"
                >
                  <div className="flex items-center space-x-3">
                    <span className="font-mono font-bold text-gray-400">0{idx + 1}</span>
                    <span className="font-semibold text-gray-950 dark:text-white">{sec.name}</span>
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => moveSection(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1 rounded-md bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-750 text-gray-500 hover:text-gray-900 dark:hover:text-white cursor-pointer disabled:opacity-30"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveSection(idx, 'down')}
                      disabled={idx === sections.length - 1}
                      className="p-1 rounded-md bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-750 text-gray-500 hover:text-gray-900 dark:hover:text-white cursor-pointer disabled:opacity-30"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* C. HERO BANNER COPYWRITING */}
          <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 space-y-4 shadow-sm">
            <h5 className="text-xs font-bold text-gray-950 dark:text-white flex items-center gap-1.5 uppercase font-display tracking-wide">
              <AppWindow className="w-4 h-4 text-[#FF6B00]" /> Hero & Promo Copywriter
            </h5>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-600 dark:text-gray-400">Hero Main Headline</label>
                <input
                  type="text"
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-600 dark:text-gray-400">Hero Secondary Paragraph</label>
                <textarea
                  value={heroDesc}
                  onChange={(e) => setHeroDesc(e.target.value)}
                  rows={2}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none"
                ></textarea>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-600 dark:text-gray-400">Active Header Promo Bar Text</label>
                <input
                  type="text"
                  value={promoText}
                  onChange={(e) => setPromoText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* D. PUBLISH NEW BLOG POST */}
          <div className="bg-white dark:bg-gray-950 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 space-y-4 shadow-sm">
            <h5 className="text-xs font-bold text-gray-950 dark:text-white flex items-center gap-1.5 uppercase font-display tracking-wide">
              <BookOpen className="w-4 h-4 text-[#FF6B00]" /> Publish SwiftCom Tech Blog Article
            </h5>

            <form onSubmit={handlePublishBlog} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-600 dark:text-gray-400">Article Title</label>
                  <input
                    type="text"
                    placeholder="e.g. 5 Maintenance Tips for iPhone 15 battery"
                    value={blogTitle}
                    onChange={(e) => setBlogTitle(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-600 dark:text-gray-400">Category Tag</label>
                  <select
                    value={blogCategory}
                    onChange={(e) => setBlogCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900"
                  >
                    {['Smartphones', 'Accessories', 'Reviews', 'Buying Guides', 'Repairs', 'Technology News'].map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-600 dark:text-gray-400">Short Excerpt / Teaser</label>
                <input
                  type="text"
                  placeholder="Summary shown on article feeds..."
                  value={blogExcerpt}
                  onChange={(e) => setBlogExcerpt(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-600 dark:text-gray-400">Article Markdown Content</label>
                <textarea
                  placeholder="Full educational text content..."
                  value={blogContent}
                  onChange={(e) => setBlogContent(e.target.value)}
                  required
                  rows={4}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 resize-none font-mono text-[10px]"
                ></textarea>
              </div>

              <button
                type="submit"
                className="flex items-center justify-center space-x-1.5 w-full bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold py-3.5 rounded-xl transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Publish Educational Article</span>
              </button>
            </form>
          </div>

        </div>

        {/* RIGHT COLUMN: LIVE LAYOUT SIMULATOR (5 COLS) */}
        <div className="lg:col-span-5">
          <div className="sticky top-4 space-y-4">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-gray-400">Real-Time Mobile/Desktop Layout Simulator</span>
            
            {/* Live website preview container box */}
            <div className="bg-gray-900 text-white rounded-3xl p-5 border-4 border-gray-950 shadow-2xl relative min-h-[480px] font-sans flex flex-col justify-between overflow-hidden">
              
              {/* Fake top phone speaker/camera island notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-gray-950 w-24 h-4 rounded-b-xl z-20"></div>

              {/* simulated phone frame content */}
              <div className="space-y-4 pt-4 text-left">
                
                {/* Promo line */}
                <div className="bg-gray-950 text-white p-1.5 rounded-md text-[7px] text-center font-semibold tracking-wider font-mono uppercase truncate">
                  📢 {promoText || 'SWIFTCOM DEALS ACTIVE'}
                </div>

                {/* Navbar layout */}
                <div className="flex justify-between items-center bg-gray-950/40 p-2 rounded-lg border border-gray-800">
                  <span className="text-xs font-bold font-display" style={{ color: primaryColor }}>SwiftCom</span>
                  <div className="flex space-x-2 text-[8px] font-bold font-mono">
                    <span className="text-gray-400 hover:text-white">STORE</span>
                    <span className="text-gray-400 hover:text-white">REPAIRS</span>
                    <span className="text-gray-400 hover:text-white">BLOG</span>
                  </div>
                </div>

                {/* Main simulated sections loop */}
                <div className="space-y-3">
                  {sections.map((sec, idx) => {
                    if (sec.id === 'hero') {
                      return (
                        <div key={sec.id} className="bg-gray-950 p-4 rounded-xl border border-gray-800 space-y-1.5" style={{ fontFamily: typography }}>
                          <span className="text-[7px] px-1.5 py-0.5 rounded-full font-bold bg-white/10" style={{ color: primaryColor }}>01. HERO BANNER</span>
                          <h6 className="text-[11px] font-extrabold leading-tight text-white">{heroTitle}</h6>
                          <p className="text-[8px] text-gray-400 leading-relaxed truncate">{heroDesc}</p>
                          <button className="text-[8px] px-3 py-1 rounded font-bold text-white transition-colors" style={{ backgroundColor: primaryColor }}>
                            Browse Catalog
                          </button>
                        </div>
                      );
                    }

                    if (sec.id === 'promo') {
                      return (
                        <div key={sec.id} className="p-3 rounded-xl flex items-center justify-between" style={{ backgroundColor: `${primaryColor}15`, border: `1px solid ${primaryColor}40` }}>
                          <div className="space-y-0.5">
                            <span className="text-[6px] font-bold font-mono tracking-wider text-amber-500">PROMO OFFERS</span>
                            <p className="text-[8px] font-bold text-gray-200">Pre-Owned iPhones - GHS 1,500 Crossout</p>
                          </div>
                          <span className="text-[10px] font-mono font-black" style={{ color: primaryColor }}>25% OFF</span>
                        </div>
                      );
                    }

                    if (sec.id === 'featured') {
                      return (
                        <div key={sec.id} className="bg-gray-950 p-3 rounded-xl border border-gray-800 space-y-2">
                          <span className="text-[7px] text-gray-400 font-mono tracking-wider font-bold">02. CATELOG LISTINGS</span>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-gray-900 p-2 rounded-lg border border-gray-800 text-center space-y-1">
                              <div className="w-full h-8 bg-gray-950 rounded flex items-center justify-center">📱</div>
                              <p className="text-[7px] font-bold truncate">iPhone 15 Pro</p>
                              <p className="text-[7px] font-semibold" style={{ color: primaryColor }}>GHS 17,500</p>
                            </div>
                            <div className="bg-gray-900 p-2 rounded-lg border border-gray-800 text-center space-y-1">
                              <div className="w-full h-8 bg-gray-950 rounded flex items-center justify-center">💻</div>
                              <p className="text-[7px] font-bold truncate">HP EliteBook 840</p>
                              <p className="text-[7px] font-semibold" style={{ color: primaryColor }}>GHS 14,200</p>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    if (sec.id === 'services') {
                      return (
                        <div key={sec.id} className="bg-gray-950 p-3 rounded-xl border border-gray-800 text-center space-y-1">
                          <span className="text-[7px] font-bold uppercase tracking-wider text-amber-400">⚡ 24H Technical Repair Service</span>
                          <p className="text-[8px] text-gray-400">Book diagnostic & phone logic repair instantaneously</p>
                        </div>
                      );
                    }

                    return (
                      <div key={sec.id} className="bg-gray-950/60 p-3 rounded-xl border border-gray-800/40 text-[7px] italic text-gray-300">
                        "Awesome prompt logistics delivery across Kumasi! GHS 1,500 saved." - Kofi A.
                      </div>
                    );
                  })}
                </div>

              </div>

              {/* Bottom system home bar */}
              <div className="w-24 h-1 bg-white/35 rounded-full mx-auto mt-4"></div>

            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
