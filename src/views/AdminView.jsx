import React, { useState } from 'react';
import { BarChart3, Plus } from 'lucide-react';
import { useAppContext } from '../app/AppContext';
import { FilterBar } from '../components/FilterBar';
import { CategoryService } from '../services/categoryService';
import { CouponService } from '../services/couponService';
import { ProductService } from '../services/productService';
import { StaffService } from '../services/staffService';

export function AdminView() {
  const { products, setProducts, orders, setOrders, coupons, setCoupons, staff, setStaff, categories, setCategories, updateOrderStatus } = useAppContext();
  const fallbackImg = '/assets/product-placeholder.svg';

  const [adminTab, setAdminTab] = useState('dashboard');
  const [newCoupon, setNewCoupon] = useState({ code: '', discount: '', type: 'percent' });
  const [newCategory, setNewCategory] = useState('');

  const [editingProduct, setEditingProduct] = useState(null);
  const [editingStaff, setEditingStaff] = useState(null);

  const [productQuery, setProductQuery] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('Todas');
  const [orderQuery, setOrderQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('Todos');
  const [orderTypeFilter, setOrderTypeFilter] = useState('Todos');
  const [couponQuery, setCouponQuery] = useState('');
  const [couponTypeFilter, setCouponTypeFilter] = useState('Todos');
  const [staffQuery, setStaffQuery] = useState('');
  const [staffRoleFilter, setStaffRoleFilter] = useState('Todos');

  const validOrders = orders.filter((o) => o.status !== 'Cancelado');
  const cancelledOrders = orders.filter((o) => o.status === 'Cancelado');

  const totalRevenue = validOrders.reduce((acc, o) => acc + o.total, 0);
  const totalCancelledValue = cancelledOrders.reduce((acc, o) => acc + o.total, 0);
  const avgTicket = validOrders.length > 0 ? totalRevenue / validOrders.length : 0;

  const sourceOnline = validOrders.filter((o) => o.source === 'online').length;
  const sourceBalcao = validOrders.filter((o) => o.source === 'balcao').length;

  const paymentMethods = validOrders.reduce((acc, o) => {
    acc[o.payment] = (acc[o.payment] || 0) + 1;
    return acc;
  }, {});

  const attendantSales = validOrders
    .filter((o) => o.attendantName)
    .reduce((acc, o) => {
      acc[o.attendantName] = (acc[o.attendantName] || 0) + o.total;
      return acc;
    }, {});
  const sortedAttendants = Object.entries(attendantSales).sort((a, b) => b[1] - a[1]);

  const filteredProducts = products.filter((p) => {
    const q = productQuery.trim().toLowerCase();
    const matchesQuery = !q || `${p.name} ${p.category}`.toLowerCase().includes(q);
    const matchesCategory = productCategoryFilter === 'Todas' || p.category === productCategoryFilter;
    return matchesQuery && matchesCategory;
  });

  const orderStatusOptions = ['Todos', 'Novo', 'Em Preparo', 'Pronto', 'Finalizado', 'Cancelado'];
  const orderTypeOptions = [
    { value: 'Todos', label: 'Todos os tipos' },
    { value: 'presencial', label: 'Balcão' },
    { value: 'delivery', label: 'Delivery' }
  ];
  const couponTypeOptions = [
    { value: 'Todos', label: 'Todos os tipos' },
    { value: 'percent', label: '% Percentagem' },
    { value: 'fixed', label: 'R$ Fixo' }
  ];
  const staffRoleOptions = [
    { value: 'Todos', label: 'Todos os cargos' },
    { value: 'attendant', label: 'Atendente (Balcão)' },
    { value: 'kitchen', label: 'Cozinha' },
    { value: 'admin', label: 'Administrador' }
  ];

  const filteredOrders = orders.filter((o) => {
    const q = orderQuery.trim().toLowerCase();
    const hay = `${o.id} ${o.customer?.name || ''} ${o.customer?.phone || ''} ${o.type || ''} ${o.payment || ''}`.toLowerCase();
    const matchesQuery = !q || hay.includes(q);
    const matchesStatus = orderStatusFilter === 'Todos' || o.status === orderStatusFilter;
    const matchesType = orderTypeFilter === 'Todos' || o.type === orderTypeFilter;
    return matchesQuery && matchesStatus && matchesType;
  });

  const productCategoryOptions = [{ value: 'Todas', label: 'Todas as categorias' }, ...categories.map((c) => ({ value: c, label: c }))];
  const orderStatusSelectOptions = orderStatusOptions.map((s) => ({ value: s, label: s === 'Todos' ? 'Todos os status' : s }));
  const orderTypeSelectOptions = orderTypeOptions;

  const filteredCoupons = coupons.filter((c) => {
    const q = couponQuery.trim().toLowerCase();
    const matchesQuery = !q || String(c.code || '').toLowerCase().includes(q);
    const matchesType = couponTypeFilter === 'Todos' || c.type === couponTypeFilter;
    return matchesQuery && matchesType;
  });

  const filteredStaff = staff.filter((s) => {
    const q = staffQuery.trim().toLowerCase();
    const matchesQuery = !q || `${s.name || ''} ${s.id || ''}`.toLowerCase().includes(q);
    const matchesRole = staffRoleFilter === 'Todos' || s.role === staffRoleFilter;
    return matchesQuery && matchesRole;
  });

  const toggleProductStock = (id) => {
    const updated = products.map((p) => (p.id === id ? { ...p, stock: p.stock > 0 ? 0 : 50 } : p));
    setProducts(updated);
    ProductService.saveProducts(updated);
  };

  const handleSaveProduct = () => {
    if (!editingProduct.name || !editingProduct.variants || editingProduct.variants.some((v) => !v.name || v.price === '')) {
      return alert('Nome do produto e todas as variações precisam ter nome e preço válidos.');
    }

    const basePrice = Math.min(...editingProduct.variants.map((v) => Number(v.price)));

    let updated;
    if (editingProduct.id) {
      updated = products.map((p) => (p.id === editingProduct.id ? { ...editingProduct, price: basePrice, stock: Number(editingProduct.stock) } : p));
    } else {
      updated = [{ ...editingProduct, id: Date.now(), price: basePrice, stock: Number(editingProduct.stock) }, ...products];
    }
    setProducts(updated);
    ProductService.saveProducts(updated);
    setEditingProduct(null);
  };

  const deleteProduct = (id) => {
    if (window.confirm('Excluir este produto permanentemente?')) {
      const updated = products.filter((p) => p.id !== id);
      setProducts(updated);
      ProductService.saveProducts(updated);
    }
  };

  const handleSaveStaff = () => {
    if (!editingStaff.name || !editingStaff.pin || !editingStaff.role) return alert('Nome, PIN e Cargo são obrigatórios.');
    let updated;
    if (editingStaff.id) {
      updated = staff.map((s) => (s.id === editingStaff.id ? editingStaff : s));
    } else {
      updated = [...staff, { ...editingStaff, id: `u${Date.now()}` }];
    }
    setStaff(updated);
    StaffService.saveStaff(updated);
    setEditingStaff(null);
  };

  const deleteStaff = (id) => {
    if (window.confirm('Excluir funcionário?')) {
      const updated = staff.filter((s) => s.id !== id);
      setStaff(updated);
      StaffService.saveStaff(updated);
    }
  };

  const handleAddCoupon = () => {
    if (!newCoupon.code || !newCoupon.discount) return;
    const updated = [...coupons, { ...newCoupon, code: newCoupon.code.toUpperCase(), discount: Number(newCoupon.discount) }];
    setCoupons(updated);
    CouponService.saveCoupons(updated);
    setNewCoupon({ code: '', discount: '', type: 'percent' });
  };

  const cancelOrder = (id) => {
    if (window.confirm('Tem a certeza que deseja cancelar este pedido?')) {
      const updated = orders.map((o) => (o.id === id ? { ...o, status: 'Cancelado' } : o));
      setOrders(updated);
      updateOrderStatus(id, 'Cancelado');
    }
  };

  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    if (categories.includes(newCategory.trim())) return alert('Esta categoria já existe!');
    const updated = [...categories, newCategory.trim()];
    setCategories(updated);
    CategoryService.saveCategories(updated);
    setNewCategory('');
  };

  const handleDeleteCategory = (catToDelete) => {
    if (products.some((p) => p.category === catToDelete)) {
      return alert('Não é possível excluir! Existem produtos cadastrados nesta categoria. Remova ou altere os produtos primeiro.');
    }
    if (window.confirm(`Tem a certeza que deseja excluir a categoria "${catToDelete}"?`)) {
      const updated = categories.filter((c) => c !== catToDelete);
      setCategories(updated);
      CategoryService.saveCategories(updated);
    }
  };

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <BarChart3 size={32} className="text-[#8E514B]" /> Painel Administrativo
        </h2>
        <div className="bg-white rounded-lg shadow-sm border p-1 flex gap-1 w-full md:w-auto overflow-x-auto">
          <button onClick={() => setAdminTab('dashboard')} className={`px-4 py-2 rounded-md font-medium text-sm transition-colors whitespace-nowrap ${adminTab === 'dashboard' ? 'bg-[#8E514B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>Visão Geral</button>
          <button onClick={() => setAdminTab('products')} className={`px-4 py-2 rounded-md font-medium text-sm transition-colors whitespace-nowrap ${adminTab === 'products' ? 'bg-[#8E514B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>Catálogo</button>
          <button onClick={() => setAdminTab('categories')} className={`px-4 py-2 rounded-md font-medium text-sm transition-colors whitespace-nowrap ${adminTab === 'categories' ? 'bg-[#8E514B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>Categorias</button>
          <button onClick={() => setAdminTab('orders')} className={`px-4 py-2 rounded-md font-medium text-sm transition-colors whitespace-nowrap ${adminTab === 'orders' ? 'bg-[#8E514B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>Pedidos</button>
          <button onClick={() => setAdminTab('coupons')} className={`px-4 py-2 rounded-md font-medium text-sm transition-colors whitespace-nowrap ${adminTab === 'coupons' ? 'bg-[#8E514B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>Cupons</button>
          <button onClick={() => setAdminTab('staff')} className={`px-4 py-2 rounded-md font-medium text-sm transition-colors whitespace-nowrap ${adminTab === 'staff' ? 'bg-[#8E514B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>Equipe</button>
        </div>
      </div>

      {adminTab === 'dashboard' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm font-medium mb-1">Faturamento Bruto</p>
              <h3 className="text-2xl font-black text-[#4A2C2A]">R$ {totalRevenue.toFixed(2)}</h3>
              <p className="text-xs text-gray-400 mt-1">{validOrders.length} pedidos concluídos</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm font-medium mb-1">Ticket Médio</p>
              <h3 className="text-2xl font-black text-[#4A2C2A]">R$ {avgTicket.toFixed(2)}</h3>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm font-medium mb-1">Cancelamentos</p>
              <h3 className="text-2xl font-black text-rose-600">R$ {totalCancelledValue.toFixed(2)}</h3>
              <p className="text-xs text-gray-400 mt-1">{cancelledOrders.length} pedidos cancelados</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm font-medium mb-1">Principal Origem</p>
              <h3 className="text-xl font-black text-[#4A2C2A]">{sourceOnline > sourceBalcao ? 'Catálogo Online' : sourceBalcao > sourceOnline ? 'Atendimento Balcão' : 'Empate'}</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h4 className="font-bold text-lg mb-6 text-gray-800 border-b pb-2">Meios de Pagamento</h4>
              <div className="space-y-4">
                {Object.entries(paymentMethods).map(([method, count]) => {
                  const percentage = Math.round((count / validOrders.length) * 100);
                  return (
                    <div key={method}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium capitalize">{method}</span>
                        <span className="font-bold text-gray-500">{percentage}% ({count})</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2.5">
                        <div className="bg-[#8E514B] h-2.5 rounded-full" style={{ width: `${percentage}%` }}></div>
                      </div>
                    </div>
                  );
                })}
                {validOrders.length === 0 && <p className="text-gray-400 text-center py-4 text-sm">Sem dados suficientes.</p>}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h4 className="font-bold text-lg mb-6 text-gray-800 border-b pb-2">Origem dos Pedidos</h4>
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">Catálogo Online (Cliente)</span>
                    <span className="font-bold text-gray-500">{sourceOnline} pedidos</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3">
                    <div className="bg-blue-500 h-3 rounded-full transition-all" style={{ width: `${validOrders.length ? (sourceOnline / validOrders.length) * 100 : 0}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">Balcão / Atendente</span>
                    <span className="font-bold text-gray-500">{sourceBalcao} pedidos</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3">
                    <div className="bg-green-500 h-3 rounded-full transition-all" style={{ width: `${validOrders.length ? (sourceBalcao / validOrders.length) * 100 : 0}%` }}></div>
                  </div>
                </div>
                {validOrders.length === 0 && <p className="text-gray-400 text-center py-4 text-sm">Sem dados suficientes.</p>}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h4 className="font-bold text-lg mb-6 text-gray-800 border-b pb-2">Top Vendedores</h4>
              <div className="space-y-3">
                {sortedAttendants.length > 0 ? (
                  sortedAttendants.map(([name, total], idx) => (
                    <div key={name} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl transition-colors border border-transparent hover:border-gray-100">
                      <div className="flex items-center gap-3">
                        <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${idx === 0 ? 'bg-yellow-100 text-yellow-700 shadow-sm' : idx === 1 ? 'bg-gray-200 text-gray-700' : 'bg-orange-100 text-orange-700'}`}>{idx + 1}</span>
                        <span className="font-bold text-gray-800">{name}</span>
                      </div>
                      <span className="font-black text-[#8E514B]">R$ {total.toFixed(2)}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 text-center py-4 text-sm">Nenhuma venda registada por atendentes.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {adminTab === 'products' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 animate-in fade-in duration-300">
          <div className="flex justify-between items-center mb-6 gap-4">
            <div>
              <h4 className="font-bold text-lg text-gray-800">Catálogo de Produtos</h4>
              <p className="text-sm text-gray-500">Gerencie a disponibilidade, edite e crie novos produtos.</p>
            </div>
            <button
              onClick={() => setEditingProduct({ name: '', category: 'Tradicionais', price: 0, desc: '', img: '', stock: 10, variants: [{ name: 'Unidade', price: 0 }] })}
              className="bg-[#8E514B] text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-[#3A2220] transition-colors"
            >
              <Plus size={16} /> <span className="hidden sm:inline">Novo Produto</span>
            </button>
          </div>

          <FilterBar
            className="mb-6"
            query={productQuery}
            onQueryChange={setProductQuery}
            queryPlaceholder="Buscar produto (nome/categoria)"
            selectValue={productCategoryFilter}
            onSelectChange={setProductCategoryFilter}
            selectOptions={productCategoryOptions}
            onClear={() => {
              setProductQuery('');
              setProductCategoryFilter('Todas');
            }}
            summary={`Mostrando ${filteredProducts.length} de ${products.length}`}
          />

          {editingProduct && (
            <div className="mb-8 bg-gray-50 p-6 rounded-xl border border-gray-200">
              <h5 className="font-bold mb-4">{editingProduct.id ? 'Editar Produto' : 'Novo Produto'}</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <input type="text" placeholder="Nome do Produto" className="p-2 border rounded" value={editingProduct.name} onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })} />
                <select className="p-2 border rounded" value={editingProduct.category} onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input type="number" placeholder="Estoque Inicial" className="p-2 border rounded" value={editingProduct.stock} onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value })} />
                <input type="text" placeholder="URL da Imagem (Ex: https://...)" className="p-2 border rounded" value={editingProduct.img} onChange={(e) => setEditingProduct({ ...editingProduct, img: e.target.value })} />
                <textarea placeholder="Descrição" rows="2" className="p-2 border rounded md:col-span-2" value={editingProduct.desc} onChange={(e) => setEditingProduct({ ...editingProduct, desc: e.target.value })}></textarea>

                <div className="md:col-span-2 mt-2 bg-white p-4 rounded border border-gray-200">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-3">Variações de Tamanho/Peso (Ex: 300g, 500g, Unidade)</label>
                  {editingProduct.variants?.map((v, idx) => (
                    <div key={idx} className="flex gap-2 mb-2 items-center">
                      <input
                        type="text"
                        placeholder="Nome (Ex: 300g)"
                        className="p-2 border rounded flex-1"
                        value={v.name}
                        onChange={(e) => {
                          const newVariants = [...editingProduct.variants];
                          newVariants[idx].name = e.target.value;
                          setEditingProduct({ ...editingProduct, variants: newVariants });
                        }}
                      />
                      <input
                        type="number"
                        placeholder="Preço (R$)"
                        className="p-2 border rounded w-32"
                        value={v.price}
                        onChange={(e) => {
                          const newVariants = [...editingProduct.variants];
                          newVariants[idx].price = e.target.value;
                          setEditingProduct({ ...editingProduct, variants: newVariants });
                        }}
                      />
                      {editingProduct.variants.length > 1 && (
                        <button
                          onClick={() => {
                            const newVariants = editingProduct.variants.filter((_, i) => i !== idx);
                            setEditingProduct({ ...editingProduct, variants: newVariants });
                          }}
                          className="text-rose-500 font-bold px-2 hover:bg-rose-50 rounded"
                        >
                          X
                        </button>
                      )}
                    </div>
                  ))}
                  <button onClick={() => setEditingProduct({ ...editingProduct, variants: [...(editingProduct.variants || []), { name: '', price: '' }] })} className="text-sm text-[#8E514B] font-bold mt-2 hover:underline flex items-center gap-1">
                    <Plus size={14} /> Adicionar Opção
                  </button>
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button onClick={() => setEditingProduct(null)} className="px-4 py-2 text-gray-600 font-bold hover:bg-gray-200 rounded">
                  Cancelar
                </button>
                <button onClick={handleSaveProduct} className="px-4 py-2 bg-green-600 text-white font-bold rounded hover:bg-green-700">
                  Salvar Produto
                </button>
              </div>
            </div>
          )}

          <div className="md:hidden space-y-3">
            {filteredProducts.map((p) => (
              <div key={p.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <div className="flex gap-3">
                  <img
                    src={p.img || fallbackImg}
                    alt={p.name}
                    className="w-14 h-14 rounded-lg object-cover shadow-sm shrink-0"
                    onError={(e) => {
                      e.currentTarget.src = fallbackImg;
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-gray-900 truncate">{p.name}</p>
                    <p className="text-xs text-gray-500">{p.category}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-black text-[#8E514B]">R$ {Number(p.price).toFixed(2)}</span>
                      <span className={`px-2 py-1 rounded-md text-xs font-bold shadow-sm ${p.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {p.stock > 0 ? `${p.stock} un.` : 'Esgotado'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3">
                  <button onClick={() => setEditingProduct(p)} className="text-sm font-bold py-2 rounded-md border text-blue-600 border-blue-200 hover:bg-blue-50 transition-colors">
                    Editar
                  </button>
                  <button onClick={() => toggleProductStock(p.id)} className={`text-sm font-bold py-2 rounded-md border transition-colors ${p.stock > 0 ? 'text-amber-600 border-amber-200 hover:bg-amber-50' : 'text-green-600 border-green-200 hover:bg-green-50'}`}>
                    {p.stock > 0 ? 'Pausar' : 'Ativar'}
                  </button>
                  <button onClick={() => deleteProduct(p.id)} className="text-sm font-bold py-2 rounded-md border text-rose-600 border-rose-200 hover:bg-rose-50 transition-colors">
                    Excluir
                  </button>
                </div>
              </div>
            ))}
            {filteredProducts.length === 0 && <p className="text-center text-gray-500 py-6">Nenhum produto encontrado.</p>}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-gray-200">
                  <th className="pb-3 px-2">Produto</th>
                  <th className="pb-3 px-2">Categoria</th>
                  <th className="pb-3 px-2">Preço</th>
                  <th className="pb-3 px-2">Estoque</th>
                  <th className="pb-3 px-2 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-2 font-medium text-gray-900 flex items-center gap-3 min-w-[200px]">
                       <img
                         src={p.img || fallbackImg}
                         alt={p.name}
                         className="w-10 h-10 rounded object-cover shadow-sm"
                         onError={(e) => {
                           e.currentTarget.src = fallbackImg;
                         }}
                       />
                      {p.name}
                    </td>
                    <td className="py-3 px-2 text-gray-600">{p.category}</td>
                    <td className="py-3 px-2 font-bold text-[#8E514B]">R$ {Number(p.price).toFixed(2)}</td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold shadow-sm ${p.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {p.stock > 0 ? `${p.stock} un.` : 'Esgotado'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right space-x-2">
                      <button onClick={() => setEditingProduct(p)} className="text-sm font-bold px-3 py-1 rounded-md border text-blue-600 border-blue-200 hover:bg-blue-50 transition-colors">
                        Editar
                      </button>
                      <button onClick={() => toggleProductStock(p.id)} className={`text-sm font-bold px-3 py-1 rounded-md border transition-colors ${p.stock > 0 ? 'text-amber-600 border-amber-200 hover:bg-amber-50' : 'text-green-600 border-green-200 hover:bg-green-50'}`}>
                        {p.stock > 0 ? 'Pausar' : 'Ativar'}
                      </button>
                      <button onClick={() => deleteProduct(p.id)} className="text-sm font-bold px-3 py-1 rounded-md border text-rose-600 border-rose-200 hover:bg-rose-50 transition-colors">
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-gray-500">
                      Nenhum produto encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {adminTab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
          <div className="md:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-fit">
            <h4 className="font-bold text-lg text-gray-800 mb-4">Nova Categoria</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nome da Categoria</label>
                <input type="text" placeholder="Ex: Trufados Especiais" className="w-full p-2 border rounded-lg" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()} />
              </div>
              <button onClick={handleAddCategory} className="w-full bg-[#8E514B] text-white py-2 rounded-lg font-bold hover:bg-[#3A2220] transition-colors">
                Adicionar Categoria
              </button>
            </div>
          </div>

          <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h4 className="font-bold text-lg text-gray-800 mb-4">Categorias do Cardápio</h4>
            <div className="md:hidden space-y-3">
              {categories.map((cat, i) => {
                const count = products.filter((p) => p.category === cat).length;
                return (
                  <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-gray-900 truncate">{cat}</p>
                        <p className="text-xs text-gray-500">{count} produtos</p>
                      </div>
                      <button
                        onClick={() => handleDeleteCategory(cat)}
                        className={`text-sm font-bold px-3 py-2 rounded-md border ${count > 0 ? 'text-gray-300 border-gray-200 cursor-not-allowed' : 'text-rose-600 border-rose-200 hover:bg-rose-50'}`}
                        disabled={count > 0}
                        title={count > 0 ? 'Remova os produtos desta categoria primeiro' : 'Excluir Categoria'}
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-gray-500 border-b border-gray-200">
                    <th className="pb-3 px-2">Nome da Categoria</th>
                    <th className="pb-3 px-2 text-center">Produtos Ativos</th>
                    <th className="pb-3 px-2 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat, i) => {
                    const count = products.filter((p) => p.category === cat).length;
                    return (
                      <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-2 font-bold text-gray-900">{cat}</td>
                        <td className="py-3 px-2 text-center">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${count > 0 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-500'}`}>{count} produtos</span>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <button onClick={() => handleDeleteCategory(cat)} className={`text-sm font-bold ${count > 0 ? 'text-gray-300 cursor-not-allowed' : 'text-rose-600 hover:text-rose-800'}`} disabled={count > 0} title={count > 0 ? 'Remova os produtos desta categoria primeiro' : 'Excluir Categoria'}>
                            Remover
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {adminTab === 'orders' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 animate-in fade-in duration-300">
          <h4 className="font-bold text-lg text-gray-800 mb-6">Gestão de Pedidos</h4>
          <FilterBar
            className="mb-6"
            query={orderQuery}
            onQueryChange={setOrderQuery}
            queryPlaceholder="Buscar pedido (ID/cliente/telefone)"
            selectValue={orderStatusFilter}
            onSelectChange={setOrderStatusFilter}
            selectOptions={orderStatusSelectOptions}
            select2Value={orderTypeFilter}
            onSelect2Change={setOrderTypeFilter}
            select2Options={orderTypeSelectOptions}
            onClear={() => {
              setOrderQuery('');
              setOrderStatusFilter('Todos');
              setOrderTypeFilter('Todos');
            }}
            summary={`Mostrando ${filteredOrders.length} de ${orders.length}`}
          />

          <div className="md:hidden space-y-3">
            {filteredOrders.map((o) => (
              <div key={o.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 truncate">{o.id}</p>
                    <p className="text-xs text-gray-500">{new Date(o.date).toLocaleString()}</p>
                  </div>
                  <span className={`shrink-0 px-2 py-1 rounded-md text-xs font-bold shadow-sm ${o.status === 'Finalizado' ? 'bg-green-100 text-green-800' : o.status === 'Cancelado' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                    {o.status}
                  </span>
                </div>

                <div className="mt-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{o.customer.name || 'Balcão'}</p>
                    <p className="text-xs text-gray-500 uppercase">{o.type}</p>
                    <p className="text-xs text-gray-500 uppercase mt-1">{o.payment}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Total</p>
                    <p className="font-black text-[#8E514B]">R$ {o.total.toFixed(2)}</p>
                  </div>
                </div>

                {o.status !== 'Cancelado' && o.status !== 'Finalizado' && (
                  <div className="mt-3">
                    <button onClick={() => cancelOrder(o.id)} className="w-full text-sm font-bold py-2 rounded-md border text-rose-600 border-rose-200 hover:bg-rose-50 transition-colors">
                      Cancelar Pedido
                    </button>
                  </div>
                )}
              </div>
            ))}
            {filteredOrders.length === 0 && <p className="text-center text-gray-500 py-6">Nenhum pedido encontrado.</p>}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-gray-200">
                  <th className="pb-3 px-2">ID do Pedido</th>
                  <th className="pb-3 px-2">Data/Hora</th>
                  <th className="pb-3 px-2">Cliente / Tipo</th>
                  <th className="pb-3 px-2">Total</th>
                  <th className="pb-3 px-2">Status</th>
                  <th className="pb-3 px-2 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-2 font-bold text-gray-900">{o.id}</td>
                    <td className="py-3 px-2 text-gray-600">{new Date(o.date).toLocaleString()}</td>
                    <td className="py-3 px-2">
                      <span className="block font-medium">{o.customer.name || 'Balcão'}</span>
                      <span className="text-xs text-gray-500 uppercase">{o.type}</span>
                    </td>
                    <td className="py-3 px-2 font-bold text-[#8E514B]">R$ {o.total.toFixed(2)}</td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold shadow-sm ${o.status === 'Finalizado' ? 'bg-green-100 text-green-800' : o.status === 'Cancelado' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      {o.status !== 'Cancelado' && o.status !== 'Finalizado' && (
                        <button onClick={() => cancelOrder(o.id)} className="text-sm font-bold text-rose-600 hover:text-rose-800">
                          Cancelar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan="6" className="py-6 text-center text-gray-500">
                      Nenhum pedido encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {adminTab === 'coupons' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
          <div className="md:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 h-fit">
            <h4 className="font-bold text-lg text-gray-800 mb-4">Novo Cupom</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Código</label>
                <input type="text" placeholder="Ex: VERAO20" className="w-full p-2 border rounded-lg uppercase" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })} />
              </div>
              <div className="flex gap-2">
                <div className="w-1/2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Desconto</label>
                  <input type="number" placeholder="10" className="w-full p-2 border rounded-lg" value={newCoupon.discount} onChange={(e) => setNewCoupon({ ...newCoupon, discount: e.target.value })} />
                </div>
                <div className="w-1/2">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tipo</label>
                  <select className="w-full p-2 border rounded-lg" value={newCoupon.type} onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value })}>
                    <option value="percent">% Percentagem</option>
                    <option value="fixed">R$ Fixo</option>
                  </select>
                </div>
              </div>
              <button onClick={handleAddCoupon} className="w-full bg-[#8E514B] text-white py-2 rounded-lg font-bold hover:bg-[#3A2220] transition-colors">
                Criar Cupom
              </button>
            </div>
          </div>

          <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6">
            <h4 className="font-bold text-lg text-gray-800 mb-4">Cupons Ativos</h4>
            <FilterBar
              className="mb-6"
              query={couponQuery}
              onQueryChange={setCouponQuery}
              queryPlaceholder="Buscar cupom (código)"
              selectValue={couponTypeFilter}
              onSelectChange={setCouponTypeFilter}
              selectOptions={couponTypeOptions}
              onClear={() => {
                setCouponQuery('');
                setCouponTypeFilter('Todos');
              }}
              summary={`Mostrando ${filteredCoupons.length} de ${coupons.length}`}
            />
            <div className="md:hidden space-y-3">
              {filteredCoupons.map((c, i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-gray-900">{c.code}</p>
                      <p className="text-sm font-black text-[#8E514B]">{c.type === 'percent' ? `${c.discount}%` : `R$ ${c.discount}`}</p>
                    </div>
                    <button
                      onClick={() => {
                        const updated = coupons.filter((coup) => coup.code !== c.code);
                        setCoupons(updated);
                        CouponService.saveCoupons(updated);
                      }}
                      className="text-sm font-bold px-3 py-2 rounded-md border text-rose-600 border-rose-200 hover:bg-rose-50 transition-colors"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              ))}
              {filteredCoupons.length === 0 && <p className="text-center text-gray-500 py-6">Nenhum cupom encontrado.</p>}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-gray-500 border-b border-gray-200">
                    <th className="pb-3 px-2">Código</th>
                    <th className="pb-3 px-2">Desconto</th>
                    <th className="pb-3 px-2 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCoupons.map((c, i) => (
                    <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-2 font-bold text-gray-900">{c.code}</td>
                      <td className="py-3 px-2 text-[#8E514B] font-bold">{c.type === 'percent' ? `${c.discount}%` : `R$ ${c.discount}`}</td>
                      <td className="py-3 px-2 text-right">
                        <button
                          onClick={() => {
                            const updated = coupons.filter((coup) => coup.code !== c.code);
                            setCoupons(updated);
                            CouponService.saveCoupons(updated);
                          }}
                          className="text-sm font-bold text-rose-600 hover:text-rose-800"
                        >
                          Remover
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredCoupons.length === 0 && (
                    <tr>
                      <td colSpan="3" className="py-6 text-center text-gray-500">
                        Nenhum cupom encontrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {adminTab === 'staff' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 animate-in fade-in duration-300">
          <div className="flex justify-between items-center mb-6 gap-4">
            <div>
              <h4 className="font-bold text-lg text-gray-800">Equipe de Funcionários</h4>
              <p className="text-sm text-gray-500">Gerencie os acessos de Atendentes, Cozinha e Administração.</p>
            </div>
            <button onClick={() => setEditingStaff({ name: '', role: 'attendant', pin: '' })} className="bg-[#8E514B] text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-[#3A2220] transition-colors">
              <Plus size={16} /> <span className="hidden sm:inline">Novo Funcionário</span>
            </button>
          </div>

          <FilterBar
            className="mb-6"
            query={staffQuery}
            onQueryChange={setStaffQuery}
            queryPlaceholder="Buscar funcionário (nome/ID)"
            selectValue={staffRoleFilter}
            onSelectChange={setStaffRoleFilter}
            selectOptions={staffRoleOptions}
            onClear={() => {
              setStaffQuery('');
              setStaffRoleFilter('Todos');
            }}
            summary={`Mostrando ${filteredStaff.length} de ${staff.length}`}
          />

          {editingStaff && (
            <div className="mb-8 bg-gray-50 p-6 rounded-xl border border-gray-200">
              <h5 className="font-bold mb-4">{editingStaff.id ? 'Editar Funcionário' : 'Novo Funcionário'}</h5>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <input type="text" placeholder="Nome do Funcionário" className="p-2 border rounded" value={editingStaff.name} onChange={(e) => setEditingStaff({ ...editingStaff, name: e.target.value })} />
                <select className="p-2 border rounded" value={editingStaff.role} onChange={(e) => setEditingStaff({ ...editingStaff, role: e.target.value })}>
                  <option value="attendant">Atendente (Balcão)</option>
                  <option value="kitchen">Cozinheiro (Monitor da Cozinha)</option>
                  <option value="admin">Administrador</option>
                </select>
                <input type="text" placeholder="PIN de Acesso (Ex: 1234)" maxLength={4} className="p-2 border rounded" value={editingStaff.pin} onChange={(e) => setEditingStaff({ ...editingStaff, pin: e.target.value })} />
              </div>
              <div className="flex gap-2 justify-end">
                <button onClick={() => setEditingStaff(null)} className="px-4 py-2 text-gray-600 font-bold hover:bg-gray-200 rounded">
                  Cancelar
                </button>
                <button onClick={handleSaveStaff} className="px-4 py-2 bg-green-600 text-white font-bold rounded hover:bg-green-700">
                  Salvar Funcionário
                </button>
              </div>
            </div>
          )}

          <div className="md:hidden space-y-3">
            {filteredStaff.map((s) => (
              <div key={s.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 truncate">{s.name}</p>
                    <p className="text-xs text-gray-500">{s.id}</p>
                    <div className="mt-2">
                      <span className={`px-2 py-1 rounded font-bold text-xs ${s.role === 'admin' ? 'bg-purple-100 text-purple-800' : s.role === 'kitchen' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>{s.role}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button onClick={() => setEditingStaff(s)} className="text-sm font-bold px-3 py-2 rounded-md border text-blue-600 border-blue-200 hover:bg-blue-50 transition-colors">
                      Editar
                    </button>
                    {s.role !== 'admin' || staff.filter((x) => x.role === 'admin').length > 1 ? (
                      <button onClick={() => deleteStaff(s.id)} className="text-sm font-bold px-3 py-2 rounded-md border text-rose-600 border-rose-200 hover:bg-rose-50 transition-colors">
                        Excluir
                      </button>
                    ) : (
                      <span className="text-xs text-gray-400 italic px-2 py-2 text-center">Único Admin</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {filteredStaff.length === 0 && <p className="text-center text-gray-500 py-6">Nenhum funcionário encontrado.</p>}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-gray-200">
                  <th className="pb-3 px-2">ID</th>
                  <th className="pb-3 px-2">Nome</th>
                  <th className="pb-3 px-2">Cargo/Acesso</th>
                  <th className="pb-3 px-2">PIN</th>
                  <th className="pb-3 px-2 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredStaff.map((s) => (
                  <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-2 font-medium text-gray-900">{s.id}</td>
                    <td className="py-3 px-2 font-bold">{s.name}</td>
                    <td className="py-3 px-2 text-gray-600 uppercase text-xs">
                      <span className={`px-2 py-1 rounded font-bold ${s.role === 'admin' ? 'bg-purple-100 text-purple-800' : s.role === 'kitchen' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>{s.role}</span>
                    </td>
                    <td className="py-3 px-2 font-mono tracking-widest text-gray-400">****</td>
                    <td className="py-3 px-2 text-right space-x-2">
                      <button onClick={() => setEditingStaff(s)} className="text-sm font-bold px-3 py-1 rounded-md border text-blue-600 border-blue-200 hover:bg-blue-50 transition-colors">
                        Editar
                      </button>
                      {s.role !== 'admin' || staff.filter((x) => x.role === 'admin').length > 1 ? (
                        <button onClick={() => deleteStaff(s.id)} className="text-sm font-bold px-3 py-1 rounded-md border text-rose-600 border-rose-200 hover:bg-rose-50 transition-colors">
                          Excluir
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400 italic px-2">Único Admin</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredStaff.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-gray-500">
                      Nenhum funcionário encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

