import React, { useRef } from 'react';
import { MapPin, Plus } from 'lucide-react';
import { useAppContext } from '../app/AppContext';
import { STORE_INFO } from '../domain/storeInfo';

export function CustomerMenu() {
  const { categories, products, handleProductClick } = useAppContext();
  const navRef = useRef(null);
  const fallbackImg = '/assets/product-placeholder.svg';

  const activeCategories = categories.filter((cat) => products.some((p) => p.category === cat));

  const scrollToCategory = (cat) => {
    const element = document.getElementById(`category-${cat}`);
    if (element) {
      const headerHeight = document.querySelector('header')?.offsetHeight || 0;
      const navHeight = navRef.current?.offsetHeight || 0;
      const headerOffset = headerHeight + navHeight + 16;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  return (
    <div className="pb-36 md:pb-24 max-w-5xl mx-auto">
      <div className="bg-[#4A2C2A] text-[#FDFBF7] p-8 md:p-12 rounded-b-[2rem] shadow-xl text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-25 bg-[url('/assets/hero-bg.svg')] bg-cover bg-center"></div>
        <div className="relative z-10">
          <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">Os melhores cookies de Maceió</h2>
          <p className="text-lg md:text-xl text-[#D4A373] max-w-lg mx-auto mb-6">Massa artesanal, chocolate belga e muito recheio. Peça agora e receba em casa.</p>
          <div className="inline-flex items-center gap-2 bg-[#FDFBF7] text-[#4A2C2A] px-4 py-2 rounded-full text-sm font-semibold shadow-md">
            <MapPin size={16} /> {STORE_INFO.address}
          </div>
        </div>
      </div>

      <div ref={navRef} className="sticky top-[56px] md:top-[60px] z-30 bg-[#FDFBF7]/95 backdrop-blur-md border-b border-gray-200 py-3 px-4 shadow-sm">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:flex md:gap-3 md:overflow-x-auto md:hide-scroll">
          {activeCategories.map((cat) => (
            <button
              key={`nav-${cat}`}
              onClick={() => scrollToCategory(cat)}
              className="w-full px-4 py-2 bg-white border border-[#D4A373]/40 rounded-full text-sm font-bold text-[#4A2C2A] hover:bg-[#4A2C2A] hover:text-white transition-all shadow-sm active:scale-95 md:w-auto md:px-5 md:whitespace-nowrap"
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 mt-6">
        {activeCategories.map((cat) => (
          <div key={cat} id={`category-${cat}`} className="mb-10 pt-4 scroll-mt-32">
            <h3 className="text-2xl font-serif font-bold text-[#4A2C2A] mb-6 border-b-2 border-[#D4A373]/30 pb-2 inline-block">{cat}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products
                .filter((p) => p.category === cat)
                .map((product) => (
                  <div key={product.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 overflow-hidden flex flex-col">
                    <img
                      src={product.img || fallbackImg}
                      alt={product.name}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        e.currentTarget.src = fallbackImg;
                      }}
                    />
                    <div className="p-5 flex flex-col flex-grow">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="text-lg font-bold text-gray-800 leading-tight pr-2">{product.name}</h4>
                        <div className="text-right shrink-0">
                          {product.variants && product.variants.length > 1 && (
                            <span className="text-xs text-gray-500 block -mb-1">A partir de</span>
                          )}
                          <span className="font-bold text-[#8E514B]">R$ {product.price.toFixed(2)}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 mb-4 flex-grow">{product.desc}</p>
                      <button
                        onClick={() => handleProductClick(product)}
                        disabled={product.stock <= 0}
                        className={`w-full py-3 rounded-xl font-medium transition-colors flex justify-center items-center gap-2 shadow-sm ${product.stock > 0 ? 'bg-[#4A2C2A] hover:bg-[#3A2220] text-white' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                      >
                        <Plus size={18} /> {product.stock > 0 ? 'Adicionar' : 'Esgotado'}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

