import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice, resolveImageUrl } from '../utils/formatters';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [hovered, setHovered] = useState(false);

  const primaryImage = resolveImageUrl(product.images?.[0]);
  const secondaryImage = resolveImageUrl(product.images?.[1] || product.images?.[0]);
  const wishlisted = isInWishlist(product._id);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, {
      size: product.sizes?.[0] || 'M',
      color: product.colors?.[0]?.name || 'Ivory Beige',
      quantity: 1,
    });
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <div
      className="group relative flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link
        to={`/product/${product.slug || product._id}`}
        className="relative aspect-[3/4] overflow-hidden bg-maison-secondary mb-4 block"
      >
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-cover object-top transition-all duration-700 ease-editorial ${
            hovered && secondaryImage !== primaryImage ? 'opacity-0 scale-105' : 'opacity-100 group-hover:scale-105'
          }`}
        />
        {secondaryImage !== primaryImage && (
          <img
            src={secondaryImage}
            alt={`${product.name} alternate view`}
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ease-editorial ${
              hovered ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
            }`}
          />
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNewArrival && (
            <span className="bg-maison-bg/95 text-maison-dark text-[10px] uppercase tracking-[0.2em] px-2.5 py-1">
              New
            </span>
          )}
          {product.stock === 0 && (
            <span className="bg-maison-dark text-maison-bg text-[10px] uppercase tracking-[0.2em] px-2.5 py-1">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Icon */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
            wishlisted
              ? 'bg-maison-dark text-maison-white'
              : 'bg-maison-bg/90 text-maison-dark hover:bg-maison-dark hover:text-maison-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Add Overlay */}
        {product.stock > 0 && (
          <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="w-full bg-maison-bg/95 backdrop-blur-sm text-maison-dark hover:bg-maison-dark hover:text-maison-bg py-2.5 text-[11px] uppercase tracking-[0.2em] font-medium flex items-center justify-center gap-2 transition-colors border border-maison-beige"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Quick Add
            </button>
          </div>
        )}
      </Link>

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-maison-taupe">
          <span>{product.category?.name || 'Atelier'}</span>
          {product.colors?.length > 0 && (
            <div className="flex items-center gap-1">
              {product.colors.slice(0, 3).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="w-2.5 h-2.5 rounded-full border border-maison-beige"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>
        <Link
          to={`/product/${product.slug || product._id}`}
          className="font-serif text-lg sm:text-xl text-maison-dark hover:text-maison-accent transition-colors leading-snug"
        >
          {product.name}
        </Link>
        <div className="flex items-center gap-2.5 text-sm">
          <span className="font-medium text-maison-dark">{formatPrice(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-maison-taupe line-through text-xs">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
