import React, { useState } from 'react';
import { Banknote, CheckCircle2, Clock, CreditCard, MapPin, Minus, Plus, ShoppingBag, Smartphone, Store, X } from 'lucide-react';
import { useAppContext } from '../app/AppContext';
import { LocationService } from '../services/locationService';
import { CepService } from '../services/cepService';

export function AttendantView() {
  const { products, cart, updateQty, handleProductClick, cartTotal, orders, handleCheckout } = useAppContext();
  const fallbackImg = '/assets/product-placeholder.svg';

  const [attendantTab, setAttendantTab] = useState('pdv');
  const [orderType, setOrderType] = useState('presencial');
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '', cep: '', address: '' });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [isLookingUpCep, setIsLookingUpCep] = useState(false);
  const [cepError, setCepError] = useState('');

  const [isCashOpen, setIsCashOpen] = useState(false);
  const [cashNeedsChange, setCashNeedsChange] = useState(false);
  const [cashPaidAmount, setCashPaidAmount] = useState('');

  const handleAttendantCheckout = (paymentMethod, cash) => {
    if (orderType === 'delivery' && (!customerInfo.name || !customerInfo.address)) {
      alert('Para Delivery, preencha pelo menos Nome e Endereço do cliente.');
      return;
    }
    handleCheckout({
      type: orderType,
      payment: paymentMethod,
      customer: customerInfo,
      cash: paymentMethod === 'dinheiro' ? cash : null
    });
    setCustomerInfo({ name: '', phone: '', cep: '', address: '' });
    setOrderType('presencial');
  };

  const handleLookupCep = async () => {
    setCepError('');
    setIsLookingUpCep(true);
    try {
      const result = await CepService.lookup(customerInfo.cep);
      setCustomerInfo((prev) => ({
        ...prev,
        cep: result.cep,
        address: prev.address || result.formatted
      }));
    } catch (err) {
      setCepError(err?.message || 'Não foi possível consultar o CEP.');
    } finally {
      setIsLookingUpCep(false);
    }
  };

  const totalDue = cartTotal + (orderType === 'delivery' ? 8 : 0);
  const cashPaidNumber = Number(String(cashPaidAmount || '').replace(',', '.'));
  const cashChange = Math.max(0, cashPaidNumber - totalDue);
  const cashIsValid = !cashNeedsChange || (Number.isFinite(cashPaidNumber) && cashPaidNumber >= totalDue);

  const activeOrders = orders.filter((o) => o.status !== 'Finalizado' && o.status !== 'Cancelado');

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-100">
      <div className="bg-white p-4 border-b flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center shadow-sm z-20 shrink-0">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 flex items-center gap-2">
          <Store size={24} className="text-[#8E514B]" /> Painel do Atendente
        </h2>
        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg overflow-x-auto">
          <button onClick={() => setAttendantTab('pdv')} className={`px-4 py-2 rounded-md font-bold text-sm transition-colors whitespace-nowrap ${attendantTab === 'pdv' ? 'bg-[#8E514B] text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}>Novo Pedido (PDV)</button>
          <button onClick={() => setAttendantTab('orders')} className={`px-4 py-2 rounded-md font-bold text-sm transition-colors flex items-center gap-2 whitespace-nowrap ${attendantTab === 'orders' ? 'bg-[#8E514B] text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}>
            Acompanhar Pedidos
            {activeOrders.length > 0 && <span className="bg-rose-500 text-white text-xs px-2 py-0.5 rounded-full">{activeOrders.length}</span>}
          </button>
        </div>
      </div>

      {attendantTab === 'pdv' ? (
        <div className="flex flex-1 overflow-hidden relative">
          <div className="w-full md:w-2/3 p-4 md:p-6 overflow-y-auto pb-28 md:pb-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4">
              {products.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleProductClick(p)}
                  disabled={p.stock <= 0}
                  aria-label={`${p.stock > 0 ? 'Adicionar' : 'Esgotado'}: ${p.name}. Preço R$ ${Number(p.price).toFixed(2)}`}
                  className={`bg-white p-4 rounded-xl shadow-sm border border-gray-200 transition flex flex-col h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E514B] focus-visible:ring-offset-2 active:scale-95 ${p.stock > 0 ? 'cursor-pointer hover:border-[#8E514B]' : 'opacity-60 cursor-not-allowed'}`}
                >
                  <div className="h-24 bg-gray-100 rounded-lg mb-3 overflow-hidden shrink-0">
                    <img
                      src={p.img || fallbackImg}
                      alt={p.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = fallbackImg;
                      }}
                    />
                  </div>
                  <div className="flex flex-col flex-1 justify-between">
                    <h4 className="font-bold text-sm leading-tight mb-1 text-gray-800 line-clamp-2">{p.name}</h4>
                    <div>
                      {p.variants && p.variants.length > 1 && <span className="text-[10px] text-gray-500 block">A partir de</span>}
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[#8E514B] font-bold">R$ {Number(p.price).toFixed(2)}</p>
                        {p.stock <= 0 && <span className="text-[10px] font-black text-rose-700 bg-rose-50 border border-rose-200 px-2 py-1 rounded-full">Esgotado</span>}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="hidden md:flex w-1/3 bg-white border-l border-gray-200 flex-col shadow-xl z-10 shrink-0 min-w-[320px]">
            <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Store size={20} /> Resumo Balcão
              </h3>
              {cart.length > 0 && <span className="bg-[#8E514B] text-white px-2 py-1 rounded text-xs font-bold">{cart.reduce((a, b) => a + b.qty, 0)} itens</span>}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.map((item) => (
                <div key={item.cartItemId} className="flex justify-between items-center border-b pb-2">
                  <div className="flex-1 pr-2">
                    <p className="font-medium text-sm leading-tight">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      R$ {Number(item.price).toFixed(2)} un {item.variantName !== 'Unidade' ? `(${item.variantName})` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1 shrink-0">
                    <button onClick={() => updateQty(item.cartItemId, -1)} className="p-1 text-gray-600 hover:bg-gray-200 rounded">
                      <Minus size={14} />
                    </button>
                    <span className="font-bold w-4 text-center text-sm">{item.qty}</span>
                    <button onClick={() => updateQty(item.cartItemId, 1)} className="p-1 text-gray-600 hover:bg-gray-200 rounded">
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}
              {cart.length === 0 && <p className="text-gray-400 text-center mt-10">Nenhum item selecionado.</p>}
            </div>

            <div className="p-4 bg-gray-50 border-t flex flex-col gap-4">
              <div className="flex gap-1 bg-gray-200 p-1 rounded-lg">
                <button onClick={() => setOrderType('presencial')} className={`flex-1 py-1.5 text-xs font-bold rounded uppercase tracking-wider ${orderType === 'presencial' ? 'bg-white shadow text-[#4A2C2A]' : 'text-gray-500 hover:text-gray-700'}`}>Balcão</button>
                <button onClick={() => setOrderType('delivery')} className={`flex-1 py-1.5 text-xs font-bold rounded uppercase tracking-wider flex items-center justify-center gap-1 ${orderType === 'delivery' ? 'bg-white shadow text-[#4A2C2A]' : 'text-gray-500 hover:text-gray-700'}`}>
                  <Smartphone size={12} /> Delivery WHATS
                </button>
              </div>

              {orderType === 'delivery' && (
                <div className="space-y-2">
                  <input type="text" placeholder="Nome do Cliente" className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-[#8E514B] outline-none" value={customerInfo.name} onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })} />
                  <input type="text" placeholder="Telefone / WhatsApp" className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-[#8E514B] outline-none" value={customerInfo.phone} onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })} />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="CEP"
                      className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-[#8E514B] outline-none"
                      value={customerInfo.cep}
                      onChange={(e) => {
                        const normalized = CepService.normalize(e.target.value);
                        setCustomerInfo((prev) => ({ ...prev, cep: normalized }));
                      }}
                      onBlur={() => {
                        if (!customerInfo.cep) return;
                        if (customerInfo.cep.length === 8) handleLookupCep();
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleLookupCep}
                      disabled={isLookingUpCep || customerInfo.cep.length !== 8}
                      className="px-3 rounded border border-gray-300 bg-white font-bold text-xs text-[#4A2C2A] hover:bg-gray-50 disabled:opacity-60 whitespace-nowrap"
                    >
                      {isLookingUpCep ? 'Buscando...' : 'Buscar CEP'}
                    </button>
                  </div>
                  {cepError && <p className="text-xs text-rose-600 font-bold">{cepError}</p>}
                  <button
                    type="button"
                    onClick={async () => {
                      setLocationError('');
                      setIsLocating(true);
                      try {
                        const { coords, address } = await LocationService.getAddressFromCurrentLocation();
                        const coordsText = `(${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)})`;
                        setCustomerInfo((prev) => ({
                          ...prev,
                          address: prev.address || (address ? `${address}\n${coordsText}` : coordsText)
                        }));
                      } catch (err) {
                        setLocationError(err?.message || 'Não foi possível usar a localização.');
                      } finally {
                        setIsLocating(false);
                      }
                    }}
                    disabled={isLocating}
                    className="w-full p-2 text-sm rounded border border-gray-300 bg-white font-bold text-[#4A2C2A] hover:bg-gray-50 disabled:opacity-60"
                  >
                    {isLocating ? 'Obtendo localização...' : 'Usar localização'}
                  </button>
                  {locationError && <p className="text-xs text-rose-600 font-bold">{locationError}</p>}
                  <textarea placeholder="Endereço Completo (Rua, Número, Bairro)" rows="2" className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-[#8E514B] outline-none" value={customerInfo.address} onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}></textarea>
                </div>
              )}

              {orderType === 'presencial' && (
                <div>
                  <input type="text" placeholder="Nome do Cliente (Opcional)" className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-[#8E514B] outline-none" value={customerInfo.name} onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })} />
                </div>
              )}

              <div className="flex justify-between items-end border-t pt-2">
                <span className="text-gray-500 font-medium text-sm">Total a pagar:</span>
                <span className="text-2xl font-black text-[#4A2C2A]">R$ {totalDue.toFixed(2)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => handleAttendantCheckout('pix')} disabled={cart.length === 0} className="bg-teal-600 text-white p-2.5 rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-teal-700 transition-colors text-sm">
                  <Smartphone size={16} /> PIX
                </button>
                <button
                  onClick={() => {
                    setIsCashOpen(true);
                    setCashNeedsChange(false);
                    setCashPaidAmount('');
                  }}
                  disabled={cart.length === 0}
                  className="bg-green-600 text-white p-2.5 rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-green-700 transition-colors text-sm"
                >
                  <Banknote size={16} /> Dinheiro
                </button>
                <button onClick={() => handleAttendantCheckout('credito')} disabled={cart.length === 0} className="bg-blue-600 text-white p-2.5 rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-blue-700 transition-colors text-sm">
                  <CreditCard size={16} /> Crédito
                </button>
                <button onClick={() => handleAttendantCheckout('debito')} disabled={cart.length === 0} className="bg-blue-500 text-white p-2.5 rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-blue-600 transition-colors text-sm">
                  <CreditCard size={16} /> Débito
                </button>
              </div>
            </div>
          </div>

          <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wide">Total</p>
                <p className="text-lg font-black text-[#4A2C2A] truncate">R$ {(cartTotal + (orderType === 'delivery' ? 8 : 0)).toFixed(2)}</p>
              </div>
              <button
                onClick={() => setIsCartOpen(true)}
                className="flex items-center gap-2 bg-[#8E514B] text-white px-4 py-3 rounded-xl font-bold shadow-sm active:scale-95"
              >
                <ShoppingBag size={18} />
                Carrinho
                {cart.length > 0 && (
                  <span className="ml-1 bg-white/20 px-2 py-0.5 rounded-full text-xs font-black">
                    {cart.reduce((acc, item) => acc + item.qty, 0)}
                  </span>
                )}
              </button>
            </div>
          </div>

          {isCartOpen && (
            <div className="md:hidden fixed inset-0 z-[60]">
              <div className="absolute inset-0 bg-black/50" onClick={() => setIsCartOpen(false)}></div>
              <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl max-h-[85vh] flex flex-col">
                <div className="p-4 border-b flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-800">Carrinho / Pagamento</p>
                    <p className="text-xs text-gray-500">{cart.reduce((acc, item) => acc + item.qty, 0)} itens</p>
                  </div>
                  <button onClick={() => setIsCartOpen(false)} className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div key={item.cartItemId} className="flex justify-between items-center border-b pb-2">
                        <div className="flex-1 pr-2">
                          <p className="font-medium text-sm leading-tight text-gray-800">{item.name}</p>
                          <p className="text-xs text-gray-500">
                            R$ {Number(item.price).toFixed(2)} un {item.variantName !== 'Unidade' ? `(${item.variantName})` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1 shrink-0">
                          <button onClick={() => updateQty(item.cartItemId, -1)} className="p-1 text-gray-600 hover:bg-gray-200 rounded">
                            <Minus size={14} />
                          </button>
                          <span className="font-bold w-4 text-center text-sm">{item.qty}</span>
                          <button onClick={() => updateQty(item.cartItemId, 1)} className="p-1 text-gray-600 hover:bg-gray-200 rounded">
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {cart.length === 0 && <p className="text-gray-400 text-center py-8">Nenhum item selecionado.</p>}
                  </div>

                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                    <div className="flex gap-1 bg-gray-200 p-1 rounded-lg">
                      <button onClick={() => setOrderType('presencial')} className={`flex-1 py-2 text-xs font-bold rounded uppercase tracking-wider ${orderType === 'presencial' ? 'bg-white shadow text-[#4A2C2A]' : 'text-gray-500 hover:text-gray-700'}`}>Balcão</button>
                      <button onClick={() => setOrderType('delivery')} className={`flex-1 py-2 text-xs font-bold rounded uppercase tracking-wider flex items-center justify-center gap-1 ${orderType === 'delivery' ? 'bg-white shadow text-[#4A2C2A]' : 'text-gray-500 hover:text-gray-700'}`}>
                        <Smartphone size={12} /> Delivery
                      </button>
                    </div>

                    {orderType === 'delivery' ? (
                      <div className="space-y-2">
                        <input type="text" placeholder="Nome do Cliente" className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-[#8E514B] outline-none" value={customerInfo.name} onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })} />
                        <input type="text" placeholder="Telefone / WhatsApp" className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-[#8E514B] outline-none" value={customerInfo.phone} onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })} />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            placeholder="CEP"
                            className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-[#8E514B] outline-none"
                            value={customerInfo.cep}
                            onChange={(e) => {
                              const normalized = CepService.normalize(e.target.value);
                              setCustomerInfo((prev) => ({ ...prev, cep: normalized }));
                            }}
                            onBlur={() => {
                              if (!customerInfo.cep) return;
                              if (customerInfo.cep.length === 8) handleLookupCep();
                            }}
                          />
                          <button
                            type="button"
                            onClick={handleLookupCep}
                            disabled={isLookingUpCep || customerInfo.cep.length !== 8}
                            className="px-3 rounded border border-gray-300 bg-white font-bold text-xs text-[#4A2C2A] hover:bg-gray-50 disabled:opacity-60 whitespace-nowrap"
                          >
                            {isLookingUpCep ? 'Buscando...' : 'Buscar CEP'}
                          </button>
                        </div>
                        {cepError && <p className="text-xs text-rose-600 font-bold">{cepError}</p>}
                        <button
                          type="button"
                          onClick={async () => {
                            setLocationError('');
                            setIsLocating(true);
                            try {
                              const { coords, address } = await LocationService.getAddressFromCurrentLocation();
                              const coordsText = `(${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)})`;
                              setCustomerInfo((prev) => ({
                                ...prev,
                                address: prev.address || (address ? `${address}\n${coordsText}` : coordsText)
                              }));
                            } catch (err) {
                              setLocationError(err?.message || 'Não foi possível usar a localização.');
                            } finally {
                              setIsLocating(false);
                            }
                          }}
                          disabled={isLocating}
                          className="w-full p-2 text-sm rounded border border-gray-300 bg-white font-bold text-[#4A2C2A] hover:bg-gray-50 disabled:opacity-60"
                        >
                          {isLocating ? 'Obtendo localização...' : 'Usar localização'}
                        </button>
                        {locationError && <p className="text-xs text-rose-600 font-bold">{locationError}</p>}
                        <textarea placeholder="Endereço (Rua, Número, Bairro)" rows="2" className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-[#8E514B] outline-none" value={customerInfo.address} onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}></textarea>
                      </div>
                    ) : (
                      <input type="text" placeholder="Nome do Cliente (Opcional)" className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-[#8E514B] outline-none" value={customerInfo.name} onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })} />
                    )}

                    <div className="flex justify-between items-end border-t pt-3">
                      <span className="text-gray-500 font-medium text-sm">Total:</span>
                      <span className="text-xl font-black text-[#4A2C2A]">R$ {totalDue.toFixed(2)}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => handleAttendantCheckout('pix')} disabled={cart.length === 0} className="bg-teal-600 text-white p-2.5 rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-teal-700 transition-colors text-sm">
                        <Smartphone size={16} /> PIX
                      </button>
                      <button
                        onClick={() => {
                          setIsCashOpen(true);
                          setCashNeedsChange(false);
                          setCashPaidAmount('');
                        }}
                        disabled={cart.length === 0}
                        className="bg-green-600 text-white p-2.5 rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-green-700 transition-colors text-sm"
                      >
                        <Banknote size={16} /> Dinheiro
                      </button>
                      <button onClick={() => handleAttendantCheckout('credito')} disabled={cart.length === 0} className="bg-blue-600 text-white p-2.5 rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-blue-700 transition-colors text-sm">
                        <CreditCard size={16} /> Crédito
                      </button>
                      <button onClick={() => handleAttendantCheckout('debito')} disabled={cart.length === 0} className="bg-blue-500 text-white p-2.5 rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-blue-600 transition-colors text-sm">
                        <CreditCard size={16} /> Débito
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {isCashOpen && (
            <div className="fixed inset-0 z-[70]">
              <div className="absolute inset-0 bg-black/50" onClick={() => setIsCashOpen(false)}></div>
              <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl max-h-[80vh] flex flex-col md:max-w-md md:rounded-2xl md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:bottom-auto">
                <div className="p-4 border-b flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-800">Pagamento em Dinheiro</p>
                    <p className="text-xs text-gray-500">Total: R$ {totalDue.toFixed(2)}</p>
                  </div>
                  <button onClick={() => setIsCashOpen(false)} className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                    <X size={20} />
                  </button>
                </div>

                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-800">Precisa de troco?</span>
                    <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setCashNeedsChange(false);
                          setCashPaidAmount('');
                        }}
                        className={`px-3 py-1.5 text-xs font-bold rounded-md ${!cashNeedsChange ? 'bg-white shadow text-[#4A2C2A]' : 'text-gray-500'}`}
                      >
                        Não
                      </button>
                      <button
                        type="button"
                        onClick={() => setCashNeedsChange(true)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-md ${cashNeedsChange ? 'bg-white shadow text-[#4A2C2A]' : 'text-gray-500'}`}
                      >
                        Sim
                      </button>
                    </div>
                  </div>

                  {cashNeedsChange && (
                    <>
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.01"
                        placeholder="Valor pago (ex: 50)"
                        className="w-full p-3 rounded-xl border border-gray-300"
                        value={cashPaidAmount}
                        onChange={(e) => setCashPaidAmount(e.target.value)}
                      />
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 font-medium">Troco</span>
                        <span className={`font-black ${cashIsValid ? 'text-[#4A2C2A]' : 'text-rose-600'}`}>
                          R$ {cashIsValid ? cashChange.toFixed(2) : '0.00'}
                        </span>
                      </div>
                      {!cashIsValid && <p className="text-xs text-rose-600 font-bold">O valor pago precisa ser maior ou igual ao total.</p>}
                    </>
                  )}

                  <button
                    type="button"
                    disabled={cart.length === 0 || !cashIsValid}
                    onClick={() => {
                      const cashPayload = cashNeedsChange
                        ? { needsChange: true, paidAmount: cashPaidNumber, changeDue: cashChange }
                        : { needsChange: false, paidAmount: null, changeDue: 0 };
                      setIsCashOpen(false);
                      handleAttendantCheckout('dinheiro', cashPayload);
                    }}
                    className="w-full bg-green-600 text-white py-3 rounded-xl font-bold disabled:opacity-50 hover:bg-green-700 transition-colors"
                  >
                    Confirmar Dinheiro
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-5xl mx-auto">
            <h3 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2 border-b pb-4">
              <Clock size={28} className="text-[#8E514B]" /> Fila de Pedidos Ativos
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeOrders.map((order) => (
                <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                  <div className={`p-4 border-b flex justify-between items-start ${order.status === 'Novo' ? 'bg-red-50' : order.status === 'Em Preparo' ? 'bg-yellow-50' : 'bg-green-50'}`}>
                    <div>
                      <h4 className="font-black text-xl text-gray-900">#{order.id.split('-')[1]}</h4>
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{order.type}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-gray-500 block mb-1">{new Date(order.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className={`px-2 py-1 rounded-md text-xs font-bold shadow-sm ${order.status === 'Novo' ? 'bg-red-200 text-red-800' : order.status === 'Em Preparo' ? 'bg-yellow-200 text-yellow-800' : 'bg-green-200 text-green-800'}`}>{order.status}</span>
                    </div>
                  </div>
                  <div className="p-4 flex-1">
                    <p className="font-bold text-gray-800 mb-1">{order.customer?.name || 'Cliente Balcão'}</p>
                    {order.type === 'delivery' && (
                      <div className="bg-gray-50 p-2 rounded-lg text-xs text-gray-600 mb-3 flex items-start gap-1">
                        <MapPin size={14} className="shrink-0 text-[#8E514B]" />
                        <span>{order.customer?.address}</span>
                      </div>
                    )}
                    <div className="space-y-1 border-t pt-3 mt-2">
                      {order.items.map((i, idx) => (
                        <div key={idx} className="text-sm text-gray-700 flex gap-2">
                          <span className="font-bold bg-gray-100 px-1.5 rounded">{i.qty}x</span> {i.name}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-gray-50 p-3 border-t text-sm flex justify-between items-center text-gray-500">
                    <span>
                      Total: <strong className="text-gray-900">R$ {order.total.toFixed(2)}</strong>
                    </span>
                    <span className="uppercase text-xs">{order.payment}</span>
                  </div>
                </div>
              ))}
              {activeOrders.length === 0 && (
                <div className="col-span-full py-16 text-center text-gray-400 bg-white rounded-2xl border border-dashed border-gray-300">
                  <CheckCircle2 size={48} className="mx-auto mb-3 opacity-30" />
                  <p className="text-lg font-medium">Nenhum pedido em andamento.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

