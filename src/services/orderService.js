import { LocalStorageService } from './localStorageService';

const ORDERS_KEY = 'lecookies_orders';

export const OrderService = {
  getOrders() {
    return LocalStorageService.get(ORDERS_KEY, []);
  },
  saveOrder(order) {
    const orders = OrderService.getOrders();
    const newOrder = { ...order, id: `PED-${Math.floor(Math.random() * 10000)}`, date: new Date().toISOString() };
    LocalStorageService.set(ORDERS_KEY, [newOrder, ...orders]);
    return newOrder;
  },
  updateStatus(orderId, newStatus) {
    const orders = OrderService.getOrders();
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o));
    LocalStorageService.set(ORDERS_KEY, updated);
    return updated;
  }
};

