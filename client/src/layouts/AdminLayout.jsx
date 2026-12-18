import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Layers,
  ClipboardList,
  Users,
  CalendarClock,
  Tag,
  Mail,
  FileEdit,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_LINKS = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products & Stock', to: '/admin/products', icon: ShoppingBag },
  { label: 'Categories', to: '/admin/categories', icon: Layers },
  { label: 'Orders', to: '/admin/orders', icon: ClipboardList },
  { label: 'Appointments', to: '/admin/appointments', icon: CalendarClock },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Coupons', to: '/admin/coupons', icon: Tag },
  { label: 'Newsletter', to: '/admin/newsletter', icon: Mail },
  { label: 'Site Content', to: '/admin/content', icon: FileEdit },
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-maison-bg text-maison-dark flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-maison-dark/40 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-maison-dark text-maison-bg flex flex-col justify-between z-50 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="overflow-y-auto">
          <div className="p-6 border-b border-maison-bg/15 flex items-center justify-between">
            <div>
              <Link to="/" className="font-serif text-2xl tracking-[0.25em] uppercase text-maison-white">
                MAISON
              </Link>
              <span className="block text-[10px] uppercase tracking-[0.22em] text-maison-taupe mt-1">
                Atelier Administration
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-maison-beige"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-4 space-y-1">
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors ${
                      isActive
                        ? 'bg-maison-accent text-maison-white font-medium'
                        : 'text-maison-beige/80 hover:bg-maison-bg/10 hover:text-maison-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 stroke-[1.6]" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-maison-bg/15 space-y-3">
          <div className="px-2">
            <p className="text-xs font-medium text-maison-white truncate">{user?.name}</p>
            <p className="text-[11px] text-maison-taupe truncate">{user?.email}</p>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2 text-xs uppercase tracking-[0.16em] text-maison-beige hover:text-maison-white border border-maison-bg/20"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs uppercase tracking-[0.16em] text-maison-taupe hover:text-maison-white transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-maison-bg/95 backdrop-blur border-b border-maison-beige px-5 sm:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 border border-maison-beige"
              aria-label="Open admin sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-[11px] uppercase tracking-[0.22em] text-maison-taupe">
              Maison Couture Management Suite
            </span>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-[0.18em] text-maison-accent hover:text-maison-dark"
          >
            Live Catalog →
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
