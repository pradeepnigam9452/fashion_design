import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Scissors, Instagram } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useSiteContent } from '../context/ContentContext';
import CollectionCard from '../components/CollectionCard';
import ProductGrid from '../components/ProductGrid';
import { resolveImageUrl } from '../utils/formatters';

const TESTIMONIALS = [
  {
    quote:
      'Every stitch on my bridal reception gown felt architectural yet weightless. Elena and the drapers understood my silhouette immediately.',
    author: 'Rhea Kapoor-Mehta',
    city: 'Mumbai',
    piece: 'Aurelia Silk Organza Gown',
  },
  {
    quote:
      'The Verrier linen-silk suit is the finest tailored piece in my wardrobe. Unstructured comfort with unmistakable Parisian poise.',
    author: 'Arjun Malhotra',
    city: 'New Delhi',
    piece: 'Verrier Taupe Suit',
  },
  {
    quote:
      'From the private Kala Ghoda salon consultation to the final linen garment bag, MAISON delivers rare quiet luxury.',
    author: 'Nandini Rao',
    city: 'Bengaluru',
    piece: 'Celine Draped Silk Trench',
  },
];

const INSTAGRAM_FEED = [
  { src: '/images/hero-editorial.jpg', caption: 'Collection IV — Limestone Atelier' },
  { src: '/images/bridal-atelier.jpg', caption: 'Bridal Organza Drapery' },
  { src: '/images/womens-collection.jpg', caption: 'Tailored Merino & Silk' },
  { src: '/images/ethnic-couture.jpg', caption: 'Handloom Benarasi Tissue' },
  { src: '/images/accessories-leather.jpg', caption: 'Calfskin & Brass Archive' },
  { src: '/images/mens-collection.jpg', caption: 'Belgian Flax & Tussar' },
];

const EDITORIAL_LOOKBOOK = [
  {
    title: 'Chapter I — Architectural Ivory',
    subtitle: '30-momme mulberry silk tailored in sweeping floor-length proportions.',
    image: '/images/lookbook-silk.jpg',
    to: '/lookbook',
  },
  {
    title: 'Chapter II — Sculpted Evening',
    subtitle: 'Liquid bias-cut charmeuse and tonal merino suiting for twilight salons.',
    image: '/images/western-tailoring.jpg',
    to: '/shop?category=western-wear',
  },
  {
    title: 'Chapter III — Heirloom Weaves',
    subtitle: 'Six-week handloom tissue and tonal resham reimagined for modern ceremonies.',
    image: '/images/ethnic-couture.jpg',
    to: '/shop?category=ethnic-wear',
  },
];

const HomePage = () => {
  const { content } = useSiteContent();
  const [categories, setCategories] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [catRes, newRes, bestRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?newArrival=true&limit=4'),
          api.get('/products?bestSeller=true&limit=4'),
        ]);
        setCategories(catRes.data.categories || []);
        setNewArrivals(newRes.data.products || []);
        setBestSellers(bestRes.data.products || []);
      } catch {
        // Keep graceful empty state if API unreachable
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      setSubscribing(true);
      const { data } = await api.post('/newsletter/subscribe', {
        email: newsletterEmail,
        source: 'home_editorial',
      });
      toast.success(data.message);
      setNewsletterEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="overflow-hidden">
      {/* 1. Full-Width Luxury Hero */}
      <section className="relative min-h-[84vh] lg:min-h-[90vh] flex items-end bg-maison-dark">
        <img
          src={resolveImageUrl(content.heroImage)}
          alt={content.heroTitle}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-maison-dark/80 via-maison-dark/25 to-maison-dark/15" />

        <div className="relative z-10 maison-container pb-14 sm:pb-20 pt-32 w-full">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl text-maison-white"
          >
            <p className="text-[11px] uppercase tracking-[0.28em] text-maison-beige mb-4">
              {content.heroEyebrow}
            </p>
            <h1 className="maison-heading-xl text-maison-white mb-6">{content.heroTitle}</h1>
            <p className="text-sm sm:text-base text-maison-beige/90 max-w-xl leading-relaxed mb-8">
              {content.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/shop" className="btn-maison-light">
                {content.heroCtaText} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/appointments"
                className="inline-flex items-center gap-2 border border-maison-white/60 text-maison-white px-7 py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-maison-white hover:text-maison-dark transition-all"
              >
                Book Private Fitting
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Brand Introduction */}
      <section className="py-20 sm:py-28 border-b border-maison-beige bg-maison-bg">
        <div className="maison-container max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p className="maison-eyebrow mb-4">{content.brandIntroEyebrow}</p>
            <h2 className="maison-heading-lg text-maison-dark mb-6">{content.brandIntroTitle}</h2>
            <p className="text-base sm:text-lg text-maison-dark/75 leading-relaxed max-w-2xl mx-auto mb-8">
              {content.brandIntroText}
            </p>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-maison-dark border-b border-maison-dark pb-1 hover:text-maison-accent hover:border-maison-accent transition-colors"
            >
              Read Our Heritage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 3. Featured Collections */}
      <section className="py-20 sm:py-24 bg-maison-secondary/40 border-b border-maison-beige">
        <div className="maison-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="maison-eyebrow mb-2">Curated Houses</p>
              <h2 className="maison-heading-lg text-maison-dark">Featured Collections</h2>
            </div>
            <Link
              to="/shop"
              className="text-xs uppercase tracking-[0.2em] text-maison-dark hover:text-maison-accent inline-flex items-center gap-2"
            >
              View All Categories <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.slice(0, 4).map((cat, idx) => (
              <CollectionCard key={cat._id} category={cat} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. New Arrivals */}
      <section className="py-20 sm:py-24 bg-maison-bg">
        <div className="maison-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="maison-eyebrow mb-2">Just Arrived in Atelier</p>
              <h2 className="maison-heading-lg text-maison-dark">New Arrivals</h2>
            </div>
            <Link
              to="/shop?sort=newest"
              className="text-xs uppercase tracking-[0.2em] text-maison-dark hover:text-maison-accent inline-flex items-center gap-2"
            >
              Shop New Season <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <ProductGrid products={newArrivals} loading={loading} />
        </div>
      </section>

      {/* 5. Designer Story Section */}
      <section className="py-20 sm:py-28 bg-maison-secondary border-y border-maison-beige">
        <div className="maison-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-[4/5] overflow-hidden bg-maison-beige">
                <img
                  src={resolveImageUrl(content.designerImage)}
                  alt={content.designerName}
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            <div className="lg:col-span-7 lg:pl-8 space-y-6">
              <p className="maison-eyebrow">The Creative Director</p>
              <h2 className="maison-heading-lg text-maison-dark">
                {content.designerName} — {content.designerTitle}
              </h2>
              <blockquote className="font-serif italic text-2xl sm:text-3xl text-maison-accent leading-snug border-l-2 border-maison-accent pl-6 py-1">
                &ldquo;{content.designerQuote}&rdquo;
              </blockquote>
              <p className="text-sm sm:text-base text-maison-dark/80 leading-relaxed max-w-xl">
                {content.designerBio}
              </p>
              <div className="pt-2">
                <Link to="/about" className="btn-maison-outline">
                  Discover the Designer&apos;s Journey
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Best-Selling Products */}
      <section className="py-20 sm:py-24 bg-maison-bg">
        <div className="maison-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="maison-eyebrow mb-2">Atelier Icons</p>
              <h2 className="maison-heading-lg text-maison-dark">Signature Best Sellers</h2>
            </div>
            <Link
              to="/shop?sort=bestseller"
              className="text-xs uppercase tracking-[0.2em] text-maison-dark hover:text-maison-accent inline-flex items-center gap-2"
            >
              View Icons <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <ProductGrid products={bestSellers} loading={loading} />
        </div>
      </section>

      {/* 7. Editorial Lookbook */}
      <section className="py-20 sm:py-28 bg-maison-dark text-maison-bg">
        <div className="maison-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
            <div>
              <span className="text-[11px] uppercase tracking-[0.24em] text-maison-beige block mb-2">
                Vogue Editorial Archive
              </span>
              <h2 className="maison-heading-lg text-maison-white">The Seasonal Lookbook</h2>
            </div>
            <Link
              to="/lookbook"
              className="text-xs uppercase tracking-[0.2em] text-maison-beige hover:text-maison-white inline-flex items-center gap-2"
            >
              Enter Full Lookbook <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {EDITORIAL_LOOKBOOK.map((item) => (
              <Link key={item.title} to={item.to} className="group block">
                <div className="aspect-[3/4] overflow-hidden bg-maison-dark mb-5">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <h3 className="font-serif text-2xl text-maison-white mb-2 group-hover:text-maison-beige transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-maison-beige/75 leading-relaxed">{item.subtitle}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Custom Tailoring & Bridal Appointment Promotion */}
      <section className="py-20 sm:py-28 bg-maison-bg border-b border-maison-beige">
        <div className="maison-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 bg-maison-secondary border border-maison-beige">
            <div className="lg:col-span-6 p-8 sm:p-14 lg:p-16 flex flex-col justify-center space-y-6">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-maison-accent">
                <Scissors className="w-4 h-4" />
                <span>Made-to-Measure Couture</span>
              </div>
              <h2 className="maison-heading-lg text-maison-dark">{content.atelierPromoTitle}</h2>
              <p className="text-sm sm:text-base text-maison-dark/80 leading-relaxed">
                {content.atelierPromoText}
              </p>
              <ul className="space-y-2.5 text-sm text-maison-dark/80">
                <li className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-maison-accent shrink-0" />
                  <span>Private salon fittings in Kala Ghoda or virtual consultation</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-maison-accent shrink-0" />
                  <span>Custom textile dyeing, hand embroidery &amp; archival silk swatches</span>
                </li>
              </ul>
              <div className="pt-2">
                <Link to="/appointments" className="btn-maison-primary">
                  Reserve an Atelier Appointment <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 min-h-[380px]">
              <img
                src={resolveImageUrl(content.atelierPromoImage)}
                alt="MAISON Bespoke Tailoring"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9. Customer Testimonials */}
      <section className="py-20 sm:py-24 bg-maison-secondary/40 border-b border-maison-beige">
        <div className="maison-container">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="maison-eyebrow mb-2">Client Voices</p>
            <h2 className="maison-heading-lg text-maison-dark">Worn Across Celebrations</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.author}
                className="bg-maison-bg border border-maison-beige p-8 flex flex-col justify-between space-y-6"
              >
                <p className="font-serif text-xl text-maison-dark leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="pt-4 border-t border-maison-beige">
                  <p className="text-xs uppercase tracking-[0.18em] font-medium text-maison-dark">
                    {t.author} · {t.city}
                  </p>
                  <p className="text-xs text-maison-taupe mt-1">{t.piece}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Instagram Gallery */}
      <section className="py-20 bg-maison-bg border-b border-maison-beige">
        <div className="maison-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="maison-eyebrow mb-2">Atelier Dispatches</p>
              <h2 className="maison-heading-md text-maison-dark flex items-center gap-3">
                <Instagram className="w-5 h-5 text-maison-accent" />
                {content.instagramHandle}
              </h2>
            </div>
            <Link
              to="/lookbook"
              className="text-xs uppercase tracking-[0.2em] text-maison-dark hover:text-maison-accent"
            >
              Follow Our Editorial Feed →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {INSTAGRAM_FEED.map((item) => (
              <Link
                key={item.caption}
                to="/lookbook"
                className="group relative aspect-[3/4] overflow-hidden bg-maison-secondary"
              >
                <img
                  src={item.src}
                  alt={item.caption}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-maison-dark/0 group-hover:bg-maison-dark/45 transition-colors flex items-end p-3">
                  <span className="text-[10px] uppercase tracking-[0.15em] text-maison-white opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.caption}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Newsletter Subscription */}
      <section className="py-20 sm:py-24 bg-maison-secondary">
        <div className="maison-container max-w-2xl text-center">
          <p className="maison-eyebrow mb-3">Private Invitations</p>
          <h2 className="maison-heading-lg text-maison-dark mb-4">Join the MAISON Journal</h2>
          <p className="text-sm sm:text-base text-maison-dark/75 mb-8">
            Be first to access seasonal lookbooks, limited-edition couture drops, and private salon
            trunk shows.
          </p>
          <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Your email address"
              className="maison-input bg-maison-bg flex-1"
            />
            <button type="submit" disabled={subscribing} className="btn-maison-primary shrink-0">
              {subscribing ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
