import { LocalStorageService } from './localStorageService';
import { STAFF_USERS } from '../domain/initialData';

const STAFF_KEY = 'lecookies_staff';

export const StaffService = {
  getStaff() {
    return LocalStorageService.get(STAFF_KEY, STAFF_USERS);
  },
  saveStaff(staff) {
    LocalStorageService.set(STAFF_KEY, staff);
  }
};

