import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ShoppingBag, Minus, Plus, Check, Scissors } from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductGrid from '../components/ProductGrid';
import { formatPrice, resolveImageUrl } from '../utils/formatters';

const ProductDetailsPage = () => {
  const { idOrSlug } = useParams();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/products/${idOrSlug}`);
        const prod = data.product;
        setProduct(prod);
        setRelated(data.related || []);
        setSelectedSize(prod.sizes?.[0] || 'M');
        setSelectedColor(prod.colors?.[0]?.name || 'Ivory Beige');
        setActiveImage(0);
        setQuantity(1);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
    window.scrollTo(0, 0);
  }, [idOrSlug]);

  if (loading) return <LoadingSpinner fullScreen text="Preparing Atelier Piece..." />;

  if (!product) {
    return (
      <div className="maison-container py-24 text-center">
        <h1 className="maison-heading-lg mb-4">Piece Not Found</h1>
        <p className="text-sm text-maison-taupe mb-6">
          This piece may have moved into the private archive.
        </p>
        <Link to="/shop" className="btn-maison-primary">
          Return to Shop
        </Link>
      </div>
    );
  }

  const wishlisted = isInWishlist(product._id);

  const handleAddToCart = () => {
    addToCart(product, {
      size: selectedSize,
      color: selectedColor,
      quantity,
    });
  };

  return (
    <div className="py-12 sm:py-16 bg-maison-bg">
      <div className="maison-container">
        {/* Breadcrumb */}
        <nav className="text-xs uppercase tracking-[0.18em] text-maison-taupe mb-10 flex items-center gap-2">
          <Link to="/" className="hover:text-maison-dark">
            Home
          </Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-maison-dark">
            Shop
          </Link>
          <span>/</span>
          {product.category && (
            <>
              <Link
                to={`/shop?category=${product.category.slug}`}
                className="hover:text-maison-dark"
              >
                {product.category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-maison-dark truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[3/4] bg-maison-secondary overflow-hidden">
              <img
                src={resolveImageUrl(product.images[activeImage])}
                alt={product.name}
                className="w-full h-full object-cover object-top"
              />
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`aspect-[3/4] overflow-hidden border transition-all ${
                      activeImage === idx ? 'border-maison-dark' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveImageUrl(img)}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="lg:col-span-5 space-y-7 lg:sticky lg:top-28 self-start">
            <div className="border-b border-maison-beige pb-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="maison-eyebrow">{product.category?.name || 'Atelier'}</span>
                <span className="text-xs text-maison-taupe">SKU: {product.sku}</span>
              </div>
              <h1 className="maison-heading-lg text-maison-dark">{product.name}</h1>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-serif text-maison-dark">
                  {formatPrice(product.price)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-sm text-maison-taupe line-through">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}
              </div>
              <p className="text-xs text-maison-accent flex items-center gap-1.5">
                {product.stock > 0 ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    In Atelier Stock ({product.stock} available)
                  </>
                ) : (
                  'Currently Sold Out — Request Custom Commission'
                )}
              </p>
            </div>

            <p className="text-sm sm:text-base text-maison-dark/80 leading-relaxed">
              {product.description}
            </p>

            {/* Color Selection */}
            {product.colors?.length > 0 && (
              <div>
                <span className="maison-label">
                  Palette: <strong className="text-maison-dark">{selectedColor}</strong>
                </span>
                <div className="flex items-center gap-3">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      title={c.name}
                      className={`w-8 h-8 rounded-full border-2 transition-transform ${
                        selectedColor === c.name
                          ? 'border-maison-dark scale-110'
                          : 'border-maison-beige'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {product.sizes?.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="maison-label mb-0">Size</span>
                  <Link
                    to="/appointments"
                    className="text-[11px] uppercase tracking-[0.15em] text-maison-accent hover:text-maison-dark underline underline-offset-4"
                  >
                    Request Bespoke Sizing
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-[3.25rem] px-4 py-2.5 text-xs uppercase tracking-[0.16em] border transition-colors ${
                        selectedSize === sz
                          ? 'bg-maison-dark text-maison-bg border-maison-dark'
                          : 'border-maison-beige text-maison-dark hover:border-maison-dark'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-maison-beige">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3.5 py-3 hover:bg-maison-secondary"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-5 text-sm font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                    aria-label="Increase quantity"
                    className="px-3.5 py-3 hover:bg-maison-secondary"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={handleAddToCart}
                  className="btn-maison-primary flex-1"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {product.stock > 0 ? 'Add to Shopping Bag' : 'Out of Stock'}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Toggle wishlist"
                  className={`p-3.5 border transition-colors ${
                    wishlisted
                      ? 'bg-maison-dark text-maison-white border-maison-dark'
                      : 'border-maison-beige text-maison-dark hover:border-maison-dark'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              {product.isCustomAvailable && (
                <Link to="/appointments" className="btn-maison-outline w-full">
                  <Scissors className="w-4 h-4" /> Book Custom Couture Fitting
                </Link>
              )}
            </div>

            {/* Fabric & Care */}
            <div className="border-t border-maison-beige pt-6 space-y-3 text-sm">
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-maison-taupe block mb-1">
                  Composition &amp; Care
                </span>
                <p className="text-maison-dark/80">{product.fabricCare}</p>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-maison-taupe block mb-1">
                  Atelier Delivery
                </span>
                <p className="text-maison-dark/80">
                  Complimentary insured delivery on orders above ₹25,000. Packaged in signature
                  unbleached linen garment covers.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-24 pt-16 border-t border-maison-beige">
            <div className="mb-10">
              <p className="maison-eyebrow mb-2">Complementary Silhouettes</p>
              <h2 className="maison-heading-md text-maison-dark">You May Also Covet</h2>
            </div>
            <ProductGrid products={related} />
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetailsPage;
