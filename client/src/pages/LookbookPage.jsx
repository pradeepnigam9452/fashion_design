import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const LOOKBOOK_PLATES = [
  {
    plate: 'Plate 01',
    title: 'The Limestone Trench',
    season: 'Autumn / Winter Atelier',
    description:
      'Cut in heavyweight 30-momme mulberry silk twill with sculpted storm drapery and natural horn hardware.',
    image: '/images/hero-editorial.jpg',
    link: '/product/celine-draped-silk-trench',
    cta: 'Shop the Trench',
  },
  {
    plate: 'Plate 02',
    title: 'Parisian Bridal Organza',
    season: 'Bridal Couture',
    description:
      'Whisper-light layers of ivory silk organza paired with hand-applied micro-seed pearls along an architectural bodice.',
    image: '/images/bridal-atelier.jpg',
    link: '/product/aurelia-ivory-silk-organza-bridal-gown',
    cta: 'Discover Bridal Couture',
  },
  {
    plate: 'Plate 03',
    title: 'Camel Merino Tailoring',
    season: 'Women’s Ready-to-Wear',
    description:
      'Unflinching double-breasted structure softened by fluid pleated silk trousers in warm sand and ivory.',
    image: '/images/womens-collection.jpg',
    link: '/product/atelier-double-breasted-wool-blazer',
    cta: 'Shop Tailoring',
  },
  {
    plate: 'Plate 04',
    title: 'The Travertine Linen Suit',
    season: 'Men’s Atelier',
    description:
      'Belgian flax woven with raw tussar silk for an effortless drape across sunlit stone galleries.',
    image: '/images/mens-collection.jpg',
    link: '/product/verrier-taupe-linen-silk-suit',
    cta: 'Shop Menswear',
  },
  {
    plate: 'Plate 05',
    title: 'Benarasi Champagne Tissue',
    season: 'Heritage Ethnic',
    description:
      'Woven by fourth-generation master artisans over six weeks using tested antique gold zari.',
    image: '/images/ethnic-couture.jpg',
    link: '/product/zari-champagne-handloom-saree',
    cta: 'Shop Handloom Couture',
  },
  {
    plate: 'Plate 06',
    title: 'Bias-Cut Twilight Charmeuse',
    season: 'Evening Salon',
    description:
      '45-degree bias cutting lets heavyweight espresso silk charmeuse skim the silhouette with liquid poise.',
    image: '/images/western-tailoring.jpg',
    link: '/product/lumiere-espresso-bias-cut-slip-dress',
    cta: 'Shop Evening Wear',
  },
];

const LookbookPage = () => {
  return (
    <div className="bg-maison-bg py-16 sm:py-24">
      <div className="maison-container">
        <div className="max-w-3xl mb-16 space-y-4">
          <p className="maison-eyebrow">Editorial Archive — Collection IV</p>
          <h1 className="maison-heading-xl text-maison-dark">The MAISON Lookbook</h1>
          <p className="text-base text-maison-dark/75 leading-relaxed">
            Photographed in natural daylight across limestone courtyards and quiet ateliers,
            Collection IV celebrates proportion, movement, and unadorned luxury textiles.
          </p>
        </div>

        <div className="space-y-24">
          {LOOKBOOK_PLATES.map((item, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <div
                key={item.plate}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
              >
                <div className={`lg:col-span-7 ${reversed ? 'lg:order-2' : ''}`}>
                  <div className="aspect-[4/5] sm:aspect-[4/4] bg-maison-secondary overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className={`lg:col-span-5 space-y-5 ${reversed ? 'lg:order-1' : ''}`}>
                  <span className="text-[11px] uppercase tracking-[0.25em] text-maison-accent block">
                    {item.plate} · {item.season}
                  </span>
                  <h2 className="maison-heading-lg text-maison-dark">{item.title}</h2>
                  <p className="text-sm sm:text-base text-maison-dark/80 leading-relaxed">
                    {item.description}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-4">
                    <Link to={item.link} className="btn-maison-primary">
                      {item.cta} <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link to="/appointments" className="btn-maison-outline">
                      Request Custom Fit
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LookbookPage;
