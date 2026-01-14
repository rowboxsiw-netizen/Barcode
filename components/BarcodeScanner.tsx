
import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Camera, X, ImageIcon, Info, ShieldCheck } from 'lucide-react';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ onScan, onClose }) => {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      { 
        fps: 15, 
        qrbox: { width: 280, height: 180 },
        aspectRatio: 1.0,
        rememberLastUsedCamera: true
      },
      /* verbose= */ false
    );

    scanner.render(
      (decodedText) => {
        scanner.clear();
        onScan(decodedText);
      },
      (err) => {
        // Ignored typical scanning retries
      }
    );

    return () => {
      scanner.clear().catch(e => console.error("Failed to clear scanner", e));
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="w-full max-w-sm bg-white rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#6C4DFF]/10 text-[#6C4DFF] rounded-xl">
              <Camera className="w-5 h-5" />
            </div>
            <h2 className="font-black text-slate-900 tracking-tight">Scan Barcode</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>
        
        <div id="reader" className="w-full aspect-square bg-slate-900 overflow-hidden"></div>
        
        <div className="p-8 text-center space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2 text-[#6C4DFF] font-bold text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>Request Camera Permissions</span>
            </div>
            <button className="flex items-center justify-center gap-2 w-full text-slate-500 hover:text-[#6C4DFF] transition-colors py-1">
              <ImageIcon className="w-4 h-4" />
              <span className="text-sm font-medium underline underline-offset-4 decoration-slate-200">Scan an Image File</span>
            </button>
          </div>
          
          <div className="pt-4 border-t border-slate-50 flex items-start gap-3 text-left">
            <Info className="w-4 h-4 text-slate-300 mt-0.5 shrink-0" />
            <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
              Align the barcode within the central frame to automatically identify the product.
            </p>
          </div>
          
          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-xs font-bold rounded-xl animate-bounce">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BarcodeScanner;
