import { LocalStorageService } from './localStorageService';
import { INITIAL_PRODUCTS } from '../domain/initialData';

const PRODUCTS_KEY = 'lecookies_products_v2';

function normalizeProducts(products) {
  const fallbackImg = '/assets/product-placeholder.svg';
  return (products || []).map((p) => ({
    ...p,
    img:
      !p.img ||
      String(p.img).includes('images.unsplash.com') ||
      String(p.img).includes('via.placeholder.com')
        ? fallbackImg
        : p.img,
    variants: p.variants && p.variants.length > 0 ? p.variants : [{ name: 'Unidade', price: p.price }]
  }));
}

export const ProductService = {
  getProducts() {
    const prods = LocalStorageService.get(PRODUCTS_KEY, INITIAL_PRODUCTS);
    const normalized = normalizeProducts(prods);
    const changed =
      Array.isArray(prods) &&
      prods.length === normalized.length &&
      prods.some((p, idx) => (p?.img || '') !== (normalized[idx]?.img || ''));
    if (changed) LocalStorageService.set(PRODUCTS_KEY, normalized);
    return normalized;
  },
  saveProducts(products) {
    LocalStorageService.set(PRODUCTS_KEY, products);
  }
};

