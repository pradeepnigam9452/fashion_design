const mongoose = require('mongoose');

const siteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'maison_cms',
      unique: true,
    },
    announcementText: {
      type: String,
      default: 'AUTUMN / WINTER ATELIER COLLECTION NOW LIVE — COMPLIMENTARY SHIPPING ON ORDERS OVER ₹25,000',
    },
    heroEyebrow: {
      type: String,
      default: 'ATELIER COUTURE — COLLECTION IV',
    },
    heroTitle: {
      type: String,
      default: 'Quiet Luxury, Sculpted in Silk & Linen',
    },
    heroSubtitle: {
      type: String,
      default:
        'Architectural silhouettes, hand-loomed heritage textiles, and bespoke tailoring crafted for timeless elegance.',
    },
    heroCtaText: {
      type: String,
      default: 'Explore Collection',
    },
    heroImage: {
      type: String,
      default: '/images/hero-editorial.jpg',
    },
    brandIntroEyebrow: {
      type: String,
      default: 'THE HOUSE OF MAISON',
    },
    brandIntroTitle: {
      type: String,
      default: 'Where Parisian Restraint Meets Artisanal Heritage',
    },
    brandIntroText: {
      type: String,
      default:
        'Founded by creative director Elena Varma, MAISON crafts heirloom garments in small atelier runs—celebrating raw tussar silk, unbleached organic linen, and hand-finished couture drapery.',
    },
    designerName: {
      type: String,
      default: 'Elena Varma',
    },
    designerTitle: {
      type: String,
      default: 'Founder & Creative Director',
    },
    designerBio: {
      type: String,
      default:
        'Trained in Paris and Milan before establishing her flagship atelier in Mumbai, Elena Varma brings an architectural stillness to modern luxury dressing.',
    },
    designerQuote: {
      type: String,
      default: 'True elegance never announces itself—it lingers in the drape of natural fabric and the quiet confidence of the wearer.',
    },
    designerImage: {
      type: String,
      default: '/images/designer-portrait.jpg',
    },
    atelierPromoTitle: {
      type: String,
      default: 'Bespoke & Bridal Private Appointments',
    },
    atelierPromoText: {
      type: String,
      default:
        'Reserve an intimate one-on-one fitting with our master drapers for custom bridal couture, hand-embroidered ensembles, and made-to-measure tailoring.',
    },
    atelierPromoImage: {
      type: String,
      default: '/images/bespoke-tailoring.jpg',
    },
    contactEmail: {
      type: String,
      default: 'concierge@maison-atelier.com',
    },
    contactPhone: {
      type: String,
      default: '+91 22 4890 3100',
    },
    atelierAddress: {
      type: String,
      default: '14 Heritage Courtyard, Kala Ghoda, Fort, Mumbai 400001',
    },
    openingHours: {
      type: String,
      default: 'Tuesday – Sunday, 11:00 AM – 7:30 PM IST',
    },
    instagramHandle: {
      type: String,
      default: '@maison.atelier',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteContent', siteContentSchema);
