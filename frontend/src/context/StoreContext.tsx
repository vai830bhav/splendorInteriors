import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, AUTH_TOKEN_KEY, getApiErrorMessage } from '../lib/api';
import type { Category, Product, PublicStoreConfig, User } from '../types';

const GUEST_WISHLIST_KEY = 'splendor_guest_wishlist';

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
  wishlistIds: string[];
  wishlistProducts: Product[];
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  refreshWishlist: () => Promise<void>;
  refreshConfig: () => Promise<void>;
  toggleWishlist: (product: Product) => Promise<void>;
  loginUser: (userData: User, token: string) => Promise<void>;
  logoutUser: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const FALLBACK_CONFIG: PublicStoreConfig = {
  businessName: 'Splendor Interiors',
  businessAddress:
    '89-25-31/3, Beside SBI, Sai Nagar, Morampudi, Rajamahendravaram, Andhra Pradesh, India.',
  instagramHandle: 'splendor_interior_rjy',
  instagramUrl: 'https://www.instagram.com/splendor_interior_rjy/',
  primaryWhatsappName: 'Chinni',
  primaryWhatsappNumber: '8341162234',
  contacts: [
    { name: 'Chinni', phone: '8341162234', role: 'Design & Sales Lead' },
    { name: 'Sudhakar', phone: '9866237360', role: 'Furniture & Custom Orders' },
    { name: 'Manohar', phone: '9491115400', role: 'Interior Projects & Delivery' },
  ],
  businessHours: [
    { day: 'Monday - Saturday', hours: '10:00 AM - 8:30 PM' },
    { day: 'Sunday', hours: '11:00 AM - 6:00 PM' },
  ],
  announcementText:
    'Visit Our Morampudi Showroom in Rajamahendravaram · Call or WhatsApp 8341162234 for Custom Quotes',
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
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [guestWishlistIds, setGuestWishlistIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
      const parsed = raw ? (JSON.parse(raw) as unknown[]) : [];
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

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

  const refreshWishlist = useCallback(async () => {
    if (!localStorage.getItem(AUTH_TOKEN_KEY)) {
      setWishlistProducts([]);
      return;
    }
    try {
      const res = await api.get('/wishlist');
      setWishlistProducts(res.data.items || []);
    } catch {
      setWishlistProducts([]);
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
      await refreshWishlist();
    };
    void init();
  }, [refreshConfig, refreshWishlist]);

  const wishlistIds = user ? wishlistProducts.map((p) => p.id) : guestWishlistIds;

  const toggleWishlist = useCallback(
    async (product: Product) => {
      if (user) {
        const exists = wishlistProducts.some((p) => p.id === product.id);
        try {
          if (exists) {
            await api.delete(`/wishlist/${product.id}`);
            setWishlistProducts((prev) => prev.filter((p) => p.id !== product.id));
            showToast('Removed from saved items', 'info');
          } else {
            await api.post('/wishlist', { productId: product.id });
            setWishlistProducts((prev) => [product, ...prev]);
            showToast('Saved to wishlist');
          }
        } catch (err) {
          showToast(getApiErrorMessage(err), 'error');
        }
        return;
      }

      setGuestWishlistIds((prev) => {
        const exists = prev.includes(product.id);
        const next = exists ? prev.filter((id) => id !== product.id) : [product.id, ...prev];
        localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
        showToast(exists ? 'Removed from saved items' : 'Saved to wishlist', exists ? 'info' : 'success');
        return next;
      });
    },
    [user, wishlistProducts, showToast]
  );

  const loginUser = useCallback(
    async (userData: User, token: string) => {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
      setUser(userData);
      await refreshWishlist();
    },
    [refreshWishlist]
  );

  const logoutUser = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setUser(null);
    setWishlistProducts([]);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        config,
        categories,
        wishlistIds,
        wishlistProducts,
        quickViewProduct,
        setQuickViewProduct,
        showToast,
        refreshWishlist,
        refreshConfig,
        toggleWishlist,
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
