import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Upload, X } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatPrice, resolveImageUrl } from '../../utils/formatters';

const EMPTY_FORM = {
  name: '',
  sku: '',
  shortDescription: '',
  description: '',
  fabricCare: '100% Pure Silk. Dry clean only.',
  price: '',
  compareAtPrice: '',
  category: '',
  images: ['/images/womens-collection.jpg'],
  sizes: 'XS, S, M, L',
  stock: '10',
  isFeatured: false,
  isNewArrival: true,
  isBestSeller: false,
  isCustomAvailable: false,
  status: 'active',
};

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        api.get('/products?status=all&limit=50'),
        api.get('/categories?includeInactive=true'),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      sku: p.sku,
      shortDescription: p.shortDescription || '',
      description: p.description,
      fabricCare: p.fabricCare || '',
      price: String(p.price),
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
      category: p.category?._id || p.category,
      images: p.images || [],
      sizes: (p.sizes || []).join(', '),
      stock: String(p.stock),
      isFeatured: Boolean(p.isFeatured),
      isNewArrival: Boolean(p.isNewArrival),
      isBestSeller: Boolean(p.isBestSeller),
      isCustomAvailable: Boolean(p.isCustomAvailable),
      status: p.status || 'active',
    });
    setModalOpen(true);
  };

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const fd = new FormData();
    files.forEach((f) => fd.append('images', f));
    try {
      setUploading(true);
      const { data } = await api.post('/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, images: [...prev.images, ...(data.urls || [])] }));
      toast.success('Images uploaded');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.images.length) {
      toast.error('At least one product image is required');
      return;
    }

    const payload = {
      name: form.name,
      sku: form.sku || undefined,
      shortDescription: form.shortDescription,
      description: form.description,
      fabricCare: form.fabricCare,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      category: form.category,
      images: form.images,
      sizes: form.sizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      stock: Number(form.stock),
      isFeatured: form.isFeatured,
      isNewArrival: form.isNewArrival,
      isBestSeller: form.isBestSeller,
      isCustomAvailable: form.isCustomAvailable,
      status: form.status,
    };

    try {
      setSaving(true);
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStock = async (id, stockVal) => {
    try {
      await api.patch(`/products/${id}/stock`, { stock: Number(stockVal) });
      setProducts((prev) =>
        prev.map((p) => (p._id === id ? { ...p, stock: Number(stockVal) } : p))
      );
      toast.success('Inventory updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this piece permanently?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      await loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner text="Loading Product Catalog..." />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-maison-beige pb-6">
        <div>
          <p className="maison-eyebrow mb-1">Catalog &amp; Inventory</p>
          <h1 className="maison-heading-lg text-maison-dark">Products Management</h1>
        </div>
        <button type="button" onClick={openCreate} className="btn-maison-primary">
          <Plus className="w-4 h-4" /> Add New Piece
        </button>
      </div>

      <div className="bg-maison-white border border-maison-beige overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-maison-beige text-[10px] uppercase tracking-[0.18em] text-maison-taupe bg-maison-secondary/40">
              <th className="py-3.5 px-4">Piece</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Price</th>
              <th className="py-3.5 px-4">Inventory</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-maison-beige/60">
            {products.map((p) => (
              <tr key={p._id} className="hover:bg-maison-bg/50">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={resolveImageUrl(p.images?.[0])}
                      alt={p.name}
                      className="w-11 h-14 object-cover bg-maison-secondary shrink-0"
                    />
                    <div>
                      <p className="font-serif text-base text-maison-dark">{p.name}</p>
                      <p className="text-[11px] text-maison-taupe">{p.sku}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-xs">{p.category?.name || '—'}</td>
                <td className="py-3.5 px-4 font-medium">{formatPrice(p.price)}</td>
                <td className="py-3.5 px-4">
                  <input
                    type="number"
                    min="0"
                    defaultValue={p.stock}
                    onBlur={(e) => {
                      if (Number(e.target.value) !== p.stock) {
                        handleQuickStock(p._id, e.target.value);
                      }
                    }}
                    className="w-20 border border-maison-beige px-2.5 py-1 text-xs bg-maison-bg"
                  />
                </td>
                <td className="py-3.5 px-4 text-xs uppercase tracking-wider">{p.status}</td>
                <td className="py-3.5 px-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="p-1.5 border border-maison-beige hover:border-maison-dark"
                      aria-label="Edit product"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p._id)}
                      className="p-1.5 border border-maison-beige hover:border-maison-dark text-maison-accent"
                      aria-label="Delete product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-maison-dark/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-maison-bg border border-maison-beige w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-maison-beige pb-4">
              <h2 className="font-serif text-2xl text-maison-dark">
                {editingId ? 'Edit Atelier Piece' : 'Create Atelier Piece'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="maison-label">Product Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="maison-input bg-maison-white"
                  />
                </div>
                <div>
                  <label className="maison-label">Category *</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="maison-input bg-maison-white"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="maison-label">Price (INR) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="maison-input bg-maison-white"
                  />
                </div>
                <div>
                  <label className="maison-label">Compare At Price</label>
                  <input
                    type="number"
                    min="0"
                    value={form.compareAtPrice}
                    onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                    className="maison-input bg-maison-white"
                  />
                </div>
                <div>
                  <label className="maison-label">Stock Quantity *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="maison-input bg-maison-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="maison-label">Sizes (comma separated)</label>
                  <input
                    value={form.sizes}
                    onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                    className="maison-input bg-maison-white"
                  />
                </div>
                <div>
                  <label className="maison-label">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="maison-input bg-maison-white"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="maison-label">Editorial Description *</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="maison-input bg-maison-white"
                />
              </div>

              <div>
                <label className="maison-label">Product Images *</label>
                <div className="flex flex-wrap gap-3 mb-2">
                  {form.images.map((url, idx) => (
                    <div key={url + idx} className="relative w-16 h-20 border border-maison-beige">
                      <img src={resolveImageUrl(url)} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-maison-dark text-maison-white flex items-center justify-center"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <label className="w-16 h-20 border border-dashed border-maison-taupe flex flex-col items-center justify-center cursor-pointer text-[10px] text-maison-taupe hover:border-maison-dark">
                    <Upload className="w-4 h-4 mb-1" />
                    {uploading ? '...' : 'Upload'}
                    <input type="file" accept="image/*" multiple onChange={handleUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                  />
                  New Arrival
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isCustomAvailable}
                    onChange={(e) => setForm({ ...form, isCustomAvailable: e.target.checked })}
                  />
                  Custom Tailoring Available
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-maison-beige">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-maison-outline py-2.5">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-maison-primary py-2.5">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Piece'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
