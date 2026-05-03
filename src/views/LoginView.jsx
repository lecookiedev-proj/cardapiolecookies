import React, { useState } from 'react';
import { UserCircle } from 'lucide-react';
import { useAppContext } from '../app/AppContext';

export function LoginView() {
  const { handleLogin } = useAppContext();
  const [pin, setPin] = useState('');

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-sm w-full border border-gray-100">
        <div className="text-center mb-6">
          <UserCircle size={48} className="mx-auto text-[#8E514B] mb-2" />
          <h2 className="text-2xl font-serif font-bold text-[#4A2C2A]">Acesso Restrito</h2>
          <p className="text-sm text-gray-500">Insira seu PIN de acesso</p>
        </div>
        <input
          type="password"
          maxLength="4"
          placeholder="****"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          className="w-full text-center text-3xl tracking-[1em] p-4 rounded-xl border-2 border-gray-200 focus:border-[#8E514B] outline-none mb-6"
        />
        <button onClick={() => handleLogin(pin)} className="w-full bg-[#8E514B] text-white py-3 rounded-xl font-bold">
          Entrar
        </button>
        <div className="mt-6 text-xs text-gray-400 text-center space-y-1">
          <p>Dicas de acesso (Fase 1):</p>
          <p>Atendente: 1234 | Cozinha: 2222 | Admin: 9999</p>
        </div>
      </div>
    </div>
  );
}

