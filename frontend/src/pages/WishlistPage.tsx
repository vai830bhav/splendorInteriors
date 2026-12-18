import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useSEO } from '../hooks/useSEO';
import type { Product } from '../types';
import { ProductCard } from '../components/ProductCard';

export function WishlistPage() {
  useSEO({
    title: 'My Wishlist | Splendor Interiors',
    description: 'View and manage your saved furniture and interior design pieces.',
  });

  const { user, wishlistIds, wishlistProducts } = useStore();
  const [guestItems, setGuestItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user || wishlistIds.length === 0) {
      setGuestItems([]);
      return;
    }
    const loadGuestProducts = async () => {
      setLoading(true);
      try {
        const res = await api.get('/products?limit=48');
        const all: Product[] = res.data.products || [];
        setGuestItems(all.filter((p) => wishlistIds.includes(p.id)));
      } catch {
        setGuestItems([]);
      } finally {
        setLoading(false);
      }
    };
    void loadGuestProducts();
  }, [user, wishlistIds]);

  const items = user ? wishlistProducts : guestItems;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
            Saved Selections
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17] mt-1">
            My Wishlist ({items.length})
          </h1>
        </div>
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2C1E16] hover:text-[#94743D]"
        >
          Continue Browsing <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-white border border-[#E3D9C8] animate-pulse" />
      ) : items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E3D9C8] p-12 text-center space-y-4">
          <Heart className="w-10 h-10 text-[#B5945B] mx-auto" />
          <h2 className="font-display text-2xl font-semibold">Your wishlist is empty</h2>
          <p className="text-sm text-[#6E6259] max-w-md mx-auto">
            Tap the heart icon on any sofa, bed, wardrobe, or decor piece to save it for later.
          </p>
          <Link
            to="/products"
            className="inline-block px-7 py-3 rounded-full bg-[#2C1E16] text-white text-sm font-semibold"
          >
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
