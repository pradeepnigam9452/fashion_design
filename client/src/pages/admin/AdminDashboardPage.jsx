import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Layers,
  Clock,
  CalendarClock,
  AlertTriangle,
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatPrice, formatDate, getStatusBadgeStyle } from '../../utils/formatters';

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading Atelier Analytics..." />;
  if (!data) return <p className="text-sm text-maison-taupe">Unable to load dashboard metrics.</p>;

  const { stats, recentOrders, salesOverview } = data;
  const maxRevenue = Math.max(...salesOverview.map((s) => s.revenue), 1);

  const cards = [
    { label: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: IndianRupee },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock },
    { label: 'Total Customers', value: stats.totalCustomers, icon: Users },
    { label: 'Total Products', value: stats.totalProducts, icon: Layers },
    { label: 'Pending Appointments', value: stats.pendingAppointments, icon: CalendarClock },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-maison-beige pb-6">
        <div>
          <p className="maison-eyebrow mb-1">House Overview</p>
          <h1 className="maison-heading-lg text-maison-dark">Atelier Dashboard</h1>
        </div>
        {stats.lowStockProducts > 0 && (
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] bg-maison-secondary border border-maison-beige px-4 py-2 text-maison-accent hover:border-maison-dark"
          >
            <AlertTriangle className="w-4 h-4" />
            {stats.lowStockProducts} Low Stock Pieces
          </Link>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-maison-white border border-maison-beige p-6 flex items-start justify-between"
            >
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-maison-taupe block mb-2">
                  {c.label}
                </span>
                <span className="font-serif text-3xl text-maison-dark">{c.value}</span>
              </div>
              <div className="p-2.5 bg-maison-secondary text-maison-accent">
                <Icon className="w-5 h-5 stroke-[1.5]" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sales Overview Chart */}
        <div className="lg:col-span-5 bg-maison-white border border-maison-beige p-6 space-y-6">
          <div>
            <span className="maison-eyebrow block mb-1">Performance</span>
            <h2 className="font-serif text-2xl text-maison-dark">Sales Overview</h2>
          </div>

          <div className="h-60 flex items-end gap-4 pt-6 border-b border-maison-beige pb-2">
            {salesOverview.map((point) => {
              const heightPct = Math.max(12, Math.round((point.revenue / maxRevenue) * 100));
              return (
                <div key={point.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] text-maison-taupe whitespace-nowrap">
                    {formatPrice(point.revenue)}
                  </span>
                  <div
                    className="w-full bg-maison-accent/85 hover:bg-maison-dark transition-colors"
                    style={{ height: `${heightPct}%` }}
                    title={`${point.label}: ${formatPrice(point.revenue)} (${point.orders} orders)`}
                  />
                  <span className="text-[10px] uppercase tracking-wider text-maison-dark">
                    {point.label}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-maison-taupe">
            Active newsletter subscribers: <strong className="text-maison-dark">{stats.subscriberCount}</strong>
          </p>
        </div>

        {/* Recent Orders */}
        <div className="lg:col-span-7 bg-maison-white border border-maison-beige p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="maison-eyebrow block mb-1">Live Activity</span>
              <h2 className="font-serif text-2xl text-maison-dark">Recent Orders</h2>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs uppercase tracking-[0.18em] text-maison-accent hover:text-maison-dark"
            >
              Manage All →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-maison-beige text-[10px] uppercase tracking-[0.18em] text-maison-taupe">
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 pr-4">Client</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-maison-beige/60">
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="py-3.5 pr-4 font-medium">{order.orderNumber}</td>
                    <td className="py-3.5 pr-4">{order.user?.name || order.shippingAddress?.fullName}</td>
                    <td className="py-3.5 pr-4 text-maison-taupe text-xs">{formatDate(order.createdAt)}</td>
                    <td className="py-3.5 pr-4">{formatPrice(order.total)}</td>
                    <td className="py-3.5">
                      <span
                        className={`text-[10px] uppercase tracking-[0.16em] px-2.5 py-0.5 border ${getStatusBadgeStyle(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
