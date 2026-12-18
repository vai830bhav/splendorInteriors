import { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2, Upload, X } from 'lucide-react';
import { api, getApiErrorMessage } from '../../lib/api';
import { useStore } from '../../context/StoreContext';
import { useSEO } from '../../hooks/useSEO';
import { formatINR } from '../../lib/format';
import type { Category, Product } from '../../types';

interface VariantFormItem {
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  finish: string;
  price: number;
  stock: number;
}

export function AdminProductsPage() {
  useSEO({ title: 'Admin Products & Categories | Splendor Interiors' });
  const { showToast, refreshConfig } = useStore();

  const [tab, setTab] = useState<'products' | 'categories'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Product modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    shortDescription: '',
    description: '',
    basePrice: 0,
    compareAtPrice: '',
    categoryId: '',
    material: '',
    dimensions: '',
    finish: '',
    warranty: '3 Years Warranty',
    deliveryDays: '4 - 7 business days',
    stock: 10,
    isCustomizable: false,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    isDemo: false,
    isActive: true,
    imageUrls: [''],
    variants: [] as VariantFormItem[],
  });

  // Category modal state
  const [catForm, setCatForm] = useState({
    id: null as string | null,
    name: '',
    description: '',
    imageUrl: '',
    displayOrder: 1,
    isActive: true,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get(`/admin/products${search ? `?search=${encodeURIComponent(search)}` : ''}`),
        api.get('/admin/categories'),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [search]);

  const openCreateProduct = () => {
    setEditingId(null);
    setForm({
      name: '',
      sku: `SI-${Date.now().toString().slice(-5)}`,
      shortDescription: '',
      description: '',
      basePrice: 25000,
      compareAtPrice: '',
      categoryId: categories[0]?.id || '',
      material: 'Solid Teak Wood',
      dimensions: '180 cm x 80 cm x 75 cm',
      finish: 'Natural Matte',
      warranty: '3 Years Warranty',
      deliveryDays: '4 - 7 business days',
      stock: 10,
      isCustomizable: false,
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      isDemo: false,
      isActive: true,
      imageUrls: ['/images/hero-living.jpg'],
      variants: [],
    });
    setModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      sku: p.sku,
      shortDescription: p.shortDescription,
      description: p.description,
      basePrice: Number(p.basePrice),
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
      categoryId: p.categoryId,
      material: p.material,
      dimensions: p.dimensions,
      finish: p.finish || '',
      warranty: p.warranty || '',
      deliveryDays: p.deliveryDays || '',
      stock: p.stock,
      isCustomizable: p.isCustomizable,
      isFeatured: p.isFeatured,
      isBestSeller: p.isBestSeller,
      isNewArrival: p.isNewArrival,
      isDemo: p.isDemo,
      isActive: p.isActive,
      imageUrls: p.images.length > 0 ? p.images.map((i) => i.url) : ['/images/hero-living.jpg'],
      variants: p.variants.map((v) => ({
        sku: v.sku,
        colorName: v.colorName,
        colorHex: v.colorHex || '#B5945B',
        size: v.size,
        finish: v.finish || '',
        price: Number(v.price),
        stock: v.stock,
      })),
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({
        ...prev,
        imageUrls: [...prev.imageUrls.filter(Boolean), res.data.url],
      }));
      showToast(`Image uploaded (${res.data.provider})`);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Image upload failed'), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        sku: form.sku,
        shortDescription: form.shortDescription,
        description: form.description,
        basePrice: Number(form.basePrice),
        compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
        categoryId: String(form.categoryId),
        material: form.material,
        dimensions: form.dimensions,
        finish: form.finish || null,
        warranty: form.warranty || null,
        deliveryDays: form.deliveryDays || null,
        stock: Number(form.stock),
        isCustomizable: form.isCustomizable,
        isFeatured: form.isFeatured,
        isBestSeller: form.isBestSeller,
        isNewArrival: form.isNewArrival,
        isDemo: form.isDemo,
        isActive: form.isActive,
        images: form.imageUrls
          .filter((u) => u.trim())
          .map((url, idx) => ({ url: url.trim(), sortOrder: idx, isPrimary: idx === 0 })),
        variants: form.variants.map((v) => ({
          ...v,
          price: Number(v.price),
          stock: Number(v.stock),
          isActive: true,
        })),
      };

      if (editingId) {
        await api.put(`/admin/products/${editingId}`, payload);
        showToast('Product updated');
      } else {
        await api.post('/admin/products', payload);
        showToast('Product created');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not save product'), 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Delete or archive this product?')) return;
    try {
      const res = await api.delete(`/admin/products/${id}`);
      showToast(res.data.message || 'Product deleted');
      await loadData();
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (catForm.id) {
        await api.put(`/admin/categories/${catForm.id}`, catForm);
        showToast('Category updated');
      } else {
        await api.post('/admin/categories', catForm);
        showToast('Category created');
      }
      setCatForm({ id: null, name: '', description: '', imageUrl: '', displayOrder: 1, isActive: true });
      await Promise.all([loadData(), refreshConfig()]);
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Delete this category?')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      showToast('Category deleted', 'info');
      await Promise.all([loadData(), refreshConfig()]);
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">
            Catalog Management
          </h1>
          <p className="text-xs text-[#6E6259]">
            Items marked <span className="font-semibold text-[#94743D]">Demo</span> are sample
            seed products — edit or replace them with your showroom inventory.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              tab === 'products' ? 'bg-[#2C1E16] text-white' : 'bg-white border border-[#D8CDBE]'
            }`}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              tab === 'categories' ? 'bg-[#2C1E16] text-white' : 'bg-white border border-[#D8CDBE]'
            }`}
          >
            Categories ({categories.length})
          </button>
        </div>
      </div>

      {tab === 'products' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name or SKU..."
              className="w-full sm:w-80 px-4 py-2.5 rounded-full bg-white border border-[#D8CDBE] text-sm"
            />
            <button
              type="button"
              onClick={openCreateProduct}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2C1E16] text-white text-xs font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17]"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-[#E3D9C8] overflow-x-auto">
            {loading ? (
              <div className="p-8 text-sm text-[#6E6259]">Loading catalog...</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] border-b border-[#E3D9C8] uppercase text-[#6E6259]">
                  <tr>
                    <th className="p-3.5">Product</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Price</th>
                    <th className="p-3.5">Stock</th>
                    <th className="p-3.5">Flags</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE2]">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images[0]?.url || '/images/hero-living.jpg'}
                            alt={p.name}
                            className="w-12 h-10 rounded-lg object-cover bg-[#EFE9DF]"
                          />
                          <div>
                            <p className="font-semibold text-[#1F1A17]">{p.name}</p>
                            <p className="text-[11px] text-[#6E6259]">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">{p.category?.name}</td>
                      <td className="p-3.5 font-semibold">{formatINR(p.basePrice)}</td>
                      <td className="p-3.5">{p.stock}</td>
                      <td className="p-3.5">
                        <div className="flex flex-wrap gap-1">
                          {p.isDemo && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">
                              Demo
                            </span>
                          )}
                          {p.isFeatured && (
                            <span className="px-2 py-0.5 rounded-full bg-[#EFE9DF] text-[#2C1E16] text-[10px]">
                              Featured
                            </span>
                          )}
                          {!p.isActive && (
                            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px]">
                              Archived
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="p-1.5 rounded-lg hover:bg-[#FAF7F2] text-[#2C1E16]"
                          aria-label="Edit product"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteProduct(p.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-700"
                          aria-label="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveCategory}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#E3D9C8] p-6 space-y-4 h-fit"
          >
            <h2 className="font-display text-2xl font-semibold">
              {catForm.id ? 'Edit Category' : 'Add Category'}
            </h2>
            <input
              type="text"
              required
              placeholder="Category Name"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
            <input
              type="text"
              required
              placeholder="Image URL"
              value={catForm.imageUrl}
              onChange={(e) => setCatForm({ ...catForm, imageUrl: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
            <textarea
              rows={2}
              placeholder="Description"
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
            <input
              type="number"
              placeholder="Display Order"
              value={catForm.displayOrder}
              onChange={(e) => setCatForm({ ...catForm, displayOrder: Number(e.target.value) })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-[#2C1E16] text-white text-xs font-semibold"
              >
                {catForm.id ? 'Update Category' : 'Create Category'}
              </button>
              {catForm.id && (
                <button
                  type="button"
                  onClick={() =>
                    setCatForm({ id: null, name: '', description: '', imageUrl: '', displayOrder: 1, isActive: true })
                  }
                  className="px-4 py-2.5 rounded-full border border-[#D8CDBE] text-xs"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E3D9C8] divide-y divide-[#F2ECE2]">
            {categories.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={c.imageUrl}
                    alt={c.name}
                    className="w-12 h-10 rounded-lg object-cover bg-[#EFE9DF]"
                  />
                  <div>
                    <p className="font-semibold text-sm text-[#1F1A17]">{c.name}</p>
                    <p className="text-xs text-[#6E6259]">Order: {c.displayOrder}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setCatForm({
                        id: c.id,
                        name: c.name,
                        description: c.description || '',
                        imageUrl: c.imageUrl,
                        displayOrder: c.displayOrder,
                        isActive: c.isActive,
                      })
                    }
                    className="text-xs font-semibold text-[#94743D] hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCategory(c.id)}
                    className="text-xs font-semibold text-red-700 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-[#FAF7F2] rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 border border-[#E3D9C8]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D8CDBE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">SKU *</label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D8CDBE]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D8CDBE]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.basePrice}
                    onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D8CDBE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">MRP (Optional)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.compareAtPrice}
                    onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D8CDBE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Stock *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D8CDBE]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Short Summary *</label>
                <input
                  type="text"
                  required
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D8CDBE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Full Description *</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D8CDBE]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Material *</label>
                  <input
                    type="text"
                    required
                    value={form.material}
                    onChange={(e) => setForm({ ...form, material: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D8CDBE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Dimensions *</label>
                  <input
                    type="text"
                    required
                    value={form.dimensions}
                    onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D8CDBE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Finish</label>
                  <input
                    type="text"
                    value={form.finish}
                    onChange={(e) => setForm({ ...form, finish: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#D8CDBE]"
                  />
                </div>
              </div>

              {/* Images + Upload */}
              <div className="bg-white p-4 rounded-2xl border border-[#E3D9C8] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Product Images</span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2C1E16] text-white text-xs cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {form.imageUrls.map((url, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={url}
                      onChange={(e) => {
                        const next = [...form.imageUrls];
                        next[idx] = e.target.value;
                        setForm({ ...form, imageUrls: next });
                      }}
                      placeholder="https://... or /images/..."
                      className="flex-1 px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#D8CDBE] text-xs"
                    />
                    {form.imageUrls.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            imageUrls: form.imageUrls.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-xs text-red-600 px-2"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, imageUrls: [...form.imageUrls, ''] })}
                  className="text-xs text-[#94743D] font-semibold"
                >
                  + Add Another Image URL
                </button>
              </div>

              {/* Variants */}
              <div className="bg-white p-4 rounded-2xl border border-[#E3D9C8] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Variants (Color / Size / Price)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        variants: [
                          ...form.variants,
                          {
                            sku: `${form.sku}-V${form.variants.length + 1}`,
                            colorName: 'Natural Teak',
                            colorHex: '#7A5438',
                            size: 'Standard',
                            finish: 'Matte',
                            price: Number(form.basePrice) || 25000,
                            stock: 5,
                          },
                        ],
                      })
                    }
                    className="text-xs font-semibold text-[#94743D]"
                  >
                    + Add Variant
                  </button>
                </div>
                {form.variants.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Color"
                      value={v.colorName}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx].colorName = e.target.value;
                        setForm({ ...form, variants: next });
                      }}
                      className="px-2 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#D8CDBE] text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Size"
                      value={v.size}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx].size = e.target.value;
                        setForm({ ...form, variants: next });
                      }}
                      className="px-2 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#D8CDBE] text-xs"
                    />
                    <input
                      type="text"
                      placeholder="SKU"
                      value={v.sku}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx].sku = e.target.value;
                        setForm({ ...form, variants: next });
                      }}
                      className="px-2 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#D8CDBE] text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Price"
                      value={v.price}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx].price = Number(e.target.value);
                        setForm({ ...form, variants: next });
                      }}
                      className="px-2 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#D8CDBE] text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Stock"
                      value={v.stock}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx].stock = Number(e.target.value);
                        setForm({ ...form, variants: next });
                      }}
                      className="px-2 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#D8CDBE] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          variants: form.variants.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-4 text-xs">
                {[
                  ['isFeatured', 'Featured'],
                  ['isBestSeller', 'Best Seller'],
                  ['isNewArrival', 'New Arrival'],
                  ['isCustomizable', 'Customizable'],
                  ['isDemo', 'Demo Sample'],
                  ['isActive', 'Active (Visible)'],
                ].map(([key, label]) => (
                  <label key={key} className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={Boolean(form[key as keyof typeof form])}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-[#D8CDBE] text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#2C1E16] text-white text-xs font-semibold"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
