import { useEffect, useState } from 'react';
import { AlertCircle, Boxes, RefreshCw, Save } from 'lucide-react';
import { api, getApiErrorMessage } from '../../lib/api';
import { useStore } from '../../context/StoreContext';
import { useSEO } from '../../hooks/useSEO';
import { formatINR } from '../../lib/format';
import type { Product } from '../../types';

export function AdminInventoryPage() {
  useSEO({ title: 'Inventory & Stock Management | Splendor Admin' });
  const { showToast } = useStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');
  const [search, setSearch] = useState('');
  const [stockDrafts, setStockDrafts] = useState<Record<string, number>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadInventory = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(
        `/admin/products${search ? `?search=${encodeURIComponent(search)}` : ''}`
      );
      const list: Product[] = res.data.products || [];
      setProducts(list);
      const drafts: Record<string, number> = {};
      for (const p of list) {
        drafts[`p-${p.id}`] = p.stock;
        for (const v of p.variants) {
          drafts[`v-${p.id}-${v.id}`] = v.stock;
        }
      }
      setStockDrafts(drafts);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load inventory.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadInventory();
  }, [search]);

  const handleSaveStock = async (productId: string, variantId?: string) => {
    const key = variantId ? `v-${productId}-${variantId}` : `p-${productId}`;
    const nextStock = Number(stockDrafts[key] ?? 0);
    if (!Number.isInteger(nextStock) || nextStock < 0) {
      showToast('Stock must be a non-negative integer.', 'error');
      return;
    }

    setSavingKey(key);
    try {
      const res = await api.patch(`/admin/inventory/${productId}`, {
        stock: nextStock,
        ...(variantId ? { variantId } : {}),
      });
      setProducts((prev) => prev.map((p) => (p.id === productId ? res.data.product : p)));
      showToast('Inventory updated');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update stock'), 'error');
    } finally {
      setSavingKey(null);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (filter === 'out') return p.stock === 0 || p.variants.some((v) => v.stock === 0);
    if (filter === 'low') return p.stock <= 4 || p.variants.some((v) => v.stock <= 4);
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A17] flex items-center gap-2.5">
            <Boxes className="w-7 h-7 text-[#B5945B]" /> Inventory &amp; Stock Control
          </h1>
          <p className="text-xs text-[#6E6259]">
            Adjust base product and variant stock counts in real time across the storefront.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All (${products.length})` },
            { id: 'low', label: 'Low Stock (<=4)' },
            { id: 'out', label: 'Out of Stock' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id as 'all' | 'low' | 'out')}
              className={`px-4 py-2 rounded-full text-xs font-semibold ${
                filter === btn.id
                  ? 'bg-[#2C1E16] text-white'
                  : 'bg-white border border-[#D8CDBE] text-[#2C1E16]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search inventory by product name or SKU..."
          className="w-full sm:w-80 px-4 py-2.5 rounded-full bg-white border border-[#D8CDBE] text-sm"
        />
        <button
          type="button"
          onClick={() => void loadInventory()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-[#D8CDBE] text-xs font-semibold"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-[#FDF4F3] border border-[#E8C0BC] text-xs text-[#8E2B22] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-[#E3D9C8] p-8 text-sm text-[#6E6259]">
          Loading inventory...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E3D9C8] p-8 text-sm text-[#6E6259]">
          No products match the selected stock filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-[#E3D9C8] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={p.images[0]?.url || '/images/hero-living.jpg'}
                    alt={p.name}
                    className="w-14 h-12 rounded-xl object-cover bg-[#EFE9DF]"
                  />
                  <div>
                    <p className="font-semibold text-sm text-[#1F1A17]">{p.name}</p>
                    <p className="text-xs text-[#6E6259]">
                      SKU: {p.sku} · {p.category?.name} · {formatINR(p.basePrice)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      p.stock === 0
                        ? 'bg-red-100 text-red-700'
                        : p.stock <= 4
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#F4FAF6] text-[#1E6E43]'
                    }`}
                  >
                    {p.stock === 0 ? 'Out of Stock' : `${p.stock} in stock`}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={stockDrafts[`p-${p.id}`] ?? p.stock}
                    onChange={(e) =>
                      setStockDrafts((prev) => ({
                        ...prev,
                        [`p-${p.id}`]: Number(e.target.value),
                      }))
                    }
                    className="w-20 px-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-xs font-semibold"
                  />
                  <button
                    type="button"
                    disabled={savingKey === `p-${p.id}`}
                    onClick={() => void handleSaveStock(p.id)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#2C1E16] text-white text-xs font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17]"
                  >
                    <Save className="w-3.5 h-3.5" /> Save
                  </button>
                </div>
              </div>

              {p.variants.length > 0 && (
                <div className="pt-3 border-t border-[#F2ECE2] grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {p.variants.map((v) => {
                    const vKey = `v-${p.id}-${v.id}`;
                    return (
                      <div
                        key={v.id}
                        className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF7F2] border border-[#EFE9DF] text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[#1F1A17] truncate">
                            {v.colorName} · {v.size}
                          </p>
                          <p className="text-[11px] text-[#6E6259]">
                            {v.sku} · {formatINR(v.price)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <input
                            type="number"
                            min={0}
                            value={stockDrafts[vKey] ?? v.stock}
                            onChange={(e) =>
                              setStockDrafts((prev) => ({
                                ...prev,
                                [vKey]: Number(e.target.value),
                              }))
                            }
                            className="w-16 px-2.5 py-1 rounded-lg bg-white border border-[#D8CDBE] text-xs font-semibold"
                          />
                          <button
                            type="button"
                            disabled={savingKey === vKey}
                            onClick={() => void handleSaveStock(p.id, v.id)}
                            className="px-3 py-1 rounded-full bg-[#2C1E16] text-white text-[11px] font-semibold"
                          >
                            Update
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
