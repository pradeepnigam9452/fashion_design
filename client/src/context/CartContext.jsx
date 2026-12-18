import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'maison_guest_cart';

const calculateGuestSummary = (items) => {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee = subtotal === 0 || subtotal >= 25000 ? 0 : 750;
  return {
    items,
    couponCode: null,
    discountAmount: 0,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
  };
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({
    items: [],
    couponCode: null,
    discountAmount: 0,
    subtotal: 0,
    shippingFee: 0,
    total: 0,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      const saved = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
      setCart(calculateGuestSummary(saved));
      return;
    }

    try {
      setLoading(true);
      const guestItems = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
      if (guestItems.length > 0) {
        const { data } = await api.post('/cart/merge', { items: guestItems });
        localStorage.removeItem(GUEST_CART_KEY);
        setCart(data.cart);
      } else {
        const { data } = await api.get('/cart');
        setCart(data.cart);
      }
    } catch {
      // Fallback safely
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (product, { size = 'M', color = 'Ivory Beige', quantity = 1 } = {}) => {
    if (!isAuthenticated) {
      const current = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
      const idx = current.findIndex(
        (i) => i.product === product._id && i.size === size && i.color === color
      );
      if (idx > -1) {
        current[idx].quantity += quantity;
      } else {
        current.push({
          _id: `${product._id}-${size}-${color}`,
          product: product._id,
          name: product.name,
          slug: product.slug,
          image: product.images?.[0],
          price: product.price,
          size,
          color,
          quantity,
        });
      }
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(current));
      setCart(calculateGuestSummary(current));
      toast.success(`${product.name} added to bag`);
      setDrawerOpen(true);
      return;
    }

    try {
      const { data } = await api.post('/cart/items', {
        productId: product._id,
        size,
        color,
        quantity,
      });
      setCart(data.cart);
      toast.success(`${product.name} added to bag`);
      setDrawerOpen(true);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (!isAuthenticated) {
      let current = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
      if (quantity <= 0) {
        current = current.filter((i) => i._id !== itemId);
      } else {
        current = current.map((i) => (i._id === itemId ? { ...i, quantity } : i));
      }
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(current));
      setCart(calculateGuestSummary(current));
      return;
    }

    try {
      const { data } = await api.put(`/cart/items/${itemId}`, { quantity });
      setCart(data.cart);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const removeItem = async (itemId) => {
    if (!isAuthenticated) {
      const current = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]').filter(
        (i) => i._id !== itemId
      );
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(current));
      setCart(calculateGuestSummary(current));
      toast.success('Removed from bag');
      return;
    }

    try {
      const { data } = await api.delete(`/cart/items/${itemId}`);
      setCart(data.cart);
      toast.success('Removed from bag');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const clearCart = async () => {
    localStorage.removeItem(GUEST_CART_KEY);
    if (!isAuthenticated) {
      setCart(calculateGuestSummary([]));
      return;
    }
    try {
      const { data } = await api.delete('/cart');
      setCart(data.cart);
    } catch {
      setCart(calculateGuestSummary([]));
    }
  };

  const applyCoupon = async (code) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to apply atelier privilege coupons');
      return;
    }
    const { data } = await api.post('/cart/coupon', { code });
    setCart(data.cart);
    toast.success(data.message || 'Coupon applied');
  };

  const removeCoupon = async () => {
    if (!isAuthenticated) return;
    const { data } = await api.delete('/cart/coupon');
    setCart(data.cart);
    toast.success('Coupon removed');
  };

  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        loading,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        applyCoupon,
        removeCoupon,
        refreshCart: fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
