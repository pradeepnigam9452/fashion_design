import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useSiteContent } from '../context/ContentContext';

const Footer = () => {
  const { content } = useSiteContent();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      setSubmitting(true);
      const { data } = await api.post('/newsletter/subscribe', { email, source: 'footer' });
      toast.success(data.message);
      setEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-maison-dark text-maison-bg pt-20 pb-10 border-t border-maison-beige/20">
      <div className="maison-container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-maison-bg/15">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              to="/"
              className="font-serif text-3xl tracking-[0.3em] uppercase text-maison-white inline-block"
            >
              MAISON
            </Link>
            <p className="text-sm text-maison-beige/80 leading-relaxed max-w-sm">
              An international luxury fashion house and couture atelier dedicated to sculpted
              silhouettes, heritage weaves, and quiet modern elegance.
            </p>
            <div className="text-xs text-maison-taupe space-y-1">
              <p>{content.atelierAddress}</p>
              <p>{content.openingHours}</p>
            </div>
          </div>

          {/* Collections */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-maison-taupe">
              Collections
            </h4>
            <ul className="space-y-2.5 text-sm text-maison-beige/90">
              <li>
                <Link to="/shop?category=womens-wear" className="hover:text-maison-white transition-colors">
                  Women&apos;s Wear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=mens-wear" className="hover:text-maison-white transition-colors">
                  Men&apos;s Wear
                </Link>
              </li>
              <li>
                <Link to="/shop?category=bridal-collection" className="hover:text-maison-white transition-colors">
                  Bridal Couture
                </Link>
              </li>
              <li>
                <Link to="/shop?category=ethnic-wear" className="hover:text-maison-white transition-colors">
                  Ethnic Couture
                </Link>
              </li>
              <li>
                <Link to="/shop?category=accessories" className="hover:text-maison-white transition-colors">
                  Accessories
                </Link>
              </li>
            </ul>
          </div>

          {/* House & Services */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-maison-taupe">
              The House
            </h4>
            <ul className="space-y-2.5 text-sm text-maison-beige/90">
              <li>
                <Link to="/about" className="hover:text-maison-white transition-colors">
                  About the Designer
                </Link>
              </li>
              <li>
                <Link to="/lookbook" className="hover:text-maison-white transition-colors">
                  Editorial Lookbook
                </Link>
              </li>
              <li>
                <Link to="/appointments" className="hover:text-maison-white transition-colors">
                  Book an Appointment
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-maison-white transition-colors">
                  Track Orders
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-maison-white transition-colors">
                  Atelier Concierge
                </Link>
              </li>
            </ul>
          </div>

          {/* Private List Newsletter */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-maison-taupe">
              The Private List
            </h4>
            <p className="text-sm text-maison-beige/80 leading-relaxed">
              Receive invitations to private trunk shows, seasonal lookbooks, and limited atelier
              releases.
            </p>
            <form onSubmit={handleSubscribe} className="flex border-b border-maison-beige/40 pb-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 bg-transparent text-sm text-maison-white placeholder:text-maison-taupe focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe to newsletter"
                className="text-xs uppercase tracking-[0.2em] text-maison-beige hover:text-maison-white flex items-center gap-1.5 pl-3"
              >
                {submitting ? 'Joining...' : 'Join'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
            <p className="text-[11px] text-maison-taupe">
              Concierge: {content.contactEmail} · {content.contactPhone}
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-maison-taupe">
          <p>© {new Date().getFullYear()} MAISON Atelier. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/contact" className="hover:text-maison-beige transition-colors">
              Client Care
            </Link>
            <Link to="/appointments" className="hover:text-maison-beige transition-colors">
              Bespoke Services
            </Link>
            <Link to="/account" className="hover:text-maison-beige transition-colors">
              Member Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
