import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import ProductGrid from '../components/ProductGrid';

const WishlistPage = () => {
  const { wishlist, loading } = useWishlist();
  const { isAuthenticated } = useAuth();

  return (
    <div className="py-14 sm:py-20 bg-maison-bg min-h-[70vh]">
      <div className="maison-container">
        <div className="border-b border-maison-beige pb-8 mb-10">
          <p className="maison-eyebrow mb-2">Personal Archive</p>
          <h1 className="maison-heading-lg text-maison-dark">Saved Wishlist</h1>
        </div>

        {!isAuthenticated ? (
          <div className="py-20 text-center border border-maison-beige bg-maison-secondary/40 px-6">
            <Heart className="w-10 h-10 text-maison-taupe mx-auto mb-4 stroke-[1.2]" />
            <h2 className="font-serif text-3xl text-maison-dark mb-3">Sign in to view saved pieces</h2>
            <p className="text-sm text-maison-taupe mb-7 max-w-md mx-auto">
              Curate your personal MAISON wardrobe across devices by signing into your member
              account.
            </p>
            <Link to="/login" className="btn-maison-primary">
              Sign In
            </Link>
          </div>
        ) : (
          <ProductGrid
            products={wishlist}
            loading={loading}
            emptyTitle="Your Wishlist is Empty"
            emptyMessage="Save pieces you admire while browsing our collections to revisit them here."
            emptyAction={
              <Link to="/shop" className="btn-maison-primary">
                Explore Collections
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
