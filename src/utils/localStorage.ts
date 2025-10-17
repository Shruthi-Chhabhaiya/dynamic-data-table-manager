import { TableState } from '@/types';

const STORAGE_KEY = 'table-manager-state';

export const saveToLocalStorage = (state: Partial<TableState>) => {
  try {
    const dataToSave = {
      columns: state.columns,
      darkMode: state.darkMode,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

export const loadFromLocalStorage = (): Partial<TableState> | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
  }
  return null;
};
