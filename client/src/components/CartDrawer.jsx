import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatPrice, resolveImageUrl } from '../utils/formatters';

const CartDrawer = () => {
  const { cart, drawerOpen, setDrawerOpen, updateQuantity, removeItem } = useCart();

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-maison-dark/50 backdrop-blur-[2px] z-50"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-maison-bg border-l border-maison-beige z-50 flex flex-col"
          >
            <div className="px-6 py-5 border-b border-maison-beige flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-[0.22em] text-maison-taupe block">
                  Atelier Selection
                </span>
                <h2 className="font-serif text-2xl text-maison-dark">Shopping Bag</h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close bag"
                className="p-2 text-maison-dark hover:text-maison-accent transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {cart.items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-maison-taupe stroke-[1.2] mb-4" />
                  <h3 className="font-serif text-2xl text-maison-dark mb-2">Your bag is empty</h3>
                  <p className="text-sm text-maison-taupe max-w-xs mb-6">
                    Discover our latest couture silhouettes, silk trenches, and hand-loomed pieces.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="btn-maison-primary"
                  >
                    Explore Shop
                  </Link>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div
                    key={item._id}
                    className="flex gap-4 pb-6 border-b border-maison-beige/70 last:border-b-0"
                  >
                    <Link
                      to={`/product/${item.slug || item.product}`}
                      onClick={() => setDrawerOpen(false)}
                      className="w-20 h-28 bg-maison-secondary shrink-0 overflow-hidden"
                    >
                      <img
                        src={resolveImageUrl(item.image)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${item.slug || item.product}`}
                            onClick={() => setDrawerOpen(false)}
                            className="font-serif text-lg text-maison-dark hover:text-maison-accent leading-tight"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item._id)}
                            aria-label="Remove item"
                            className="text-maison-taupe hover:text-maison-dark p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-maison-taupe mt-1">
                          Size: {item.size} · {item.color}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-maison-beige">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="px-2.5 py-1 text-maison-dark hover:bg-maison-secondary"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-xs font-medium">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="px-2.5 py-1 text-maison-dark hover:bg-maison-secondary"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-medium text-maison-dark">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.items.length > 0 && (
              <div className="p-6 border-t border-maison-beige bg-maison-secondary/50 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-maison-taupe">
                    <span>Subtotal</span>
                    <span>{formatPrice(cart.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-maison-taupe">
                    <span>Complimentary Courier</span>
                    <span>{cart.shippingFee === 0 ? 'Complimentary' : formatPrice(cart.shippingFee)}</span>
                  </div>
                  <div className="flex justify-between font-medium text-maison-dark text-base pt-2 border-t border-maison-beige">
                    <span>Estimated Total</span>
                    <span>{formatPrice(cart.total)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="btn-maison-outline w-full text-center px-3"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setDrawerOpen(false)}
                    className="btn-maison-primary w-full text-center px-3"
                  >
                    Checkout <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
