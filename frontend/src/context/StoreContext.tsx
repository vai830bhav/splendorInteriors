import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, AUTH_TOKEN_KEY } from '../lib/api';
import type { Category, Product, PublicStoreConfig, User } from '../types';

const THEME_STORAGE_KEY = 'splendor_theme';
export type ThemeMode = 'light' | 'dark';

interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  user: User | null;
  authLoading: boolean;
  config: PublicStoreConfig | null;
  categories: Category[];
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  refreshConfig: () => Promise<void>;
  loginUser: (userData: User, token: string) => Promise<void>;
  logoutUser: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const FALLBACK_CONFIG: PublicStoreConfig = {
  businessName: 'Splendor Interiors',
  businessAddress:
    '89-25-31/3, Beside SBI, Sai Nagar, Morampudi, Rajamahendravaram, Andhra Pradesh, India.',
  instagramHandle: 'splendor_interiors_rjy',
  instagramUrl: 'https://www.instagram.com/splendor_interiors_rjy/',
  primaryWhatsappName: 'Chinni',
  primaryWhatsappNumber: '8341162234',
  contacts: [
    { name: 'Chinni', phone: '8341162234', role: 'Design & Sales Lead' },
    { name: 'Sudhakar', phone: '9866237360', role: 'Furniture & Custom Orders' },
  ],
  businessHours: [
    { day: 'Monday – Saturday', hours: '9:30 AM – 7:00 PM' },
    { day: 'Sunday', hours: 'Closed' },
  ],
  announcementText: 'Complimentary Interior Consultation in Rajamahendravaram',
  heroHeadline: 'Transform Your House Into Your Dream Home',
  heroSubtitle: 'Discover elegant furniture and beautiful interiors crafted for your lifestyle.',
  aboutStory: '',
  testimonials: [],
  storage: { cloudinaryConfigured: false },
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [config, setConfig] = useState<PublicStoreConfig | null>(FALLBACK_CONFIG);
  const [categories, setCategories] = useState<Category[]>([]);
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

  const refreshConfig = useCallback(async () => {
    const [cfgResult, catResult] = await Promise.allSettled([
      api.get('/config/public'),
      api.get('/categories'),
    ]);

    if (cfgResult.status === 'fulfilled') {
      if (cfgResult.value.data?.config) {
        setConfig(cfgResult.value.data.config);
      }
    } else {
      console.error('Failed to load public store config:', cfgResult.reason);
    }

    if (catResult.status === 'fulfilled') {
      const payload = catResult.value.data;
      const list = Array.isArray(payload?.categories)
        ? payload.categories
        : Array.isArray(payload)
          ? payload
          : null;
      if (list) {
        setCategories(list);
      }
    } else {
      console.error('Failed to load categories:', catResult.reason);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      await refreshConfig();
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      if (token) {
        try {
          const meRes = await api.get('/auth/me');
          setUser(meRes.data.user);
        } catch {
          localStorage.removeItem(AUTH_TOKEN_KEY);
          setUser(null);
        }
      }
      setAuthLoading(false);
    };
    void init();
  }, [refreshConfig]);

  const loginUser = useCallback(async (userData: User, token: string) => {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    setUser(userData);
  }, []);

  const logoutUser = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setUser(null);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        config,
        categories,
        quickViewProduct,
        setQuickViewProduct,
        theme,
        setTheme,
        toggleTheme,
        showToast,
        refreshConfig,
        loginUser,
        logoutUser,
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
