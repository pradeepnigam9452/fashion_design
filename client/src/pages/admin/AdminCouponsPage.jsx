import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

const AdminCouponsPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: '15',
    minOrderAmount: '15000',
    expiresAt: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
  });

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/coupons');
      setCoupons(data.coupons || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', {
        ...form,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount),
      });
      toast.success('Privilege coupon created');
      setForm({ ...form, code: '', description: '' });
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/coupons/${id}`);
      toast.success('Coupon removed');
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner text="Loading Coupons..." />;

  return (
    <div className="space-y-8">
      <div className="border-b border-maison-beige pb-6">
        <p className="maison-eyebrow mb-1">Promotions</p>
        <h1 className="maison-heading-lg text-maison-dark">Coupons Management</h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-maison-white border border-maison-beige p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end"
      >
        <div>
          <label className="maison-label">Code *</label>
          <input
            required
            placeholder="COUTURE15"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            className="maison-input"
          />
        </div>
        <div>
          <label className="maison-label">Type</label>
          <select
            value={form.discountType}
            onChange={(e) => setForm({ ...form, discountType: e.target.value })}
            className="maison-input"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (₹)</option>
          </select>
        </div>
        <div>
          <label className="maison-label">Value *</label>
          <input
            required
            type="number"
            value={form.discountValue}
            onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            className="maison-input"
          />
        </div>
        <div>
          <label className="maison-label">Min Order (₹)</label>
          <input
            type="number"
            value={form.minOrderAmount}
            onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
            className="maison-input"
          />
        </div>
        <div>
          <label className="maison-label">Expires *</label>
          <input
            required
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            className="maison-input"
          />
        </div>
        <button type="submit" className="btn-maison-primary py-3">
          <Plus className="w-4 h-4" /> Create
        </button>
      </form>

      <div className="bg-maison-white border border-maison-beige overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-maison-beige text-[10px] uppercase tracking-[0.18em] text-maison-taupe bg-maison-secondary/40">
              <th className="py-3.5 px-4">Code</th>
              <th className="py-3.5 px-4">Discount</th>
              <th className="py-3.5 px-4">Min Order</th>
              <th className="py-3.5 px-4">Usage</th>
              <th className="py-3.5 px-4">Expires</th>
              <th className="py-3.5 px-4 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-maison-beige/60">
            {coupons.map((cp) => (
              <tr key={cp._id}>
                <td className="py-3.5 px-4 font-medium tracking-wider">{cp.code}</td>
                <td className="py-3.5 px-4">
                  {cp.discountType === 'percentage'
                    ? `${cp.discountValue}%`
                    : `₹${cp.discountValue.toLocaleString('en-IN')}`}
                </td>
                <td className="py-3.5 px-4">₹{cp.minOrderAmount.toLocaleString('en-IN')}</td>
                <td className="py-3.5 px-4">
                  {cp.usedCount} / {cp.usageLimit}
                </td>
                <td className="py-3.5 px-4 text-xs text-maison-taupe">{formatDate(cp.expiresAt)}</td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(cp._id)}
                    className="p-1.5 border border-maison-beige text-maison-accent hover:border-maison-dark"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCouponsPage;
