import React from 'react';
import { LogOut, ShoppingBag } from 'lucide-react';
import { useAppContext } from '../app/AppContext';

export function Header() {
  const { view, setView, setCheckoutStep, cart, currentUser, logout, setIsCartOpen } = useAppContext();

  return (
    <header className="sticky top-0 z-40 bg-[#FDFBF7]/90 backdrop-blur-md border-b border-[#4A2C2A]/10 px-4 py-3 flex justify-between items-center shadow-sm">
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setView('customer'); setCheckoutStep(0); }}>
        <img
          src="/assets/logo/logo/logo_le_cookie.png"
          alt="Le Cookies"
          className="w-8 h-8 rounded-full object-cover"
          onError={(e) => {
            e.currentTarget.src = '/assets/logo/logo_le_cookie.png';
          }}
        />
        <h1 className="text-xl font-serif font-bold text-[#4A2C2A] tracking-tight">Le Cookies</h1>
      </div>

      <div className="flex items-center gap-4">
        {view === 'customer' && (
          <button onClick={() => setIsCartOpen(true)} className="relative p-2 text-[#4A2C2A] hover:bg-[#4A2C2A]/5 rounded-full transition-colors">
            <ShoppingBag size={24} />
            {cart.length > 0 && (
              <span className="absolute top-0 right-0 bg-[#D4A373] text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full animate-pulse">
                {cart.reduce((acc, item) => acc + item.qty, 0)}
              </span>
            )}
          </button>
        )}
        {currentUser && (
          <button onClick={logout} className="flex items-center gap-2 text-sm font-medium text-rose-600 bg-rose-50 px-3 py-1.5 rounded-full">
            <LogOut size={16} /> Sair
          </button>
        )}
      </div>
    </header>
  );
}

