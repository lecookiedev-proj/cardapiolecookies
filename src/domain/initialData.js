export const INITIAL_PRODUCTS = [
  { id: 1, name: 'Cookie Tradicional', category: 'Tradicionais', price: 12.0, desc: 'Massa de baunilha com gotas de chocolate belga.', img: '/assets/product-placeholder.svg', stock: 50 },
  { id: 2, name: 'Red Velvet', category: 'Recheados', price: 16.0, desc: 'Massa red velvet com recheio cremoso de cream cheese.', img: '/assets/product-placeholder.svg', stock: 30 },
  { id: 3, name: 'Pistache Supremo', category: 'Recheados', price: 18.0, desc: 'Massa especial com pedaços e recheio de creme de pistache.', img: '/assets/product-placeholder.svg', stock: 20 },
  { id: 4, name: "Cookie Ninho c/ Nutella", category: 'Recheados', price: 17.0, desc: 'Massa de leite ninho, recheado com pura Nutella.', img: '/assets/product-placeholder.svg', stock: 25 },
  { id: 5, name: 'Brownie Cookie', category: 'Tradicionais', price: 14.0, desc: 'Metade cookie, metade brownie. O melhor dos dois mundos.', img: '/assets/product-placeholder.svg', stock: 40 },
  { id: 6, name: "S'mores Cookie", category: 'Tradicionais', price: 15.0, desc: 'Massa com gotas de chocolate e marshmallow tostado.', img: '/assets/product-placeholder.svg', stock: 30 },
  { id: 7, name: 'Cookie Trufado Morango', category: 'Trufados', price: 19.0, desc: 'Massa de cacau com trufa de morango e chocolate branco.', img: '/assets/product-placeholder.svg', stock: 15 },
  { id: 8, name: 'Torta Cookie (Fatia)', category: 'Sobremesas', price: 22.0, desc: 'Fatia generosa da nossa torta cookie recheada.', img: '/assets/product-placeholder.svg', stock: 10 },
  { id: 9, name: 'Combo Casal', category: 'Combos', price: 45.0, desc: '2 cookies tradicionais + 2 recheados + 2 bebidas.', img: '/assets/product-placeholder.svg', stock: 15 },
  { id: 10, name: 'Caixa Presente (6 unid)', category: 'Combos', price: 85.0, desc: 'Caixa premium com 6 cookies à sua escolha.', img: '/assets/product-placeholder.svg', stock: 10 },
  { id: 11, name: 'Café Gelado', category: 'Bebidas', price: 15.0, desc: 'Iced Coffee com caramelo salgado.', img: '/assets/product-placeholder.svg', stock: 50 },
  { id: 12, name: 'Milkshake de Cookie', category: 'Bebidas', price: 22.0, desc: 'Sorvete de baunilha batido com cookie.', img: '/assets/product-placeholder.svg', stock: 20 },
  { id: 13, name: 'Soda Italiana Limão', category: 'Bebidas', price: 12.0, desc: 'Bebida refrescante com xarope de limão siciliano.', img: '/assets/product-placeholder.svg', stock: 40 },
  { id: 14, name: 'Biscoitos Amanteigados', category: 'Tradicionais', price: 35.0, variants: [{ name: '300g', price: 35.0 }, { name: '500g', price: 60.0 }], desc: 'Deliciosos biscoitos amanteigados. Escolha o tamanho ideal.', img: '/assets/product-placeholder.svg', stock: 50 }
];

export const INITIAL_CATEGORIES = ['Tradicionais', 'Recheados', 'Trufados', 'Sobremesas', 'Combos', 'Bebidas'];

export const STAFF_USERS = [
  { id: 'u1', name: 'Atendente 1', role: 'attendant', pin: '1234' },
  { id: 'u2', name: 'Atendente 2', role: 'attendant', pin: '1111' },
  { id: 'u3', name: 'Cozinha', role: 'kitchen', pin: '2222' },
  { id: 'u4', name: 'Administrador', role: 'admin', pin: '9999' }
];

