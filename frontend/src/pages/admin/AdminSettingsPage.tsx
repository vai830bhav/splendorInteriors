import { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../../lib/api';
import { useStore } from '../../context/StoreContext';
import { useSEO } from '../../hooks/useSEO';
import type { HomepageBanner } from '../../types';

interface CouponItem {
  id: string;
  code: string;
  description: string | null;
  discountType: 'PERCENT' | 'FIXED';
  discountValue: number | string;
  minOrderAmount: number | string;
  isActive: boolean;
}

export function AdminSettingsPage() {
  useSEO({ title: 'Admin Website Settings | Splendor Interiors' });
  const { config, refreshConfig, showToast } = useStore();

  const [settings, setSettings] = useState<Record<string, string>>({});
  const [banners, setBanners] = useState<HomepageBanner[]>([]);
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [saving, setSaving] = useState(false);

  const [newBanner, setNewBanner] = useState({
    title: '',
    subtitle: '',
    ctaText: 'Explore Collection',
    ctaLink: '/products',
    imageUrl: '/images/hero-living.jpg',
    placement: 'HERO' as HomepageBanner['placement'],
  });

  const [newCoupon, setNewCoupon] = useState({
    code: '',
    description: '',
    discountType: 'PERCENT' as 'PERCENT' | 'FIXED',
    discountValue: 10,
    minOrderAmount: 10000,
  });

  useEffect(() => {
    const load = async () => {
      const [setRes, banRes, coupRes] = await Promise.all([
        api.get('/admin/settings'),
        api.get('/admin/banners'),
        api.get('/admin/coupons'),
      ]);
      setSettings(setRes.data.settings || {});
      setBanners(banRes.data.banners || []);
      setCoupons(coupRes.data.coupons || []);
    };
    void load();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/settings', settings);
      await refreshConfig();
      showToast('Store settings saved');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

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
        ctaText: 'Explore Collection',
        ctaLink: '/products',
        imageUrl: '/images/hero-living.jpg',
        placement: 'HERO',
      });
      showToast('Banner added');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDeleteBanner = async (id: string) => {
    try {
      await api.delete(`/admin/banners/${id}`);
      setBanners((prev) => prev.filter((b) => b.id !== id));
      showToast('Banner removed', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/coupons', {
        ...newCoupon,
        discountValue: Number(newCoupon.discountValue),
        minOrderAmount: Number(newCoupon.minOrderAmount),
        isActive: true,
      });
      setCoupons((prev) => [res.data.coupon, ...prev]);
      setNewCoupon({
        code: '',
        description: '',
        discountType: 'PERCENT',
        discountValue: 10,
        minOrderAmount: 10000,
      });
      showToast('Showroom offer code created');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    try {
      await api.delete(`/admin/coupons/${id}`);
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      showToast('Offer code removed', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">
          Website Settings &amp; Store Configuration
        </h1>
        <p className="text-xs text-[#6E6259]">
          Configure primary WhatsApp contact, business hours, showroom banners, and promotional
          reference codes.
        </p>
      </div>

      {/* Image Storage Status Card */}
      <div className="bg-white rounded-2xl border border-[#E3D9C8] p-4 flex items-center justify-between text-xs">
        <div>
          <p className="font-semibold text-[#1F1A17]">Image Storage Provider</p>
          <p className="text-[#6E6259]">
            {config?.storage?.cloudinaryConfigured
              ? 'Cloudinary cloud storage active (persistent across Render deployments)'
              : 'Local /uploads active — configure CLOUDINARY_* env vars in Render for persistent cloud image uploads'}
          </p>
        </div>
        <CheckCircle2
          className={`w-5 h-5 ${
            config?.storage?.cloudinaryConfigured ? 'text-[#1E6E43]' : 'text-[#B5945B]'
          }`}
        />
      </div>

      {/* General & WhatsApp Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white rounded-3xl border border-[#E3D9C8] p-6 sm:p-8 space-y-5"
      >
        <h2 className="font-display text-2xl font-semibold">Showroom, WhatsApp &amp; Content</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-[#6E6259] mb-1">
              Primary WhatsApp Contact Name
            </label>
            <select
              value={settings.primaryWhatsappName || 'Chinni'}
              onChange={(e) => {
                const name = e.target.value;
                const map: Record<string, string> = {
                  Chinni: '8341162234',
                  Sudhakar: '9866237360',
                  Manohar: '9491115400',
                };
                setSettings({
                  ...settings,
                  primaryWhatsappName: name,
                  primaryWhatsappNumber: map[name] || settings.primaryWhatsappNumber,
                });
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
            >
              <option value="Chinni">Chinni (8341162234)</option>
              <option value="Sudhakar">Sudhakar (9866237360)</option>
              <option value="Manohar">Manohar (9491115400)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#6E6259] mb-1">
              Primary WhatsApp Number
            </label>
            <input
              type="text"
              value={settings.primaryWhatsappNumber || ''}
              onChange={(e) => setSettings({ ...settings, primaryWhatsappNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#6E6259] mb-1">
              Announcement Bar Text
            </label>
            <input
              type="text"
              value={settings.announcementText || ''}
              onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-[#6E6259] mb-1">Hero Headline</label>
            <input
              type="text"
              value={settings.heroHeadline || ''}
              onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#6E6259] mb-1">Hero Subtitle</label>
            <input
              type="text"
              value={settings.heroSubtitle || ''}
              onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
            />
          </div>
        </div>

        <div className="text-sm">
          <label className="block text-xs font-semibold text-[#6E6259] mb-1">
            Business Hours JSON (Editable)
          </label>
          <textarea
            rows={2}
            value={settings.businessHoursJson || ''}
            onChange={(e) => setSettings({ ...settings, businessHoursJson: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] font-mono text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-7 py-3 rounded-full bg-[#2C1E16] text-white text-xs font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>

      {/* Banners & Promotional Showroom Coupons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-[#E3D9C8] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold">Homepage Banners</h2>
          <form onSubmit={handleCreateBanner} className="grid grid-cols-2 gap-2 text-xs">
            <input
              type="text"
              required
              placeholder="Banner Title"
              value={newBanner.title}
              onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
              className="col-span-2 px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
            />
            <input
              type="text"
              required
              placeholder="Image URL"
              value={newBanner.imageUrl}
              onChange={(e) => setNewBanner({ ...newBanner, imageUrl: e.target.value })}
              className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
            />
            <select
              value={newBanner.placement}
              onChange={(e) =>
                setNewBanner({
                  ...newBanner,
                  placement: e.target.value as HomepageBanner['placement'],
                })
              }
              className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
            >
              <option value="HERO">HERO</option>
              <option value="PROMO_PRIMARY">PROMO_PRIMARY</option>
              <option value="PROMO_SECONDARY">PROMO_SECONDARY</option>
              <option value="INSPIRATION">INSPIRATION</option>
            </select>
            <button
              type="submit"
              className="col-span-2 inline-flex items-center justify-center gap-1 py-2 rounded-full bg-[#2C1E16] text-white font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Add Banner
            </button>
          </form>

          <div className="space-y-2 text-xs">
            {banners.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#EFE9DF]"
              >
                <div>
                  <p className="font-semibold">{b.title}</p>
                  <p className="text-[11px] text-[#6E6259]">{b.placement}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteBanner(b.id)}
                  className="text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E3D9C8] p-6 space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold">Showroom Offer Codes</h2>
            <p className="text-[11px] text-[#6E6259]">
              Reference offer codes for showroom visits and WhatsApp quotes (online checkout is
              disabled).
            </p>
          </div>
          <form onSubmit={handleCreateCoupon} className="grid grid-cols-2 gap-2 text-xs">
            <input
              type="text"
              required
              placeholder="CODE (e.g. FESTIVE15)"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
              className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] uppercase"
            />
            <select
              value={newCoupon.discountType}
              onChange={(e) =>
                setNewCoupon({
                  ...newCoupon,
                  discountType: e.target.value as 'PERCENT' | 'FIXED',
                })
              }
              className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
            >
              <option value="PERCENT">Percent (%)</option>
              <option value="FIXED">Flat (₹)</option>
            </select>
            <input
              type="number"
              required
              placeholder="Value"
              value={newCoupon.discountValue}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })
              }
              className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
            />
            <input
              type="number"
              required
              placeholder="Min Value (₹)"
              value={newCoupon.minOrderAmount}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, minOrderAmount: Number(e.target.value) })
              }
              className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE]"
            />
            <button
              type="submit"
              className="col-span-2 inline-flex items-center justify-center gap-1 py-2 rounded-full bg-[#2C1E16] text-white font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Create Offer Code
            </button>
          </form>

          <div className="space-y-2 text-xs">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#EFE9DF]"
              >
                <div>
                  <p className="font-bold text-[#1F1A17]">{c.code}</p>
                  <p className="text-[11px] text-[#6E6259]">
                    {c.discountType === 'PERCENT'
                      ? `${c.discountValue}% off`
                      : `₹${c.discountValue} off`}{' '}
                    · Min ₹{c.minOrderAmount}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteCoupon(c.id)}
                  className="text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
