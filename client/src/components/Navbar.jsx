import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useSiteContent } from '../context/ContentContext';
import SearchBar from './SearchBar';

const NAV_LINKS = [
  { label: 'Shop', to: '/shop' },
  { label: 'Bridal', to: '/shop?category=bridal-collection' },
  { label: 'Lookbook', to: '/lookbook' },
  { label: 'Bespoke', to: '/appointments' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

const Navbar = () => {
  const { isAuthenticated, isAdmin, user } = useAuth();
  const { itemCount, setDrawerOpen } = useCart();
  const { wishlist } = useWishlist();
  const { content } = useSiteContent();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40">
      {/* Announcement Bar */}
      <div className="bg-maison-dark text-maison-bg text-[10px] sm:text-[11px] uppercase tracking-[0.22em] py-2.5 px-4 text-center">
        <span className="line-clamp-1">{content.announcementText}</span>
      </div>

      {/* Main Navigation */}
      <nav
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'bg-maison-bg/95 backdrop-blur-md border-maison-beige py-3.5'
            : 'bg-maison-bg border-maison-beige/70 py-4'
        }`}
      >
        <div className="maison-container flex items-center justify-between gap-4">
          {/* Mobile Menu Trigger */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="p-1.5 text-maison-dark"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Left Desktop Links */}
          <div className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.slice(0, 3).map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `text-[11px] uppercase tracking-[0.2em] transition-colors hover:text-maison-accent ${
                    isActive ? 'text-maison-dark font-medium underline underline-offset-8' : 'text-maison-dark/80'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Centered Luxury Brand Wordmark */}
          <Link
            to="/"
            className="font-serif text-2xl sm:text-3xl tracking-[0.3em] uppercase text-maison-dark font-normal pl-[0.3em]"
          >
            MAISON
          </Link>

          {/* Right Desktop Links & Icons */}
          <div className="flex items-center gap-5 sm:gap-6">
            <div className="hidden lg:flex items-center gap-7 mr-2">
              {NAV_LINKS.slice(3).map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `text-[11px] uppercase tracking-[0.2em] transition-colors hover:text-maison-accent ${
                      isActive
                        ? 'text-maison-dark font-medium underline underline-offset-8'
                        : 'text-maison-dark/80'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Toggle search"
              className="text-maison-dark hover:text-maison-accent transition-colors"
            >
              <Search className="w-4 h-4 stroke-[1.6]" />
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative text-maison-dark hover:text-maison-accent transition-colors hidden sm:inline-flex"
            >
              <Heart className="w-4 h-4 stroke-[1.6]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-maison-accent text-maison-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                aria-label="Admin Dashboard"
                title="Atelier Admin Dashboard"
                className="text-maison-accent hover:text-maison-dark transition-colors hidden sm:inline-flex"
              >
                <LayoutDashboard className="w-4 h-4 stroke-[1.7]" />
              </Link>
            )}

            <Link
              to={isAuthenticated ? '/account' : '/login'}
              aria-label={isAuthenticated ? `Account (${user?.name})` : 'Sign in'}
              className="text-maison-dark hover:text-maison-accent transition-colors"
            >
              <User className="w-4 h-4 stroke-[1.6]" />
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open shopping bag"
              className="relative text-maison-dark hover:text-maison-accent transition-colors flex items-center gap-1.5"
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.6]" />
              <span className="text-[11px] font-medium">({itemCount})</span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-maison-beige mt-3.5 pt-3.5">
            <div className="maison-container max-w-2xl">
              <SearchBar
                navigateOnSubmit
                onSubmit={(val) => {
                  setSearchOpen(false);
                  navigate(val.trim() ? `/shop?search=${encodeURIComponent(val.trim())}` : '/shop');
                }}
              />
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-maison-dark/50 backdrop-blur-[2px]"
          />
          <div className="relative w-80 max-w-[85vw] bg-maison-bg h-full flex flex-col justify-between p-6 border-r border-maison-beige z-10 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-maison-beige">
                <span className="font-serif text-2xl tracking-[0.28em] uppercase">MAISON</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-6 space-y-4">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="block font-serif text-2xl text-maison-dark hover:text-maison-accent py-1"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-maison-beige space-y-3 text-xs uppercase tracking-[0.18em]">
              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-1 text-maison-dark"
              >
                <span>Wishlist</span>
                <span>({wishlist.length})</span>
              </Link>
              <Link
                to={isAuthenticated ? '/account' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="block py-1 text-maison-dark"
              >
                {isAuthenticated ? 'My Account' : 'Sign In / Register'}
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block py-1 text-maison-accent font-medium"
                >
                  Admin Dashboard
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
