import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatPrice, formatDate, getStatusBadgeStyle } from '../../utils/formatters';

const ORDER_STATUSES = ['pending', 'confirmed', 'tailoring', 'shipped', 'delivered', 'cancelled'];
const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'];

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/orders?status=${filter}&limit=50`);
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleUpdate = async (id, updates) => {
    try {
      const { data } = await api.put(`/orders/${id}/status`, updates);
      setOrders((prev) => prev.map((o) => (o._id === id ? data.order : o)));
      toast.success('Order updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner text="Loading Orders..." />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-maison-beige pb-6">
        <div>
          <p className="maison-eyebrow mb-1">Fulfillment &amp; Tailoring</p>
          <h1 className="maison-heading-lg text-maison-dark">Orders Management</h1>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="maison-input sm:w-52 bg-maison-white"
        >
          <option value="all">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-maison-white border border-maison-beige overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-maison-beige text-[10px] uppercase tracking-[0.18em] text-maison-taupe bg-maison-secondary/40">
              <th className="py-3.5 px-4">Order</th>
              <th className="py-3.5 px-4">Client</th>
              <th className="py-3.5 px-4">Items</th>
              <th className="py-3.5 px-4">Total</th>
              <th className="py-3.5 px-4">Payment</th>
              <th className="py-3.5 px-4">Order Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-maison-beige/60">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="py-4 px-4">
                  <p className="font-medium">{o.orderNumber}</p>
                  <p className="text-xs text-maison-taupe">{formatDate(o.createdAt)}</p>
                </td>
                <td className="py-4 px-4">
                  <p>{o.user?.name || o.shippingAddress?.fullName}</p>
                  <p className="text-xs text-maison-taupe">{o.shippingAddress?.city}</p>
                </td>
                <td className="py-4 px-4 text-xs">
                  {o.items.map((i, idx) => (
                    <div key={idx}>
                      {i.name} ({i.size} × {i.quantity})
                    </div>
                  ))}
                </td>
                <td className="py-4 px-4 font-medium">{formatPrice(o.total)}</td>
                <td className="py-4 px-4">
                  <select
                    value={o.paymentStatus}
                    onChange={(e) => handleUpdate(o._id, { paymentStatus: e.target.value })}
                    className={`text-[11px] uppercase tracking-wider px-2.5 py-1 border ${getStatusBadgeStyle(
                      o.paymentStatus
                    )}`}
                  >
                    {PAYMENT_STATUSES.map((ps) => (
                      <option key={ps} value={ps}>
                        {ps}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-4 px-4">
                  <select
                    value={o.orderStatus}
                    onChange={(e) => handleUpdate(o._id, { orderStatus: e.target.value })}
                    className={`text-[11px] uppercase tracking-wider px-2.5 py-1 border ${getStatusBadgeStyle(
                      o.orderStatus
                    )}`}
                  >
                    {ORDER_STATUSES.map((os) => (
                      <option key={os} value={os}>
                        {os}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrdersPage;
