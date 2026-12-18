import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, Trash2, ArrowRight, Tag, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { formatPrice, resolveImageUrl } from '../utils/formatters';

const CartPage = () => {
  const { cart, updateQuantity, removeItem, applyCoupon, removeCoupon } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    try {
      setApplying(true);
      await applyCoupon(couponInput.trim());
      setCouponInput('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="py-14 sm:py-20 bg-maison-bg min-h-[70vh]">
      <div className="maison-container">
        <div className="border-b border-maison-beige pb-8 mb-10">
          <p className="maison-eyebrow mb-2">Atelier Selection</p>
          <h1 className="maison-heading-lg text-maison-dark">Your Shopping Bag</h1>
        </div>

        {cart.items.length === 0 ? (
          <div className="py-20 text-center border border-maison-beige bg-maison-secondary/40">
            <ShoppingBag className="w-10 h-10 text-maison-taupe mx-auto mb-4 stroke-[1.2]" />
            <h2 className="font-serif text-3xl text-maison-dark mb-3">Your bag is currently empty</h2>
            <p className="text-sm text-maison-taupe mb-8 max-w-md mx-auto">
              Explore our seasonal ready-to-wear, handloom sarees, and bridal atelier creations.
            </p>
            <Link to="/shop" className="btn-maison-primary">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Cart Items */}
            <div className="lg:col-span-8 divide-y divide-maison-beige border-t border-b border-maison-beige">
              {cart.items.map((item) => (
                <div key={item._id} className="py-6 flex gap-5 sm:gap-6">
                  <Link
                    to={`/product/${item.slug || item.product}`}
                    className="w-24 sm:w-28 aspect-[3/4] bg-maison-secondary shrink-0 overflow-hidden"
                  >
                    <img
                      src={resolveImageUrl(item.image)}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/product/${item.slug || item.product}`}
                          className="font-serif text-xl sm:text-2xl text-maison-dark hover:text-maison-accent"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs uppercase tracking-[0.16em] text-maison-taupe mt-1.5">
                          Size: {item.size} · Palette: {item.color}
                        </p>
                      </div>
                      <p className="font-medium text-base text-maison-dark">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4">
                      <div className="flex items-center border border-maison-beige">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="px-3 py-1.5 hover:bg-maison-secondary"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 text-xs font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="px-3 py-1.5 hover:bg-maison-secondary"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item._id)}
                        className="text-xs uppercase tracking-[0.16em] text-maison-taupe hover:text-maison-dark flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">
              <div className="bg-maison-secondary border border-maison-beige p-7 space-y-6">
                <h2 className="font-serif text-2xl text-maison-dark">Order Summary</h2>

                {/* Coupon Form */}
                <div className="space-y-2">
                  <span className="maison-label">Privilege Code (Try MAISON10)</span>
                  {cart.couponCode ? (
                    <div className="flex items-center justify-between bg-maison-bg border border-maison-beige px-3.5 py-2.5 text-xs">
                      <span className="flex items-center gap-2 font-medium text-maison-accent">
                        <Tag className="w-3.5 h-3.5" /> {cart.couponCode} applied
                      </span>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="text-maison-taupe hover:text-maison-dark underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter code"
                        className="maison-input bg-maison-bg py-2 flex-1"
                      />
                      <button
                        type="submit"
                        disabled={applying}
                        className="btn-maison-outline py-2 px-4"
                      >
                        Apply
                      </button>
                    </form>
                  )}
                </div>

                <div className="space-y-3 text-sm pt-4 border-t border-maison-beige">
                  <div className="flex justify-between text-maison-dark/80">
                    <span>Subtotal</span>
                    <span>{formatPrice(cart.subtotal)}</span>
                  </div>
                  {cart.discountAmount > 0 && (
                    <div className="flex justify-between text-maison-accent">
                      <span>Privilege Discount</span>
                      <span>-{formatPrice(cart.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-maison-dark/80">
                    <span>Insured Atelier Courier</span>
                    <span>{cart.shippingFee === 0 ? 'Complimentary' : formatPrice(cart.shippingFee)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-serif text-maison-dark pt-3 border-t border-maison-beige">
                    <span>Total</span>
                    <span>{formatPrice(cart.total)}</span>
                  </div>
                </div>

                <Link to="/checkout" className="btn-maison-primary w-full">
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
