import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatPrice, formatDate, getStatusBadgeStyle, resolveImageUrl } from '../utils/formatters';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="py-14 sm:py-20 bg-maison-bg min-h-[70vh]">
      <div className="maison-container">
        <div className="border-b border-maison-beige pb-8 mb-10 flex items-end justify-between">
          <div>
            <p className="maison-eyebrow mb-2">Atelier Commissions &amp; Purchases</p>
            <h1 className="maison-heading-lg text-maison-dark">My Orders</h1>
          </div>
          <Link to="/shop" className="btn-maison-outline hidden sm:inline-flex">
            Continue Shopping
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Retrieving Orders..." />
        ) : orders.length === 0 ? (
          <div className="py-20 text-center border border-maison-beige bg-maison-secondary/40">
            <Package className="w-10 h-10 text-maison-taupe mx-auto mb-4 stroke-[1.2]" />
            <h2 className="font-serif text-3xl text-maison-dark mb-3">No Orders Yet</h2>
            <p className="text-sm text-maison-taupe mb-6">
              When you place an order at MAISON, your bespoke tracking timeline will appear here.
            </p>
            <Link to="/shop" className="btn-maison-primary">
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order._id}
                className="border border-maison-beige bg-maison-secondary/35 p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-maison-beige pb-4">
                  <div className="flex flex-wrap gap-6 text-sm">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-maison-taupe block">
                        Order Number
                      </span>
                      <span className="font-medium text-maison-dark">{order.orderNumber}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-maison-taupe block">
                        Placed On
                      </span>
                      <span>{formatDate(order.createdAt)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-maison-taupe block">
                        Total
                      </span>
                      <span className="font-medium">{formatPrice(order.total)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-[10px] uppercase tracking-[0.18em] px-3 py-1 border ${getStatusBadgeStyle(
                        order.paymentStatus
                      )}`}
                    >
                      Payment: {order.paymentStatus}
                    </span>
                    <span
                      className={`text-[10px] uppercase tracking-[0.18em] px-3 py-1 border ${getStatusBadgeStyle(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex gap-4 items-center">
                      <img
                        src={resolveImageUrl(item.image)}
                        alt={item.name}
                        className="w-16 h-20 object-cover bg-maison-secondary shrink-0"
                      />
                      <div>
                        <p className="font-serif text-lg text-maison-dark">{item.name}</p>
                        <p className="text-xs text-maison-taupe">
                          Size: {item.size} · {item.color} · Qty {item.quantity}
                        </p>
                        <p className="text-xs font-medium mt-1">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
