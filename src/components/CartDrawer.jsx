import React, { useState } from 'react';
import { ArrowRight, Banknote, CreditCard, MapPin, Minus, Plus, ShoppingBag, Smartphone, X } from 'lucide-react';
import { useAppContext } from '../app/AppContext';
import { STORE_INFO } from '../domain/storeInfo';
import { LocationService } from '../services/locationService';
import { CepService } from '../services/cepService';

export function CartDrawer() {
  const {
    view,
    currentUser,
    cart,
    isCartOpen,
    setIsCartOpen,
    checkoutStep,
    setCheckoutStep,
    coupons,
    appliedCoupon,
    setAppliedCoupon,
    cartSubtotal,
    discountAmount,
    cartTotal,
    updateQty,
    handleCheckout
  } = useAppContext();
  const fallbackImg = '/assets/product-placeholder.svg';

  const [checkoutData, setCheckoutData] = useState({
    type: 'delivery',
    customer: { name: '', phone: '', cep: '', address: '', coords: null },
    payment: 'pix',
    cash: { needsChange: false, paidAmount: '' }
  });
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [isLookingUpCep, setIsLookingUpCep] = useState(false);
  const [cepError, setCepError] = useState('');

  if (!isCartOpen) return null;

  const deliveryFee = checkoutStep > 0 && checkoutData.type === 'delivery' ? 8 : 0;
  const totalDue = cartTotal + deliveryFee;

  const cashPaidNumber = Number(String(checkoutData.cash?.paidAmount || '').replace(',', '.'));
  const cashChange = Math.max(0, cashPaidNumber - totalDue);
  const cashIsValid = !checkoutData.cash?.needsChange || (Number.isFinite(cashPaidNumber) && cashPaidNumber >= totalDue);

  const handleLookupCep = async () => {
    setCepError('');
    setIsLookingUpCep(true);
    try {
      const result = await CepService.lookup(checkoutData.customer.cep);
      setCheckoutData((prev) => ({
        ...prev,
        customer: {
          ...prev.customer,
          cep: result.cep,
          address: prev.customer.address || result.formatted
        }
      }));
    } catch (err) {
      setCepError(err?.message || 'Não foi possível consultar o CEP.');
    } finally {
      setIsLookingUpCep(false);
    }
  };

  const handleNextStep = () => {
    if (checkoutStep === 0) setCheckoutStep(1);
    else if (checkoutStep === 1) {
      if (
        !checkoutData.customer.name ||
        !checkoutData.customer.phone ||
        (checkoutData.type === 'delivery' && !checkoutData.customer.address)
      ) {
        alert('Preencha os dados obrigatórios');
        return;
      }
      setCheckoutStep(2);
    } else if (checkoutStep === 2) {
      if (checkoutData.payment === 'dinheiro' && !cashIsValid) {
        alert('Para pagamento em dinheiro, informe o valor pago (maior ou igual ao total) para calcular o troco.');
        return;
      }
      const payload =
        checkoutData.payment === 'dinheiro'
          ? {
              ...checkoutData,
              cash: {
                needsChange: Boolean(checkoutData.cash?.needsChange),
                paidAmount: checkoutData.cash?.needsChange ? cashPaidNumber : null,
                changeDue: checkoutData.cash?.needsChange ? cashChange : 0
              }
            }
          : { ...checkoutData, cash: null };
      handleCheckout(payload);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsCartOpen(false)}></div>
      <div className="relative w-full max-w-md bg-[#FDFBF7] h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-white">
          <h2 className="text-xl font-serif font-bold text-[#4A2C2A]">
            {checkoutStep === 0 ? 'Seu Pedido' : checkoutStep === 1 ? 'Dados de Entrega' : checkoutStep === 2 ? 'Pagamento' : 'Sucesso'}
          </h2>
          {checkoutStep < 3 && (
            <button onClick={() => setIsCartOpen(false)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full">
              <X size={20} />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 && checkoutStep === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
              <ShoppingBag size={64} opacity={0.5} />
              <p>Seu carrinho está vazio.</p>
              <button onClick={() => setIsCartOpen(false)} className="text-[#8E514B] font-medium underline">
                Continuar comprando
              </button>
            </div>
          ) : (
            <>
              {checkoutStep === 0 && (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div key={item.cartItemId} className="flex items-center gap-4 bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                      <img
                        src={item.img || fallbackImg}
                        alt={item.name}
                        className="w-16 h-16 rounded-lg object-cover"
                        onError={(e) => {
                          e.currentTarget.src = fallbackImg;
                        }}
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-800 text-sm">{item.name}</h4>
                        {item.variantName !== 'Unidade' && (
                          <p className="text-xs text-gray-500 font-bold bg-gray-100 px-1 inline-block rounded">{item.variantName}</p>
                        )}
                        <p className="text-[#8E514B] font-bold text-sm block mt-1">R$ {(item.price * item.qty).toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1">
                        <button onClick={() => updateQty(item.cartItemId, -1)} className="p-1 text-gray-600">
                          <Minus size={16} />
                        </button>
                        <span className="font-medium text-sm w-4 text-center">{item.qty}</span>
                        <button onClick={() => updateQty(item.cartItemId, 1)} className="p-1 text-gray-600">
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="mt-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">Cupom de Desconto</p>
                    <div className="flex gap-2">
                      <input type="text" id="couponInput" placeholder="Ex: PRIMEIRACOMPRA" className="flex-1 p-2 border rounded-lg text-sm uppercase focus:ring-2 focus:ring-[#8E514B] outline-none" />
                      <button
                        onClick={() => {
                          const code = document.getElementById('couponInput').value.toUpperCase();
                          const found = coupons.find((c) => c.code === code);
                          if (found) {
                            setAppliedCoupon(found);
                          } else alert('Cupom inválido ou expirado!');
                        }}
                        className="bg-[#4A2C2A] text-white px-4 rounded-lg text-sm font-bold hover:bg-[#3A2220] transition"
                      >
                        Aplicar
                      </button>
                    </div>
                    {appliedCoupon && (
                      <div className="flex justify-between items-center mt-3 bg-green-50 p-2 rounded-lg border border-green-200">
                        <p className="text-xs text-green-700 font-bold">Cupom {appliedCoupon.code} aplicado!</p>
                        <button onClick={() => setAppliedCoupon(null)} className="text-xs text-red-500 font-bold hover:underline">
                          Remover
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {checkoutStep === 1 && (
                <div className="space-y-6">
                  <div className="flex gap-2 p-1 bg-gray-200 rounded-xl">
                    <button
                      className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${checkoutData.type === 'delivery' ? 'bg-white shadow text-[#4A2C2A]' : 'text-gray-500'}`}
                      onClick={() => setCheckoutData({ ...checkoutData, type: 'delivery' })}
                    >
                      Delivery
                    </button>
                    <button
                      className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${checkoutData.type === 'pickup' ? 'bg-white shadow text-[#4A2C2A]' : 'text-gray-500'}`}
                      onClick={() => setCheckoutData({ ...checkoutData, type: 'pickup' })}
                    >
                      Retirar na Loja
                    </button>
                    {view === 'attendant' && (
                      <button
                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${checkoutData.type === 'presencial' ? 'bg-white shadow text-[#4A2C2A]' : 'text-gray-500'}`}
                        onClick={() => setCheckoutData({ ...checkoutData, type: 'presencial' })}
                      >
                        Balcão
                      </button>
                    )}
                  </div>

                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Seu Nome Completo"
                      className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#8E514B] outline-none"
                      value={checkoutData.customer.name}
                      onChange={(e) => setCheckoutData({ ...checkoutData, customer: { ...checkoutData.customer, name: e.target.value } })}
                    />
                    <input
                      type="tel"
                      placeholder="WhatsApp (DDD + Número)"
                      className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#8E514B] outline-none"
                      value={checkoutData.customer.phone}
                      onChange={(e) => setCheckoutData({ ...checkoutData, customer: { ...checkoutData.customer, phone: e.target.value } })}
                    />

                    {checkoutData.type === 'delivery' ? (
                      <>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            placeholder="CEP"
                            className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#8E514B] outline-none"
                            value={checkoutData.customer.cep}
                            onChange={(e) => {
                              const normalized = CepService.normalize(e.target.value);
                              setCheckoutData((prev) => ({
                                ...prev,
                                customer: { ...prev.customer, cep: normalized }
                              }));
                            }}
                            onBlur={() => {
                              if (!checkoutData.customer.cep) return;
                              if (checkoutData.customer.cep.length === 8) handleLookupCep();
                            }}
                          />
                          <button
                            type="button"
                            onClick={handleLookupCep}
                            disabled={isLookingUpCep || checkoutData.customer.cep.length !== 8}
                            className="px-4 rounded-xl border border-gray-300 bg-white font-bold text-sm text-[#4A2C2A] hover:bg-gray-50 disabled:opacity-60 whitespace-nowrap"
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
                              setCheckoutData((prev) => ({
                                ...prev,
                                customer: {
                                  ...prev.customer,
                                  coords,
                                  address: prev.customer.address || (address ? `${address}\n${coordsText}` : coordsText)
                                }
                              }));
                            } catch (err) {
                              setLocationError(err?.message || 'Não foi possível usar a localização.');
                            } finally {
                              setIsLocating(false);
                            }
                          }}
                          disabled={isLocating}
                          className="w-full p-3 rounded-xl border border-gray-300 bg-white font-bold text-sm text-[#4A2C2A] hover:bg-gray-50 disabled:opacity-60"
                        >
                          {isLocating ? 'Obtendo localização...' : 'Usar minha localização'}
                        </button>
                        {locationError && <p className="text-xs text-rose-600 font-bold">{locationError}</p>}
                        <textarea
                          placeholder="Endereço completo (Rua, Número, Bairro, Referência)"
                          rows="3"
                          className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#8E514B] outline-none"
                          value={checkoutData.customer.address}
                          onChange={(e) => setCheckoutData({ ...checkoutData, customer: { ...checkoutData.customer, address: e.target.value } })}
                        />
                      </>
                    ) : checkoutData.type === 'pickup' ? (
                      <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-amber-900 text-sm">
                        <p className="font-bold mb-1">
                          <MapPin size={16} className="inline mr-1" /> Endereço de Retirada:
                        </p>
                        <p>{STORE_INFO.address}</p>
                      </div>
                    ) : (
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-gray-700 text-sm">
                        <p className="font-bold">Pedido presencial (balcão)</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {checkoutStep === 2 && (
                <div className="space-y-4">
                  <p className="font-medium text-gray-700">Escolha a forma de pagamento:</p>
                  {['PIX', 'Cartão de Crédito', 'Dinheiro'].map((method) => (
                    <label
                      key={method}
                      className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${checkoutData.payment === method.toLowerCase() ? 'border-[#8E514B] bg-[#8E514B]/10' : 'border-gray-200 bg-white hover:bg-gray-50'}`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method.toLowerCase()}
                        className="hidden"
                        checked={checkoutData.payment === method.toLowerCase()}
                        onChange={(e) => setCheckoutData({ ...checkoutData, payment: e.target.value })}
                      />
                      {method === 'PIX' ? (
                        <Smartphone className="text-[#8E514B]" />
                      ) : method === 'Dinheiro' ? (
                        <Banknote className="text-[#8E514B]" />
                      ) : (
                        <CreditCard className="text-[#8E514B]" />
                      )}
                      <span className="font-medium text-gray-800">{method}</span>
                    </label>
                  ))}
                  {checkoutData.payment === 'dinheiro' && (
                    <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-gray-800">Precisa de troco?</span>
                        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                          <button
                            type="button"
                            onClick={() => setCheckoutData((prev) => ({ ...prev, cash: { ...prev.cash, needsChange: false, paidAmount: '' } }))}
                            className={`px-3 py-1.5 text-xs font-bold rounded-md ${!checkoutData.cash?.needsChange ? 'bg-white shadow text-[#4A2C2A]' : 'text-gray-500'}`}
                          >
                            Não
                          </button>
                          <button
                            type="button"
                            onClick={() => setCheckoutData((prev) => ({ ...prev, cash: { ...prev.cash, needsChange: true } }))}
                            className={`px-3 py-1.5 text-xs font-bold rounded-md ${checkoutData.cash?.needsChange ? 'bg-white shadow text-[#4A2C2A]' : 'text-gray-500'}`}
                          >
                            Sim
                          </button>
                        </div>
                      </div>

                      {checkoutData.cash?.needsChange && (
                        <>
                          <input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="0.01"
                            placeholder="Valor pago (ex: 50)"
                            className="w-full p-3 rounded-xl border border-gray-300"
                            value={checkoutData.cash?.paidAmount}
                            onChange={(e) => setCheckoutData((prev) => ({ ...prev, cash: { ...prev.cash, paidAmount: e.target.value } }))}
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
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {cart.length > 0 && checkoutStep < 3 && (
          <div className="p-4 border-t border-gray-200 bg-white shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)]">
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>R$ {cartSubtotal.toFixed(2)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-green-600 font-medium">
                  <span>Desconto ({appliedCoupon.code})</span>
                  <span>- R$ {discountAmount.toFixed(2)}</span>
                </div>
              )}
              {checkoutStep > 0 && checkoutData.type === 'delivery' && (
                <div className="flex justify-between text-gray-500">
                  <span>Taxa de Entrega (Simulada)</span>
                  <span>R$ 8.00</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg text-gray-800 pt-2 border-t">
                <span>Total</span>
                <span>R$ {totalDue.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleNextStep}
              className="w-full bg-[#4A2C2A] hover:bg-[#3A2220] text-white py-4 rounded-xl font-bold transition-colors flex justify-center items-center gap-2 text-lg"
            >
              {checkoutStep === 0 ? 'Avançar' : checkoutStep === 1 ? 'Ir para Pagamento' : 'Finalizar Pedido'}
              <ArrowRight size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

