import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ShieldCheck, CheckCircle2, CreditCard, Truck } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatPrice, resolveImageUrl } from '../utils/formatters';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [form, setForm] = useState({
    fullName: defaultAddr?.fullName || user?.name || '',
    email: user?.email || '',
    phone: defaultAddr?.phone || user?.phone || '',
    street: defaultAddr?.street || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    postalCode: defaultAddr?.postalCode || '',
    country: defaultAddr?.country || 'India',
    notes: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (user && !form.email) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user, form.email]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const finalizeOrder = async (paymentDetails = {}) => {
    const payload = {
      items: cart.items.map((i) => ({
        product: i.product,
        name: i.name,
        price: i.price,
        size: i.size,
        color: i.color,
        quantity: i.quantity,
      })),
      shippingAddress: {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        street: form.street,
        city: form.city,
        state: form.state,
        postalCode: form.postalCode,
        country: form.country,
      },
      paymentMethod,
      couponCode: cart.couponCode,
      notes: form.notes,
      ...paymentDetails,
    };

    const { data } = await api.post('/orders', payload);
    setConfirmedOrder(data.order);
    await clearCart();
    toast.success('Order confirmed by the MAISON Atelier');
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.items.length === 0) {
      toast.error('Your shopping bag is empty');
      return;
    }

    try {
      setPlacing(true);

      if (paymentMethod === 'cod') {
        await finalizeOrder();
        return;
      }

      // Razorpay Flow (Live Test Key or Built-in Test Mode Simulation)
      const { data: rzpData } = await api.post('/orders/razorpay', { amount: cart.total });

      if (rzpData.mode === 'live_test' && window.Razorpay) {
        const options = {
          key: rzpData.keyId,
          amount: rzpData.razorpayOrder.amount,
          currency: 'INR',
          name: 'MAISON Atelier',
          description: 'Luxury Fashion Purchase',
          order_id: rzpData.razorpayOrder.id,
          prefill: {
            name: form.fullName,
            email: form.email,
            contact: form.phone,
          },
          theme: { color: '#292722' },
          handler: async (response) => {
            try {
              await finalizeOrder({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
            } catch (err) {
              toast.error(err.message);
            } finally {
              setPlacing(false);
            }
          },
          modal: {
            ondismiss: () => setPlacing(false),
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
        return;
      }

      // Simulated Razorpay Test Mode when placeholder keys are in .env
      await finalizeOrder({
        razorpayOrderId: rzpData.razorpayOrder.id,
        razorpayPaymentId: `pay_test_${Date.now()}`,
        razorpaySignature: 'test_mode_verified',
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="py-20 bg-maison-bg min-h-[75vh]">
        <div className="maison-container max-w-2xl">
          <div className="bg-maison-secondary border border-maison-beige p-10 sm:p-14 text-center space-y-6">
            <CheckCircle2 className="w-12 h-12 text-maison-accent mx-auto stroke-[1.3]" />
            <p className="maison-eyebrow">Order Confirmed</p>
            <h1 className="maison-heading-lg text-maison-dark">
              Thank You, {confirmedOrder.shippingAddress.fullName}
            </h1>
            <p className="text-sm text-maison-dark/80 leading-relaxed">
              Your atelier order <strong>{confirmedOrder.orderNumber}</strong> has been received and
              is now being prepared by our garment specialists.
            </p>
            <div className="bg-maison-bg border border-maison-beige p-5 text-left text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-maison-taupe">Order Reference</span>
                <span className="font-medium">{confirmedOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-maison-taupe">Payment Status</span>
                <span className="uppercase text-xs tracking-wider font-medium">
                  {confirmedOrder.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-maison-taupe">Total Amount</span>
                <span className="font-medium">{formatPrice(confirmedOrder.total)}</span>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Link to="/orders" className="btn-maison-primary">
                View My Orders
              </Link>
              <Link to="/shop" className="btn-maison-outline">
                Continue Exploring
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="py-24 maison-container text-center">
        <h1 className="maison-heading-lg mb-4">Your Shopping Bag is Empty</h1>
        <button type="button" onClick={() => navigate('/shop')} className="btn-maison-primary">
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="py-14 sm:py-20 bg-maison-bg">
      <div className="maison-container">
        <div className="border-b border-maison-beige pb-8 mb-10">
          <p className="maison-eyebrow mb-2">Atelier Checkout</p>
          <h1 className="maison-heading-lg text-maison-dark">Shipping &amp; Payment</h1>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Customer & Shipping Form */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-5">
              <h2 className="font-serif text-2xl text-maison-dark">1. Client &amp; Delivery Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="maison-label">Full Name *</label>
                  <input
                    required
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    className="maison-input"
                  />
                </div>
                <div>
                  <label className="maison-label">Email Address *</label>
                  <input
                    required
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    className="maison-input"
                  />
                </div>
                <div>
                  <label className="maison-label">Phone Number *</label>
                  <input
                    required
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    className="maison-input"
                  />
                </div>
                <div>
                  <label className="maison-label">Country *</label>
                  <input
                    required
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    className="maison-input"
                  />
                </div>
              </div>

              <div>
                <label className="maison-label">Street Address / Residence *</label>
                <input
                  required
                  name="street"
                  value={form.street}
                  onChange={handleChange}
                  className="maison-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="maison-label">City *</label>
                  <input
                    required
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    className="maison-input"
                  />
                </div>
                <div>
                  <label className="maison-label">State *</label>
                  <input
                    required
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    className="maison-input"
                  />
                </div>
                <div>
                  <label className="maison-label">Postal Code *</label>
                  <input
                    required
                    name="postalCode"
                    value={form.postalCode}
                    onChange={handleChange}
                    className="maison-input"
                  />
                </div>
              </div>

              <div>
                <label className="maison-label">Tailoring or Gift Notes (Optional)</label>
                <textarea
                  rows={2}
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Include sleeve adjustments, gift card message, or delivery instructions..."
                  className="maison-input"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="pt-6 border-t border-maison-beige space-y-4">
              <h2 className="font-serif text-2xl text-maison-dark">2. Payment Method</h2>

              <label
                className={`flex items-start gap-4 p-5 border cursor-pointer transition-colors ${
                  paymentMethod === 'razorpay'
                    ? 'border-maison-dark bg-maison-secondary/60'
                    : 'border-maison-beige'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                  className="mt-1 accent-maison-dark"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-maison-accent" />
                      Razorpay Secure Checkout (Test Mode)
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-maison-accent">
                      UPI · Cards · NetBanking
                    </span>
                  </div>
                  <p className="text-xs text-maison-taupe mt-1">
                    Instant confirmation via Razorpay test gateway. No live funds are charged.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-4 p-5 border cursor-pointer transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-maison-dark bg-maison-secondary/60'
                    : 'border-maison-beige'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 accent-maison-dark"
                />
                <div>
                  <span className="font-medium text-sm flex items-center gap-2">
                    <Truck className="w-4 h-4 text-maison-accent" />
                    Atelier Concierge Pay-on-Delivery
                  </span>
                  <p className="text-xs text-maison-taupe mt-1">
                    Settle upon white-glove courier arrival.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div className="bg-maison-secondary border border-maison-beige p-7 space-y-6 lg:sticky lg:top-28">
              <h2 className="font-serif text-2xl text-maison-dark">Order Summary</h2>

              <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                {cart.items.map((item) => (
                  <div key={item._id} className="flex gap-3.5 items-center">
                    <img
                      src={resolveImageUrl(item.image)}
                      alt={item.name}
                      className="w-14 h-18 object-cover bg-maison-bg shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-base text-maison-dark truncate">{item.name}</p>
                      <p className="text-xs text-maison-taupe">
                        {item.size} · {item.color} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-medium">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 text-sm pt-4 border-t border-maison-beige">
                <div className="flex justify-between text-maison-dark/80">
                  <span>Subtotal</span>
                  <span>{formatPrice(cart.subtotal)}</span>
                </div>
                {cart.discountAmount > 0 && (
                  <div className="flex justify-between text-maison-accent">
                    <span>Coupon ({cart.couponCode})</span>
                    <span>-{formatPrice(cart.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-maison-dark/80">
                  <span>Insured Delivery</span>
                  <span>{cart.shippingFee === 0 ? 'Complimentary' : formatPrice(cart.shippingFee)}</span>
                </div>
                <div className="flex justify-between text-xl font-serif text-maison-dark pt-3 border-t border-maison-beige">
                  <span>Total</span>
                  <span>{formatPrice(cart.total)}</span>
                </div>
              </div>

              <button type="submit" disabled={placing} className="btn-maison-primary w-full">
                <ShieldCheck className="w-4 h-4" />
                {placing
                  ? 'Processing Atelier Order...'
                  : paymentMethod === 'razorpay'
                  ? `Pay ${formatPrice(cart.total)} via Razorpay`
                  : `Place Order (${formatPrice(cart.total)})`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckoutPage;
