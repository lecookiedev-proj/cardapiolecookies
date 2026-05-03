import React from 'react';
import { Smartphone } from 'lucide-react';
import { AppProvider, useAppContext } from './AppContext';
import { CartDrawer } from '../components/CartDrawer';
import { Header } from '../components/Header';
import { ReceiptModal } from '../components/ReceiptModal';
import { VariantModal } from '../components/VariantModal';
import { AdminView } from '../views/AdminView';
import { AttendantView } from '../views/AttendantView';
import { CustomerMenu } from '../views/CustomerMenu';
import { KitchenView } from '../views/KitchenView';
import { LoginView } from '../views/LoginView';
import { STORE_INFO } from '../domain/storeInfo';

function AppInner() {
  const { view, setView, setCheckoutStep } = useAppContext();

  return (
    <div className="min-h-screen bg-[#FDFBF7] font-sans text-gray-800">
      <style>{`
        .hide-scroll::-webkit-scrollbar { display: none; }
        .hide-scroll { -ms-overflow-style: none; scrollbar-width: none; }

        @media print {
          body * { visibility: hidden; }
          #receipt-print, #receipt-print * { visibility: visible; }
          #receipt-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 80mm;
            margin: 0;
            padding: 0;
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>

      <Header />

      <main>
        {view === 'customer' && <CustomerMenu />}
        {view === 'login' && <LoginView />}
        {view === 'admin' && <AdminView />}
        {view === 'kitchen' && <KitchenView />}
        {view === 'attendant' && <AttendantView />}
      </main>

      {view === 'customer' && <CartDrawer />}
      <ReceiptModal />
      <VariantModal />

      {view === 'customer' && (
        <footer className="bg-[#4A2C2A] text-[#D4A373] py-8 text-center mt-12 rounded-t-[2rem]">
          <p className="font-serif font-bold text-xl mb-2">{STORE_INFO.name}</p>
          <p className="text-sm opacity-80 mb-6">{STORE_INFO.address}</p>
          <button onClick={() => { setView('login'); setCheckoutStep(0); }} className="text-xs uppercase tracking-widest border border-[#D4A373]/30 px-4 py-2 rounded-full hover:bg-[#D4A373]/10 transition">
            Acesso Restrito (Staff)
          </button>
        </footer>
      )}

      {view === 'customer' && (
        <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-30">
          <a href="https://www.instagram.com/lecookies_mcz/" target="_blank" rel="noopener noreferrer" className="bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 text-white p-3 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
            </svg>
          </a>
          <a href="https://api.whatsapp.com/send?phone=5582999560909&text=Quero+LeCookie%21&utm_source=ig&utm_medium=social&utm_content=link_in_bio" target="_blank" rel="noopener noreferrer" className="bg-green-500 text-white p-3 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center">
            <Smartphone size={24} />
          </a>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}

