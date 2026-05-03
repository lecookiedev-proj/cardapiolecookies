import { useEffect, useState } from 'react';
import { CategoryService } from '../services/categoryService';
import { CouponService } from '../services/couponService';
import { OrderService } from '../services/orderService';
import { ProductService } from '../services/productService';
import { StaffService } from '../services/staffService';

export function useAppModel() {
  const [view, setView] = useState('customer');
  const [currentUser, setCurrentUser] = useState(null);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [staff, setStaff] = useState([]);
  const [categories, setCategories] = useState([]);

  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);
  const [variantModalProduct, setVariantModalProduct] = useState(null);

  useEffect(() => {
    setOrders(OrderService.getOrders());
    setProducts(ProductService.getProducts());
    setCoupons(CouponService.getCoupons());
    setStaff(StaffService.getStaff());
    setCategories(CategoryService.getCategories());
  }, []);

  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountAmount = appliedCoupon
    ? appliedCoupon.type === 'percent'
      ? cartSubtotal * (appliedCoupon.discount / 100)
      : appliedCoupon.discount
    : 0;
  const cartTotal = Math.max(0, cartSubtotal - discountAmount);

  const handleProductClick = (product) => {
    if (product.variants && product.variants.length > 1) {
      setVariantModalProduct(product);
    } else {
      addToCart(product, product.variants ? product.variants[0] : { name: 'Unidade', price: product.price });
    }
  };

  const addToCart = (product, variant) => {
    const cartItemId = `${product.id}-${variant.name}`;
    setCart((prev) => {
      const exists = prev.find((item) => item.cartItemId === cartItemId);
      if (exists) {
        return prev.map((item) => (item.cartItemId === cartItemId ? { ...item, qty: item.qty + 1 } : item));
      }
      return [
        ...prev,
        { ...product, cartItemId, price: Number(variant.price), variantName: variant.name, qty: 1 }
      ];
    });
  };

  const updateQty = (cartItemId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.cartItemId === cartItemId) return { ...item, qty: Math.max(0, item.qty + delta) };
          return item;
        })
        .filter((item) => item.qty > 0)
    );
  };

  const handleCheckout = (orderData) => {
    const newOrder = OrderService.saveOrder({
      items: cart,
      subtotal: cartSubtotal,
      discount: discountAmount,
      total: cartTotal + (orderData.type === 'delivery' ? 8 : 0),
      status: 'Novo',
      type: orderData.type,
      customer: orderData.customer,
      payment: orderData.payment,
      cash: orderData.cash || null,
      source: view === 'attendant' ? 'balcao' : 'online',
      attendantName: currentUser?.name || null
    });
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setAppliedCoupon(null);
    setLastOrder(newOrder);
    setIsCartOpen(false);
    setCheckoutStep(3);
  };

  const handleLogin = (pin) => {
    const user = staff.find((u) => u.pin === pin);
    if (user) {
      setCurrentUser(user);
      setView(user.role);
    } else {
      alert('Senha incorreta');
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setView('customer');
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(OrderService.updateStatus(orderId, newStatus));
  };

  return {
    view,
    setView,
    currentUser,
    setCurrentUser,
    products,
    setProducts,
    orders,
    setOrders,
    coupons,
    setCoupons,
    staff,
    setStaff,
    categories,
    setCategories,
    cart,
    setCart,
    isCartOpen,
    setIsCartOpen,
    checkoutStep,
    setCheckoutStep,
    appliedCoupon,
    setAppliedCoupon,
    lastOrder,
    setLastOrder,
    variantModalProduct,
    setVariantModalProduct,
    cartSubtotal,
    discountAmount,
    cartTotal,
    handleProductClick,
    addToCart,
    updateQty,
    handleCheckout,
    handleLogin,
    logout,
    updateOrderStatus
  };
}

