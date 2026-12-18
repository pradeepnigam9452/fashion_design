import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Upload, X } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { resolveImageUrl } from '../../utils/formatters';

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    image: '/images/womens-collection.jpg',
    displayOrder: 0,
    isActive: true,
  });

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/categories?includeInactive=true');
      setCategories(data.categories || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('images', file);
    try {
      const { data } = await api.post('/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, image: data.url }));
      toast.success('Category image uploaded');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/categories', form);
        toast.success('Category created');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted');
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner text="Loading Categories..." />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-maison-beige pb-6">
        <div>
          <p className="maison-eyebrow mb-1">House Taxonomy</p>
          <h1 className="maison-heading-lg text-maison-dark">Categories Management</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm({
              name: '',
              description: '',
              image: '/images/womens-collection.jpg',
              displayOrder: categories.length + 1,
              isActive: true,
            });
            setModalOpen(true);
          }}
          className="btn-maison-primary"
        >
          <Plus className="w-4 h-4" /> New Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <div key={cat._id} className="bg-maison-white border border-maison-beige overflow-hidden flex flex-col">
            <div className="aspect-[16/10] bg-maison-secondary overflow-hidden">
              <img src={resolveImageUrl(cat.image)} alt={cat.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-2xl text-maison-dark">{cat.name}</h3>
                  <span className="text-xs text-maison-taupe">{cat.productCount || 0} pieces</span>
                </div>
                <p className="text-xs text-maison-dark/75 mt-2 line-clamp-2">{cat.description}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-maison-beige">
                <span className="text-[10px] uppercase tracking-[0.18em] text-maison-taupe">
                  {cat.isActive ? 'Visible' : 'Hidden'}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(cat._id);
                      setForm({
                        name: cat.name,
                        description: cat.description || '',
                        image: cat.image || '',
                        displayOrder: cat.displayOrder || 0,
                        isActive: cat.isActive,
                      });
                      setModalOpen(true);
                    }}
                    className="p-1.5 border border-maison-beige hover:border-maison-dark"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat._id)}
                    className="p-1.5 border border-maison-beige hover:border-maison-dark text-maison-accent"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-maison-dark/50 flex items-center justify-center p-4">
          <div className="bg-maison-bg border border-maison-beige w-full max-w-lg p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-maison-beige pb-4">
              <h2 className="font-serif text-2xl">{editingId ? 'Edit Category' : 'Create Category'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="maison-label">Category Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="maison-input bg-maison-white"
                />
              </div>
              <div>
                <label className="maison-label">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="maison-input bg-maison-white"
                />
              </div>
              <div className="flex items-center gap-4">
                <img
                  src={resolveImageUrl(form.image)}
                  alt="Category preview"
                  className="w-16 h-16 object-cover border border-maison-beige"
                />
                <label className="btn-maison-outline py-2 px-4 cursor-pointer">
                  <Upload className="w-4 h-4" /> Upload Image
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                </label>
              </div>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Active on Storefront
              </label>
              <div className="flex justify-end gap-3 pt-4 border-t border-maison-beige">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-maison-outline py-2">
                  Cancel
                </button>
                <button type="submit" className="btn-maison-primary py-2">
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategoriesPage;
