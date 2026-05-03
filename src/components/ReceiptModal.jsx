import React from 'react';
import { CheckCircle2, Printer, Smartphone } from 'lucide-react';
import { useAppContext } from '../app/AppContext';
import { STORE_INFO } from '../domain/storeInfo';

export function ReceiptModal() {
  const { checkoutStep, lastOrder, setCheckoutStep, setLastOrder } = useAppContext();

  if (checkoutStep !== 3 || !lastOrder) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsApp = () => {
    const phone = lastOrder.customer?.phone?.replace(/\D/g, '') || '';
    const hasCash = String(lastOrder.payment || '').toLowerCase().includes('dinheiro') && lastOrder.cash;
    const cashLines = hasCash
      ? `\n*Dinheiro recebido:* ${lastOrder.cash?.paidAmount != null ? `R$ ${Number(lastOrder.cash.paidAmount).toFixed(2)}` : '-'}\n*Troco:* R$ ${Number(lastOrder.cash?.changeDue || 0).toFixed(2)}\n`
      : '\n';

    const msg = `🧾 *CUPOM DO PEDIDO*
*${STORE_INFO.name}*
------------------------
*Pedido:* #${lastOrder.id.split('-')[1]}
*Data:* ${new Date(lastOrder.date).toLocaleString()}
*Tipo:* ${lastOrder.type.toUpperCase()}
${lastOrder.attendantName ? `*Vendedor:* ${lastOrder.attendantName}\n` : ''}${lastOrder.customer?.name ? `*Cliente:* ${lastOrder.customer.name}\n` : ''}------------------------
*ITENS:*
${lastOrder.items
  .map((i) => `${i.qty}x ${i.name} ${i.variantName !== 'Unidade' ? `(${i.variantName})` : ''} (R$ ${(i.price * i.qty).toFixed(2)})`)
  .join('\n')}
------------------------
*Subtotal:* R$ ${lastOrder.subtotal?.toFixed(2) || lastOrder.total.toFixed(2)}
${lastOrder.discount > 0 ? `*Desconto:* - R$ ${lastOrder.discount.toFixed(2)}\n` : ''}${lastOrder.type === 'delivery' ? `*Entrega:* R$ 8.00\n` : ''}*TOTAL:* R$ ${lastOrder.total.toFixed(2)}
*Pagamento:* ${lastOrder.payment.toUpperCase()}
------------------------${cashLines}Obrigado pela preferência! 🍪`;

    const encodedMsg = encodeURIComponent(msg);
    const url = phone ? `https://wa.me/55${phone}?text=${encodedMsg}` : `https://wa.me/?text=${encodedMsg}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 print:bg-white print:p-0">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden flex flex-col max-h-[90vh] print:max-w-none print:shadow-none print:rounded-none">
        <div className="bg-green-500 text-white p-6 text-center print:hidden">
          <CheckCircle2 size={56} className="mx-auto mb-3" />
          <h2 className="text-2xl font-bold">Pedido Realizado!</h2>
          <p className="text-green-100 text-sm mt-1">A cozinha já recebeu seu pedido.</p>
        </div>

        <div className="p-6 overflow-y-auto bg-gray-50 flex-1 print:p-0 print:bg-white print:overflow-visible">
          <div
            id="receipt-print"
            className="bg-white p-4 font-mono text-sm text-gray-800 mx-auto border border-gray-200 shadow-sm print:border-none print:shadow-none print:m-0"
            style={{ width: '80mm', minHeight: '100px' }}
          >
            <div className="text-center mb-4 border-b border-dashed border-gray-400 pb-4">
              <h3 className="font-bold text-lg uppercase">{STORE_INFO.name}</h3>
              <p className="text-xs">{STORE_INFO.address}</p>
              <p className="text-xs">{STORE_INFO.instagram}</p>
            </div>
            <div className="mb-4 border-b border-dashed border-gray-400 pb-4 text-xs space-y-1">
              <p>
                <strong>PEDIDO:</strong> {lastOrder.id}
              </p>
              <p>
                <strong>DATA:</strong> {new Date(lastOrder.date).toLocaleString()}
              </p>
              <p>
                <strong>TIPO:</strong> {lastOrder.type.toUpperCase()}
              </p>
              {lastOrder.attendantName && (
                <p>
                  <strong>VENDEDOR:</strong> {lastOrder.attendantName}
                </p>
              )}
              {lastOrder.customer?.name && (
                <p>
                  <strong>CLIENTE:</strong> {lastOrder.customer.name}
                </p>
              )}
            </div>
            <table className="w-full text-xs mb-4">
              <thead>
                <tr className="border-b border-dashed border-gray-400">
                  <th className="text-left py-1 w-8">QTD</th>
                  <th className="text-left py-1">ITEM</th>
                  <th className="text-right py-1">TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {lastOrder.items.map((item) => (
                  <tr key={item.cartItemId}>
                    <td className="py-1 font-bold">{item.qty}x</td>
                    <td className="py-1">
                      {item.name} {item.variantName !== 'Unidade' ? `(${item.variantName})` : ''}
                    </td>
                    <td className="text-right py-1">R$ {(item.price * item.qty).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="border-t border-dashed border-gray-400 pt-2 text-xs space-y-1 text-right">
              <p>SUBTOTAL: R$ {lastOrder.subtotal?.toFixed(2) || lastOrder.total.toFixed(2)}</p>
              {lastOrder.discount > 0 && <p>DESCONTO: - R$ {lastOrder.discount.toFixed(2)}</p>}
              {lastOrder.type === 'delivery' && <p>TAXA ENTREGA: R$ 8.00</p>}
              <p className="font-bold text-sm mt-2 text-black">TOTAL: R$ {lastOrder.total.toFixed(2)}</p>
              <p className="mt-2">PAGAMENTO: {lastOrder.payment.toUpperCase()}</p>
              {String(lastOrder.payment || '').toLowerCase().includes('dinheiro') && lastOrder.cash && (
                <>
                  {lastOrder.cash?.paidAmount != null && <p>RECEBIDO: R$ {Number(lastOrder.cash.paidAmount).toFixed(2)}</p>}
                  <p>TROCO: R$ {Number(lastOrder.cash?.changeDue || 0).toFixed(2)}</p>
                </>
              )}
            </div>
            <div className="text-center mt-6 pt-4 border-t border-dashed border-gray-400 text-xs">
              <p>Obrigado pela preferência!</p>
              <p>Volte sempre.</p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-white border-t space-y-3 print:hidden">
          <button onClick={handlePrint} className="w-full bg-[#4A2C2A] text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 hover:bg-[#3A2220] transition-colors">
            <Printer size={18} /> Imprimir Cupom (80mm)
          </button>
          <button onClick={handleWhatsApp} className="w-full bg-[#25D366] text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 hover:bg-[#1EBE5D] transition-colors">
            <Smartphone size={18} /> Enviar via WhatsApp
          </button>
          <button onClick={() => { setCheckoutStep(0); setLastOrder(null); }} className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200 mt-2 transition-colors">
            Concluir e Novo Pedido
          </button>
        </div>
      </div>
    </div>
  );
}

