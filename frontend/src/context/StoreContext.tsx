import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STORE_CONFIG } from '../data/storeConfig';
import { getCategoriesWithCounts } from '../lib/catalogService';
import type { Category, Product, PublicStoreConfig } from '../types';

const THEME_STORAGE_KEY = 'splendor_theme';
export type ThemeMode = 'light' | 'dark';

interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  config: PublicStoreConfig;
  categories: Category[];
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [config] = useState<PublicStoreConfig>(STORE_CONFIG);
  const [categories] = useState<Category[]>(() => getCategoriesWithCounts());
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        config,
        categories,
        quickViewProduct,
        setQuickViewProduct,
        theme,
        setTheme,
        toggleTheme,
        showToast,
      }}
    >
      {children}

      {/* Floating Toasts */}
      <div className="fixed top-20 right-4 z-[70] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-3 rounded-lg shadow-lg border text-sm font-medium transition-all ${
              t.type === 'error'
                ? 'bg-[#3D1B18] text-white border-[#7C3A33]'
                : t.type === 'info'
                  ? 'bg-[#2C1E16] text-[#FAF7F2] border-[#B5945B]/40'
                  : 'bg-[#2C1E16] text-[#FAF7F2] border-[#B5945B]'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
