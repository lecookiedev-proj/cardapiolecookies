import React from 'react';
import { ChefHat } from 'lucide-react';
import { useAppContext } from '../app/AppContext';

export function KitchenView() {
  const { orders, updateOrderStatus } = useAppContext();

  const activeOrders = orders.filter((o) => o.status !== 'Finalizado');

  const advanceStatus = (id, currentStatus) => {
    const nextMap = { Novo: 'Em Preparo', 'Em Preparo': 'Pronto', Pronto: 'Finalizado' };
    updateOrderStatus(id, nextMap[currentStatus]);
  };

  const statusColors = {
    Novo: 'bg-red-100 text-red-800 border-red-200',
    'Em Preparo': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    Pronto: 'bg-green-100 text-green-800 border-green-200'
  };

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
          <ChefHat size={32} className="text-[#8E514B]" /> Monitor da Cozinha
        </h2>
        <span className="bg-white px-4 py-2 rounded-lg shadow-sm font-medium border w-fit">Pedidos Ativos: {activeOrders.length}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {activeOrders.map((order) => (
          <div key={order.id} className={`bg-white rounded-xl shadow-md border-2 overflow-hidden flex flex-col ${statusColors[order.status]}`}>
            <div className="p-4 border-b bg-white/50 flex justify-between items-start">
              <div>
                <h3 className="font-black text-xl">#{order.id.split('-')[1]}</h3>
                <span className="text-xs font-bold uppercase tracking-wider">{order.type}</span>
              </div>
              <div className="text-right">
                <span className="text-xs opacity-70 block">
                  {new Date(order.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="font-bold text-sm bg-white/80 px-2 py-1 rounded mt-1 inline-block shadow-sm">{order.status}</span>
              </div>
            </div>
            <div className="p-4 flex-grow bg-white">
              <p className="font-medium text-gray-800 mb-3 text-sm border-b pb-2">Cliente: {order.customer.name || 'Balcão'}</p>
              <ul className="space-y-2">
                {order.items.map((item, idx) => (
                  <li key={idx} className="flex gap-2 text-gray-700 font-medium">
                    <span className="bg-gray-100 px-2 rounded font-bold">{item.qty}x</span> {item.name}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-3 bg-white border-t">
              <button
                onClick={() => advanceStatus(order.id, order.status)}
                className="w-full bg-black text-white py-3 rounded-lg font-bold shadow-sm hover:bg-gray-800 transition"
              >
                {order.status === 'Novo' ? 'Iniciar Preparo' : order.status === 'Em Preparo' ? 'Marcar como Pronto' : 'Finalizar Entrega'}
              </button>
            </div>
          </div>
        ))}
        {activeOrders.length === 0 && (
          <div className="col-span-full py-20 text-center text-gray-400">
            <ChefHat size={64} className="mx-auto mb-4 opacity-20" />
            <p className="text-xl font-medium">Nenhum pedido na fila.</p>
          </div>
        )}
      </div>
    </div>
  );
}

