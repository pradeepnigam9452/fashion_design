import { Link } from 'react-router-dom';
import { useSiteContent } from '../context/ContentContext';
import { resolveImageUrl } from '../utils/formatters';

const JOURNEY_MILESTONES = [
  {
    year: '2016',
    title: 'Parisian Atelier Apprenticeship',
    text: 'Elena Varma trained at École de la Chambre Syndicale de la Couture Parisienne, mastering architectural pattern draping and bias cutting.',
  },
  {
    year: '2019',
    title: 'Textiles of Heritage India',
    text: 'Two years spent alongside master weavers in Varanasi and Chanderi developing signature unbleached mulberry silk tissue and fine muslin.',
  },
  {
    year: '2022',
    title: 'Founding the Flagship House',
    text: 'MAISON opened its limestone courtyard salon in Kala Ghoda, uniting Parisian structural restraint with hand-finished Indian artisanal craft.',
  },
  {
    year: '2026',
    title: 'Collection IV & Global Atelier',
    text: 'Launching made-to-measure bridal couture and limited ready-to-wear runs shipped globally in zero-plastic archival linen packaging.',
  },
];

const GALLERY_IMAGES = [
  { src: '/images/bespoke-tailoring.jpg', caption: 'Hand-draping raw silk on linen mannequins' },
  { src: '/images/bridal-atelier.jpg', caption: 'Bridal organza silhouette, Collection IV' },
  { src: '/images/ethnic-couture.jpg', caption: 'Six-week handloom tissue weave' },
  { src: '/images/accessories-leather.jpg', caption: 'Vegetable-tanned Italian calfskin studies' },
];

const AboutPage = () => {
  const { content } = useSiteContent();

  return (
    <div className="bg-maison-bg">
      {/* Hero Header */}
      <section className="py-20 sm:py-28 border-b border-maison-beige">
        <div className="maison-container grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="maison-eyebrow">The House &amp; Founder</p>
            <h1 className="maison-heading-xl text-maison-dark">
              {content.designerName}
            </h1>
            <p className="text-xs uppercase tracking-[0.22em] text-maison-accent">
              {content.designerTitle}
            </p>
            <p className="text-base text-maison-dark/80 leading-relaxed">{content.designerBio}</p>
            <blockquote className="font-serif italic text-2xl text-maison-accent border-l-2 border-maison-accent pl-5 py-1">
              &ldquo;{content.designerQuote}&rdquo;
            </blockquote>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/5] bg-maison-secondary overflow-hidden">
              <img
                src={resolveImageUrl(content.designerImage)}
                alt={content.designerName}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Brand Story & Philosophy */}
      <section className="py-20 sm:py-24 bg-maison-secondary/50 border-b border-maison-beige">
        <div className="maison-container grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <p className="maison-eyebrow">Brand Story</p>
            <h2 className="maison-heading-md text-maison-dark">{content.brandIntroTitle}</h2>
            <p className="text-sm sm:text-base text-maison-dark/80 leading-relaxed">
              {content.brandIntroText} Every garment carries an individual atelier serial number,
              honoring slow production cycles and natural, un-dyed neutral palettes.
            </p>
          </div>
          <div className="space-y-4">
            <p className="maison-eyebrow">Fashion Philosophy</p>
            <h2 className="maison-heading-md text-maison-dark">
              Architecture Softened by Living Textiles
            </h2>
            <p className="text-sm sm:text-base text-maison-dark/80 leading-relaxed">
              We reject fleeting seasonal excess in favor of enduring proportions—trench coats that
              move like liquid silk, structured merino blazers balanced by relaxed pleats, and
              bridal couture designed to become a family heirloom.
            </p>
          </div>
        </div>
      </section>

      {/* Designer Journey */}
      <section className="py-20 sm:py-24 border-b border-maison-beige">
        <div className="maison-container">
          <div className="max-w-xl mb-14">
            <p className="maison-eyebrow mb-2">Chronicle</p>
            <h2 className="maison-heading-lg text-maison-dark">The Designer&apos;s Journey</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {JOURNEY_MILESTONES.map((m) => (
              <div key={m.year} className="border-t border-maison-dark pt-6 space-y-3">
                <span className="font-serif text-3xl text-maison-accent block">{m.year}</span>
                <h3 className="font-serif text-xl text-maison-dark">{m.title}</h3>
                <p className="text-sm text-maison-dark/75 leading-relaxed">{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Atelier Image Gallery */}
      <section className="py-20 sm:py-24">
        <div className="maison-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="maison-eyebrow mb-2">Inside the Courtyard</p>
              <h2 className="maison-heading-lg text-maison-dark">Atelier Visual Archive</h2>
            </div>
            <Link to="/appointments" className="btn-maison-outline">
              Visit Our Atelier
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {GALLERY_IMAGES.map((img) => (
              <div key={img.caption} className="space-y-3">
                <div className="aspect-[3/4] overflow-hidden bg-maison-secondary">
                  <img
                    src={img.src}
                    alt={img.caption}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs text-maison-taupe tracking-wide">{img.caption}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
