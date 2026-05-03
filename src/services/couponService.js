import { LocalStorageService } from './localStorageService';

const COUPONS_KEY = 'lecookies_coupons';

export const CouponService = {
  getCoupons() {
    return LocalStorageService.get(COUPONS_KEY, [{ code: 'PRIMEIRACOMPRA', discount: 10, type: 'percent' }]);
  },
  saveCoupons(coupons) {
    LocalStorageService.set(COUPONS_KEY, coupons);
  }
};

