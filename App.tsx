
import React, { useState, useEffect } from 'react';
import { 
  Search, 
  ScanLine, 
  History as HistoryIcon, 
  Package, 
  IndianRupee, 
  ExternalLink,
  ChevronLeft,
  Loader2,
  Trash2,
  Share2,
  PlusCircle,
  PencilLine,
  Info,
  AlertCircle,
  X,
  Home,
  Scan,
  Globe,
  ArrowRight
} from 'lucide-react';
import BarcodeScanner from './components/BarcodeScanner.tsx';
import ChatBot from './components/ChatBot.tsx';
import ManualAddModal from './components/ManualAddModal.tsx';
import { GeminiService } from './services/geminiService.ts';
import { ProductInfo, ScanHistoryItem } from './types.ts';

const PRIMARY_PURPLE = '#6C4DFF';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'result'>('home');
  const [isScanning, setIsScanning] = useState(false);
  const [isManualAdding, setIsManualAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [manualBarcode, setManualBarcode] = useState('');
  const [currentProduct, setCurrentProduct] = useState<ProductInfo | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [imageError, setImageError] = useState(false);
  const [editingPrice, setEditingPrice] = useState(false);
  const [tempPrice, setTempPrice] = useState('');

  useEffect(() => {
    // Load history
    const saved = localStorage.getItem('scan_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }

    // Check for barcode in URL
    const params = new URLSearchParams(window.location.search);
    const urlBarcode = params.get('barcode');
    if (urlBarcode) {
      handleLookup(urlBarcode);
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('scan_history', JSON.stringify(history));
  }, [history]);

  const handleLookup = async (barcode: string) => {
    if (!barcode) return;
    setLoading(true);
    setIsScanning(false);
    setImageError(false);
    setLookupError(null);
    
    try {
      const result = await GeminiService.lookupBarcode(barcode);
      setCurrentProduct(result.product);
      setSources(result.sources);
      
      const newItem: ScanHistoryItem = {
        ...result.product,
        timestamp: Date.now(),
        description: result.product.description
      };
      setHistory(prev => [newItem, ...prev.filter(h => h.barcode !== barcode)].slice(0, 20));
      setActiveTab('result');
    } catch (error) {
      console.error("Lookup failed", error);
      setLookupError(`We couldn't identify barcode ${barcode}. Would you like to add it manually?`);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!currentProduct) return;
    const shareText = `Check out this product: ${currentProduct.product_name}\nPrice: ₹${currentProduct.user_price || currentProduct.suggested_price_min || 'N/A'}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: currentProduct.product_name, text: shareText, url: window.location.href });
      } catch (err) { console.error(err); }
    } else {
      await navigator.clipboard.writeText(shareText);
      alert("Link copied to clipboard!");
    }
  };

  const saveManualEntry = (product: ProductInfo) => {
    const existing = history.find(h => h.barcode === product.barcode);
    const newItem: ScanHistoryItem = {
      ...product,
      timestamp: existing?.timestamp || Date.now(),
    };
    
    setHistory(prev => [newItem, ...prev.filter(h => h.barcode !== product.barcode)].slice(0, 20));
    setCurrentProduct(newItem);
    setIsManualAdding(false);
    setLookupError(null);
    setActiveTab('result');
  };

  const updatePrice = () => {
    if (!currentProduct) return;
    const updated = { ...currentProduct, user_price: tempPrice };
    setCurrentProduct(updated);
    setHistory(prev => prev.map(item => 
      item.barcode === updated.barcode ? { ...item, user_price: tempPrice } : item
    ));
    setEditingPrice(false);
  };

  const clearHistory = () => {
    if (window.confirm("Clear all scan history?")) {
      setHistory([]);
      localStorage.removeItem('scan_history');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFF] flex flex-col max-w-md mx-auto relative overflow-x-hidden selection:bg-[#6C4DFF]/20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        {activeTab === 'result' ? (
          <button onClick={() => setActiveTab('home')} className="p-2 -ml-2 hover:bg-slate-100 rounded-full transition-all active:scale-90">
            <ChevronLeft className="w-6 h-6 text-slate-700" />
          </button>
        ) : (
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            SmartScan <span className="text-[#6C4DFF]">Pro</span>
          </h1>
        )}
        
        <div className="flex items-center gap-1">
          {activeTab === 'history' && history.length > 0 && (
            <button onClick={clearHistory} className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors">
              <Trash2 className="w-5 h-5" />
            </button>
          )}
          {activeTab === 'result' && (
            <button onClick={handleShare} className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
              <Share2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 pt-6 pb-36">
        {activeTab === 'home' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-slate-900 leading-[1.15]">
                Smart AI <br/><span className="text-[#6C4DFF]">Product Lookup</span>
              </h2>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">
                Point your camera at any barcode to get instant pricing, specs, and AI insights.
              </p>
            </div>

            {lookupError && (
              <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex gap-3 animate-in zoom-in-95 duration-300">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs text-red-900 font-semibold leading-relaxed">{lookupError}</p>
                  <button 
                    onClick={() => { setIsManualAdding(true); }}
                    className="mt-2 text-xs font-black text-[#6C4DFF] hover:underline"
                  >
                    Add Details Manually
                  </button>
                </div>
                <button onClick={() => setLookupError(null)} className="h-fit p-1 hover:bg-red-100 rounded-full">
                  <X className="w-4 h-4 text-red-300" />
                </button>
              </div>
            )}

            <button 
              onClick={() => setIsScanning(true)}
              className="w-full group aspect-[16/10] bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200 hover:border-[#6C4DFF] hover:bg-[#6C4DFF]/5 transition-all flex flex-col items-center justify-center gap-4 shadow-sm hover:shadow-2xl hover:shadow-[#6C4DFF]/15 active:scale-[0.97]"
            >
              <div className="p-5 bg-gradient-to-tr from-[#6C4DFF] to-[#8c74ff] text-white rounded-3xl shadow-xl shadow-[#6C4DFF]/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <ScanLine className="w-10 h-10" />
              </div>
              <div className="text-center">
                <p className="font-black text-slate-900 text-lg">Launch Scanner</p>
                <p className="text-xs text-slate-400 font-bold tracking-wide uppercase mt-1">Ready to Scan</p>
              </div>
            </button>

            <div className="bg-white p-7 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Type Barcode</label>
                <button 
                  onClick={() => { setManualBarcode(''); setIsManualAdding(true); }}
                  className="text-[10px] text-[#6C4DFF] font-black uppercase tracking-widest flex items-center gap-1.5 hover:opacity-70 transition-opacity"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> New Product
                </button>
              </div>
              <div className="relative">
                <input 
                  type="text" 
                  value={manualBarcode}
                  onChange={(e) => setManualBarcode(e.target.value)}
                  placeholder="Enter EAN/UPC..."
                  className="w-full pl-5 pr-14 py-4.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-[#6C4DFF]/10 focus:border-[#6C4DFF] focus:outline-none transition-all font-mono text-sm placeholder:text-slate-300"
                />
                <button 
                  onClick={() => handleLookup(manualBarcode)}
                  disabled={!manualBarcode || loading}
                  className="absolute right-2.5 top-2.5 p-2.5 bg-[#6C4DFF] text-white rounded-xl hover:bg-[#5b3fff] transition-all disabled:opacity-30 disabled:scale-95 shadow-lg shadow-[#6C4DFF]/20"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-400">
            <h2 className="text-3xl font-black text-slate-900">Recent Scans</h2>
            
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center space-y-5">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center text-slate-300">
                  <HistoryIcon className="w-12 h-12" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-black text-slate-900 text-lg">Your collection is empty</h3>
                  <p className="text-sm text-slate-500 max-w-[200px] font-medium">Scanned items will appear here for quick access later.</p>
                </div>
                <button 
                  onClick={() => setActiveTab('home')}
                  className="px-8 py-4 bg-[#6C4DFF] text-white rounded-full font-black text-sm tracking-widest uppercase shadow-xl shadow-[#6C4DFF]/20 active:scale-95 transition-all"
                >
                  Start Scanning
                </button>
              </div>
            ) : (
              <div className="space-y-4 pb-10">
                {history.map((item) => (
                  <div 
                    key={item.timestamp} 
                    onClick={() => { setCurrentProduct(item); setActiveTab('result'); setImageError(false); }}
                    className="flex items-center gap-4 p-4.5 bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-lg transition-all active:scale-[0.98] cursor-pointer group"
                  >
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 overflow-hidden shrink-0 border border-slate-100 group-hover:scale-105 transition-transform">
                      {item.image_url ? <img src={item.image_url} alt="" className="w-full h-full object-cover" /> : <Package className="w-8 h-8 opacity-40" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-[#6C4DFF]/5 text-[#6C4DFF] text-[9px] font-black uppercase tracking-widest rounded-md">{item.category}</span>
                        <span className="text-[10px] text-slate-300 font-bold uppercase">{new Date(item.timestamp).toLocaleDateString()}</span>
                      </div>
                      <h4 className="font-bold text-slate-900 truncate leading-tight group-hover:text-[#6C4DFF] transition-colors">{item.product_name}</h4>
                      <p className="text-[11px] text-slate-400 font-bold uppercase tracking-tight">{item.brand}</p>
                    </div>
                    <div className="text-[#6C4DFF] font-black text-sm pr-1">
                      ₹{item.user_price || item.suggested_price_min || '--'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'result' && currentProduct && (
          <div className="space-y-6 animate-in slide-in-from-bottom-6 duration-600">
            {/* Main Product Card */}
            <div className="bg-white rounded-[3rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100 space-y-8">
              <div className="aspect-square bg-[#F8FAFF] rounded-[2.5rem] flex items-center justify-center relative overflow-hidden group border border-slate-50">
                {currentProduct.image_url && !imageError ? (
                  <img 
                    src={currentProduct.image_url} 
                    alt={currentProduct.product_name} 
                    className="w-full h-full object-contain p-8 group-hover:scale-110 transition-transform duration-700" 
                    onError={() => setImageError(true)} 
                  />
                ) : (
                  <div className="flex flex-col items-center text-slate-200">
                    <Package className="w-24 h-24" />
                    <p className="text-[11px] font-black tracking-[0.2em] uppercase mt-4 text-slate-300">No Product Image</p>
                  </div>
                )}
                <button 
                  onClick={() => setIsManualAdding(true)}
                  className="absolute top-5 right-5 p-3.5 bg-white/95 backdrop-blur shadow-xl rounded-[1.25rem] text-slate-700 hover:text-[#6C4DFF] transition-all active:scale-90"
                >
                  <PencilLine className="w-5 h-5" />
                </button>
              </div>

              <div className="text-center space-y-3">
                <div className="inline-flex px-4 py-1.5 bg-[#6C4DFF]/5 text-[#6C4DFF] text-[10px] font-black tracking-widest uppercase rounded-full border border-[#6C4DFF]/10">
                  {currentProduct.category}
                </div>
                <h2 className="text-2xl font-black text-slate-900 leading-tight">{currentProduct.product_name}</h2>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">{currentProduct.brand}</p>
              </div>

              {/* Pricing Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Market Estimate</p>
                  <div className="flex items-center gap-1 text-slate-900 font-black text-xl">
                    <IndianRupee className="w-4 h-4" />
                    <span>{currentProduct.suggested_price_min || '--'}</span>
                  </div>
                </div>
                <div className="bg-[#6C4DFF]/5 rounded-3xl p-5 border border-[#6C4DFF]/10 relative group overflow-hidden">
                  <p className="text-[10px] font-black text-[#6C4DFF] uppercase tracking-widest mb-1.5">Your Price</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-[#6C4DFF] font-black text-xl">
                      <IndianRupee className="w-4 h-4" />
                      <span>{currentProduct.user_price || '--'}</span>
                    </div>
                    {!editingPrice ? (
                      <button 
                        onClick={() => { setTempPrice(String(currentProduct.user_price || '')); setEditingPrice(true); }}
                        className="p-2 bg-white rounded-xl shadow-sm text-[#6C4DFF] transition-all hover:scale-110 active:scale-90"
                      >
                        <PlusCircle className="w-4 h-4" />
                      </button>
                    ) : (
                      <div className="flex gap-1 animate-in slide-in-from-right-2">
                        <input 
                          type="number"
                          autoFocus
                          value={tempPrice}
                          onChange={(e) => setTempPrice(e.target.value)}
                          className="w-16 px-2 py-1 bg-white rounded-lg border border-[#6C4DFF] font-black text-xs focus:outline-none"
                        />
                        <button onClick={updatePrice} className="p-1 bg-[#6C4DFF] text-white rounded-lg"><ArrowRight className="w-3.5 h-3.5" /></button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-1">
                  <div className="w-6 h-6 rounded-lg bg-[#6C4DFF]/10 flex items-center justify-center">
                    <Info className="w-3.5 h-3.5 text-[#6C4DFF]" />
                  </div>
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Product Insights</h4>
                </div>
                <div className="relative">
                  <div className="absolute left-0 top-0 w-1 h-full bg-[#6C4DFF] rounded-full opacity-20"></div>
                  <p className="pl-6 text-sm text-slate-600 leading-relaxed font-medium">
                    {currentProduct.description || "Detailed technical description not available for this specific item."}
                  </p>
                </div>
              </div>

              {/* Grounding Sources - MANDATORY REQUIREMENT */}
              {sources.length > 0 && (
                <div className="space-y-4 pt-4 border-t border-slate-50">
                  <div className="flex items-center gap-2 px-1">
                    <div className="w-6 h-6 rounded-lg bg-green-50 flex items-center justify-center">
                      <Globe className="w-3.5 h-3.5 text-green-600" />
                    </div>
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Verified Web Sources</h4>
                  </div>
                  <div className="space-y-2">
                    {sources.map((source, idx) => (
                      <a 
                        key={idx}
                        href={source.web?.uri || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-white hover:shadow-md hover:border-[#6C4DFF]/20 transition-all group"
                      >
                        <div className="flex-1 min-w-0 pr-4">
                          <p className="text-[11px] font-black text-slate-900 truncate group-hover:text-[#6C4DFF] transition-colors">
                            {source.web?.title || 'External Verification Source'}
                          </p>
                          <p className="text-[9px] text-slate-400 font-bold truncate mt-0.5">
                            {source.web?.uri}
                          </p>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#6C4DFF] transition-colors shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* AI Assistant Chat */}
            <ChatBot product={currentProduct} />
            
            <div className="text-center py-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full">
                <ScanLine className="w-3 h-3 text-slate-400" />
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Barcode: {currentProduct.barcode}</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Navigation */}
      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-[360px] bg-white/80 backdrop-blur-2xl border border-slate-100 px-8 py-5 flex items-center justify-between rounded-[3rem] shadow-2xl shadow-[#6C4DFF]/15 z-40">
        <button 
          onClick={() => { setLookupError(null); setActiveTab('home'); }} 
          className={`relative flex flex-col items-center gap-1 transition-all ${activeTab === 'home' ? 'text-[#6C4DFF] scale-110' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Home className="w-6 h-6" />
          {activeTab === 'home' && <div className="absolute -bottom-1 w-1 h-1 bg-[#6C4DFF] rounded-full"></div>}
        </button>
        
        <button 
          onClick={() => { setIsScanning(true); }} 
          className="relative -top-12 w-18 h-18 bg-gradient-to-tr from-[#6C4DFF] to-[#8c74ff] text-white rounded-full shadow-2xl shadow-[#6C4DFF]/40 flex items-center justify-center border-4 border-[#F8FAFF] active:scale-90 transition-all group"
        >
          <Scan className="w-9 h-9 group-hover:scale-110 transition-transform" />
        </button>
        
        <button 
          onClick={() => { setLookupError(null); setActiveTab('history'); }} 
          className={`relative flex flex-col items-center gap-1 transition-all ${activeTab === 'history' ? 'text-[#6C4DFF] scale-110' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <HistoryIcon className="w-6 h-6" />
          {activeTab === 'history' && <div className="absolute -bottom-1 w-1 h-1 bg-[#6C4DFF] rounded-full"></div>}
        </button>
      </nav>

      {/* Modals & Loaders */}
      {isScanning && <BarcodeScanner onScan={handleLookup} onClose={() => setIsScanning(false)} />}
      
      {isManualAdding && (
        <ManualAddModal 
          onClose={() => setIsManualAdding(false)} 
          onSave={saveManualEntry}
          initialBarcode={manualBarcode}
          initialData={currentProduct}
        />
      )}

      {loading && (
        <div className="fixed inset-0 z-[100] bg-white/80 backdrop-blur-xl flex flex-col items-center justify-center gap-8 animate-in fade-in duration-500">
          <div className="relative">
            <div className="w-24 h-24 border-4 border-slate-100 border-t-[#6C4DFF] rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-14 h-14 bg-[#6C4DFF] rounded-3xl flex items-center justify-center shadow-xl shadow-[#6C4DFF]/30">
                <Search className="w-7 h-7 text-white animate-pulse" />
              </div>
            </div>
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Analyzing Product</h3>
            <p className="text-xs text-[#6C4DFF] font-black uppercase tracking-widest animate-pulse">Scanning Gemini Knowledge Base...</p>
          </div>
        </div>
      )}
    </div>
  );
}
