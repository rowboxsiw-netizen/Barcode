
import React, { useState, useRef } from 'react';
import { X, Package, Tag, IndianRupee, Barcode, Save, Layers, Upload, Trash2, ImageIcon } from 'lucide-react';
import { ProductInfo } from '../types.ts';

interface ManualAddModalProps {
  onClose: () => void;
  onSave: (product: ProductInfo) => void;
  initialBarcode?: string;
  initialData?: ProductInfo | null;
}

const CATEGORIES = [
  'Electronics', 'Groceries', 'Clothing', 'Home & Kitchen', 
  'Personal Care', 'Beverages', 'Toys', 'Books', 'General'
];

const ManualAddModal: React.FC<ManualAddModalProps> = ({ onClose, onSave, initialBarcode = '', initialData = null }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Partial<ProductInfo>>({
    barcode: initialData?.barcode || initialBarcode,
    product_name: initialData?.product_name || '',
    brand: initialData?.brand || '',
    category: initialData?.category || 'General',
    user_price: initialData?.user_price || initialData?.suggested_price_min || '',
    description: initialData?.description || '',
    image_url: initialData?.image_url || ''
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image_url: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setFormData(prev => ({ ...prev, image_url: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.product_name || !formData.barcode) return;
    
    onSave({
      ...initialData,
      barcode: formData.barcode!,
      product_name: formData.product_name!,
      brand: formData.brand || 'Generic',
      category: formData.category || 'General',
      suggested_price_min: initialData?.suggested_price_min || formData.user_price || null,
      suggested_price_max: initialData?.suggested_price_max || formData.user_price || null,
      user_price: formData.user_price || null,
      description: formData.description || '',
      image_url: formData.image_url
    });
  };

  const isEditing = !!initialData;

  return (
    <div className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-400">
        <div className="p-6 border-b flex justify-between items-center bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#6C4DFF]/10 text-[#6C4DFF] rounded-xl">
              <Package className="w-5 h-5" />
            </div>
            <h2 className="font-black text-slate-900 tracking-tight">
              {isEditing ? 'Edit Details' : 'Add Manually'}
            </h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[85vh] overflow-y-auto pb-10">
          {/* Image Upload */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Product Visual</label>
            <div className="flex items-center gap-4">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-28 h-28 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:border-[#6C4DFF] hover:bg-[#6C4DFF]/5 transition-all overflow-hidden group relative shrink-0"
              >
                {formData.image_url ? (
                  <>
                    <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-[#6C4DFF]/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Upload className="w-8 h-8 text-white" />
                    </div>
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-8 h-8 text-slate-200 mb-1" />
                    <span className="text-[9px] text-slate-400 font-black">BROWSE</span>
                  </>
                )}
              </div>
              <div className="flex-1 space-y-2">
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3 px-4 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 hover:border-[#6C4DFF] hover:text-[#6C4DFF] transition-all flex items-center justify-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Select Image
                </button>
                {formData.image_url && (
                  <button 
                    type="button"
                    onClick={clearImage}
                    className="w-full py-3 px-4 bg-red-50 text-red-600 rounded-2xl text-xs font-bold hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear
                  </button>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Barcode</label>
              <input
                required
                disabled={isEditing}
                type="text"
                value={formData.barcode}
                onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                placeholder="000000000000"
                className={`w-full px-5 py-4 rounded-2xl border-2 focus:ring-4 focus:ring-[#6C4DFF]/10 focus:outline-none transition-all font-mono text-sm ${isEditing ? 'bg-slate-50 border-slate-100 text-slate-400' : 'bg-white border-slate-100 focus:border-[#6C4DFF]'}`}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Product Name</label>
              <input
                required
                type="text"
                value={formData.product_name}
                onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                placeholder="Item identifier..."
                className="w-full px-5 py-4 bg-white border-2 border-slate-100 rounded-2xl focus:border-[#6C4DFF] focus:ring-4 focus:ring-[#6C4DFF]/10 focus:outline-none transition-all text-sm font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Brand</label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  placeholder="Company..."
                  className="w-full px-5 py-4 bg-white border-2 border-slate-100 rounded-2xl focus:border-[#6C4DFF] focus:ring-4 focus:ring-[#6C4DFF]/10 focus:outline-none transition-all text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Price (₹)</label>
                <input
                  type="number"
                  value={formData.user_price}
                  onChange={(e) => setFormData({ ...formData, user_price: e.target.value })}
                  placeholder="0.00"
                  className="w-full px-5 py-4 bg-white border-2 border-slate-100 rounded-2xl focus:border-[#6C4DFF] focus:ring-4 focus:ring-[#6C4DFF]/10 focus:outline-none transition-all text-sm font-black"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 text-center">Category</label>
              <div className="flex flex-wrap gap-2 pt-1">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFormData({ ...formData, category: cat })}
                    className={`px-4 py-2 rounded-full text-[11px] font-bold transition-all border ${formData.category === cat ? 'bg-[#6C4DFF] text-white border-[#6C4DFF] shadow-lg shadow-[#6C4DFF]/20 scale-105' : 'bg-white text-slate-500 border-slate-100 hover:border-slate-300'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Short Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Highlights, usage, notes..."
                className="w-full px-5 py-4 bg-white border-2 border-slate-100 rounded-2xl focus:border-[#6C4DFF] focus:ring-4 focus:ring-[#6C4DFF]/10 focus:outline-none transition-all text-sm h-28 resize-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-5 bg-[#6C4DFF] text-white rounded-[2rem] font-black text-sm tracking-widest uppercase flex items-center justify-center gap-3 hover:bg-[#5b3fff] active:scale-95 transition-all shadow-xl shadow-[#6C4DFF]/30 mt-4"
          >
            <Save className="w-5 h-5" />
            {isEditing ? 'Confirm Changes' : 'Save To Collection'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ManualAddModal;
