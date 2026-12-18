import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatPrice, formatDate } from '../../utils/formatters';

const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/customers')
      .then((res) => setCustomers(res.data.customers || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (id) => {
    try {
      const { data } = await api.patch(`/admin/customers/${id}/toggle`);
      setCustomers((prev) =>
        prev.map((c) => (c._id === id ? { ...c, isActive: data.customer.isActive } : c))
      );
      toast.success('Client account status updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner text="Loading Client Directory..." />;

  return (
    <div className="space-y-8">
      <div className="border-b border-maison-beige pb-6">
        <p className="maison-eyebrow mb-1">Clientele Directory</p>
        <h1 className="maison-heading-lg text-maison-dark">Customers Management</h1>
      </div>

      <div className="bg-maison-white border border-maison-beige overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-maison-beige text-[10px] uppercase tracking-[0.18em] text-maison-taupe bg-maison-secondary/40">
              <th className="py-3.5 px-4">Client</th>
              <th className="py-3.5 px-4">Phone</th>
              <th className="py-3.5 px-4">Joined</th>
              <th className="py-3.5 px-4">Orders</th>
              <th className="py-3.5 px-4">Total Spent</th>
              <th className="py-3.5 px-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-maison-beige/60">
            {customers.map((c) => (
              <tr key={c._id}>
                <td className="py-3.5 px-4">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-maison-taupe">{c.email}</p>
                </td>
                <td className="py-3.5 px-4 text-xs">{c.phone || '—'}</td>
                <td className="py-3.5 px-4 text-xs text-maison-taupe">{formatDate(c.createdAt)}</td>
                <td className="py-3.5 px-4">{c.orderCount}</td>
                <td className="py-3.5 px-4 font-medium">{formatPrice(c.totalSpent)}</td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleToggle(c._id)}
                    className={`text-[10px] uppercase tracking-[0.16em] px-3 py-1 border ${
                      c.isActive
                        ? 'bg-[#E9EFE6] text-[#355E3B] border-[#C5D8BE]'
                        : 'bg-[#F5E5E5] text-[#8B2E2E] border-[#E6C5C5]'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Suspended'}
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

export default AdminCustomersPage;
