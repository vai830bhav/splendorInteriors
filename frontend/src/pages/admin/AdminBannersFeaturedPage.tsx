import { useEffect, useState } from 'react';
import { AlertCircle, Image as ImageIcon, Plus, Sparkles, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../../lib/api';
import { useStore } from '../../context/StoreContext';
import { useSEO } from '../../hooks/useSEO';
import { formatINR } from '../../lib/format';
import type { HomepageBanner, Product } from '../../types';

export function AdminBannersFeaturedPage() {
  useSEO({ title: 'Banners & Featured Products | Splendor Admin' });
  const { showToast } = useStore();

  const [banners, setBanners] = useState<HomepageBanner[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newBanner, setNewBanner] = useState({
    title: '',
    subtitle: '',
    ctaText: 'Explore Collection',
    ctaLink: '/products',
    imageUrl: '/images/hero-living.jpg',
    placement: 'HERO' as HomepageBanner['placement'],
  });

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [banRes, prodRes] = await Promise.all([
        api.get('/admin/banners'),
        api.get('/admin/products'),
      ]);
      setBanners(banRes.data.banners || []);
      setProducts(prodRes.data.products || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load merchandising data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/banners', {
        ...newBanner,
        sortOrder: banners.length + 1,
        isActive: true,
      });
      setBanners((prev) => [...prev, res.data.banner]);
      setNewBanner({
        title: '',
        subtitle: '',
        ctaText: 'Shop Now',
        ctaLink: '/shop',
        imageUrl: '/images/hero-living.jpg',
        placement: 'HERO',
      });
      showToast('Homepage banner added');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleToggleBannerActive = async (banner: HomepageBanner) => {
    try {
      const res = await api.put(`/admin/banners/${banner.id}`, {
        title: banner.title,
        subtitle: banner.subtitle,
        ctaText: banner.ctaText,
        ctaLink: banner.ctaLink,
        imageUrl: banner.imageUrl,
        placement: banner.placement,
        sortOrder: banner.sortOrder,
        isActive: !banner.isActive,
      });
      setBanners((prev) => prev.map((b) => (b.id === banner.id ? res.data.banner : b)));
      showToast('Banner visibility updated');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDeleteBanner = async (id: string) => {
    try {
      await api.delete(`/admin/banners/${id}`);
      setBanners((prev) => prev.filter((b) => b.id !== id));
      showToast('Banner deleted', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleToggleProductFlag = async (
    product: Product,
    field: 'isFeatured' | 'isBestSeller' | 'isNewArrival' | 'isActive'
  ) => {
    try {
      const res = await api.patch(`/admin/products/${product.id}/flags`, {
        [field]: !product[field],
      });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? res.data.product : p)));
      showToast('Storefront placement updated');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">
          Homepage Banners &amp; Featured Merchandising
        </h1>
        <p className="text-xs text-[#6E6259]">
          Control hero/promotional banners and curate Featured, Best Seller, and New Arrival sections
          on the customer storefront.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-[#FDF4F3] border border-[#E8C0BC] text-xs text-[#8E2B22] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-[#E3D9C8] p-8 text-sm text-[#6E6259]">
          Loading banners and featured products...
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Homepage Banners */}
          <div className="xl:col-span-5 bg-white rounded-3xl border border-[#E3D9C8] p-6 space-y-5">
            <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-[#B5945B]" /> Homepage Banners
            </h2>

            <form onSubmit={handleCreateBanner} className="space-y-3 text-xs">
              <input
                type="text"
                required
                placeholder="Banner Headline *"
                value={newBanner.title}
                onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
              />
              <input
                type="text"
                placeholder="Subtitle"
                value={newBanner.subtitle}
                onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="CTA Text"
                  value={newBanner.ctaText}
                  onChange={(e) => setNewBanner({ ...newBanner, ctaText: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
                />
                <input
                  type="text"
                  placeholder="CTA Link (/shop)"
                  value={newBanner.ctaLink}
                  onChange={(e) => setNewBanner({ ...newBanner, ctaLink: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Image URL"
                  value={newBanner.imageUrl}
                  onChange={(e) => setNewBanner({ ...newBanner, imageUrl: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
                />
                <select
                  value={newBanner.placement}
                  onChange={(e) =>
                    setNewBanner({
                      ...newBanner,
                      placement: e.target.value as HomepageBanner['placement'],
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
                >
                  <option value="HERO">HERO</option>
                  <option value="PROMO_PRIMARY">PROMO_PRIMARY</option>
                  <option value="PROMO_SECONDARY">PROMO_SECONDARY</option>
                  <option value="INSPIRATION">INSPIRATION</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#2C1E16] text-white font-semibold"
              >
                <Plus className="w-4 h-4" /> Add Banner
              </button>
            </form>

            <div className="space-y-2.5">
              {banners.map((b) => (
                <div
                  key={b.id}
                  className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EFE9DF] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={b.imageUrl}
                      alt={b.title}
                      className="w-14 h-10 rounded-lg object-cover bg-[#EFE9DF] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#1F1A17] truncate">{b.title}</p>
                      <p className="text-[11px] text-[#6E6259]">
                        {b.placement} · {b.isActive ? 'Visible' : 'Hidden'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleToggleBannerActive(b)}
                      className="px-2.5 py-1 rounded-full bg-white border border-[#D8CDBE] text-[11px] font-semibold"
                    >
                      {b.isActive ? 'Hide' : 'Show'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteBanner(b.id)}
                      className="text-red-700 p-1"
                      aria-label="Delete banner"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Featured Products Toggles */}
          <div className="xl:col-span-7 bg-white rounded-3xl border border-[#E3D9C8] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#B5945B]" /> Homepage Product Curation
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] border-b border-[#E3D9C8] uppercase text-[#6E6259]">
                  <tr>
                    <th className="p-3">Product</th>
                    <th className="p-3 text-center">Featured</th>
                    <th className="p-3 text-center">Best Seller</th>
                    <th className="p-3 text-center">New Arrival</th>
                    <th className="p-3 text-center">Visible</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE2]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="p-3">
                        <p className="font-semibold text-[#1F1A17]">{p.name}</p>
                        <p className="text-[11px] text-[#6E6259]">
                          {p.category?.name} · {formatINR(p.basePrice)}
                        </p>
                      </td>
                      {(
                        ['isFeatured', 'isBestSeller', 'isNewArrival', 'isActive'] as const
                      ).map((flag) => (
                        <td key={flag} className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={p[flag]}
                            onChange={() => void handleToggleProductFlag(p, flag)}
                            className="w-4 h-4 accent-[#2C1E16] cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
