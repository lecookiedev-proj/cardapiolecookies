import React from 'react';
import { X } from 'lucide-react';
import { useAppContext } from '../app/AppContext';

export function VariantModal() {
  const { variantModalProduct, setVariantModalProduct, addToCart } = useAppContext();
  const fallbackImg = '/assets/product-placeholder.svg';

  if (!variantModalProduct) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-5 border-b flex justify-between items-center">
          <h3 className="font-bold text-lg text-gray-800">Escolha a Opção</h3>
          <button onClick={() => setVariantModalProduct(null)} className="text-gray-400 hover:bg-gray-100 p-1 rounded-full">
            <X size={20} />
          </button>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <img
              src={variantModalProduct.img || fallbackImg}
              alt={variantModalProduct.name}
              className="w-12 h-12 rounded object-cover"
              onError={(e) => {
                e.currentTarget.src = fallbackImg;
              }}
            />
            <p className="font-medium text-sm leading-tight">{variantModalProduct.name}</p>
          </div>
          <div className="space-y-2">
            {variantModalProduct.variants.map((v, i) => (
              <button
                key={i}
                onClick={() => { addToCart(variantModalProduct, v); setVariantModalProduct(null); }}
                className="w-full flex justify-between items-center p-3 border rounded-xl hover:border-[#8E514B] hover:bg-[#8E514B]/5 transition-colors text-left"
              >
                <span className="font-medium">{v.name}</span>
                <span className="font-bold text-[#8E514B]">R$ {Number(v.price).toFixed(2)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

