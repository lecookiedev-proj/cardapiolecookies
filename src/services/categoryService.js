import { LocalStorageService } from './localStorageService';
import { INITIAL_CATEGORIES } from '../domain/initialData';

const CATEGORIES_KEY = 'lecookies_categories_v2';

export const CategoryService = {
  getCategories() {
    return LocalStorageService.get(CATEGORIES_KEY, INITIAL_CATEGORIES);
  },
  saveCategories(categories) {
    LocalStorageService.set(CATEGORIES_KEY, categories);
  }
};

