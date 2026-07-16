import React from 'react';
import { X, CheckCircle, Trash2, ShoppingCart, MessageSquare } from 'lucide-react';
import { Product } from '../types';

interface CompareModalProps {
  compareList: Product[];
  onClose: () => void;
  onRemoveFromCompare: (p: Product) => void;
  onAddToCart: (p: Product) => void;
}

export default function CompareModal({
  compareList,
  onClose,
  onRemoveFromCompare,
  onAddToCart
}: CompareModalProps) {
  
  const specKeys = [
    'Display',
    'Processor',
    'Camera',
    'Battery',
    'Storage',
    'OS'
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl p-6 sm:p-8 relative shadow-2xl border border-gray-100 flex flex-col">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-500 hover:text-gray-900"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="mb-6">
          <h3 className="font-display font-extrabold text-lg text-gray-950">Side-by-Side Specifications Comparison</h3>
          <p className="text-xs text-gray-500 font-sans mt-0.5">Evaluate up to 4 devices to make the most informed tech investment.</p>
        </div>

        {compareList.length === 0 ? (
          <div className="text-center py-10 text-gray-400 space-y-2">
            <p className="text-xs">You have no items added for comparison. Please close this modal and click the compare icon on any product card.</p>
            <button onClick={onClose} className="text-xs font-bold text-[#FF6B00] hover:underline">Return to Store</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-4 py-3 text-gray-400 w-1/4">Feature</th>
                  {compareList.map((p) => (
                    <th key={p.id} className="px-4 py-3 w-1/4 relative min-w-[180px]">
                      
                      {/* Delete spec column */}
                      <button
                        onClick={() => onRemoveFromCompare(p)}
                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                        title="Remove Column"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Product header info */}
                      <div className="space-y-2 pt-3">
                        <img src={p.images[0]} alt="" className="h-16 object-contain mx-auto" />
                        <div className="text-center">
                          <span className="text-[10px] font-bold font-mono text-[#FF6B00] uppercase">{p.brand}</span>
                          <h4 className="font-bold text-gray-900 line-clamp-2 leading-tight text-xs">{p.name}</h4>
                          <p className="font-mono font-bold text-[#111827] mt-1">GHS {p.price.toLocaleString()}</p>
                        </div>
                      </div>

                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-sans">
                
                {/* Category Spec */}
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-500">Classification</td>
                  {compareList.map((p) => (
                    <td key={p.id} className="px-4 py-3 font-medium text-gray-800">{p.category}</td>
                  ))}
                </tr>

                {/* Main Specs List */}
                {specKeys.map((key) => (
                  <tr key={key} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-semibold text-gray-500">{key}</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="px-4 py-3 text-gray-800 font-medium">
                        {p.specifications[key] || 'N/A'}
                      </td>
                    ))}
                  </tr>
                ))}

                {/* Rating Spec */}
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-500">Average Rating</td>
                  {compareList.map((p) => (
                    <td key={p.id} className="px-4 py-3 font-bold text-amber-500">
                      ★ {p.rating} / 5
                    </td>
                  ))}
                </tr>

                {/* Actions row */}
                <tr>
                  <td className="px-4 py-4 font-semibold text-gray-500">Purchase Actions</td>
                  {compareList.map((p) => (
                    <td key={p.id} className="px-4 py-4">
                      <div className="space-y-1.5">
                        <button
                          onClick={() => onAddToCart(p)}
                          className="w-full flex items-center justify-center space-x-1 bg-[#FF6B00] hover:bg-[#E05E00] text-white font-bold py-2 rounded-xl text-[10px]"
                        >
                          <ShoppingCart className="w-3 h-3" />
                          <span>Buy Now</span>
                        </button>
                        
                        <a
                          href={`https://wa.me/233245116789?text=Hello%20SwiftCom%20Electronics%20Accra,%20I%20am%20comparing%20the%20${encodeURIComponent(p.name)}%20and%20would%20like%20to%20place%20an%20order%20for%20GHS%20${p.price}!`}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full flex items-center justify-center space-x-1 border border-emerald-600 text-emerald-600 hover:bg-emerald-50 font-bold py-2 rounded-xl text-[10px]"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>WhatsApp Order</span>
                        </a>
                      </div>
                    </td>
                  ))}
                </tr>

              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}
