import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const ContentContext = createContext(null);

const DEFAULT_CONTENT = {
  announcementText:
    'AUTUMN / WINTER ATELIER COLLECTION NOW LIVE — COMPLIMENTARY SHIPPING ON ORDERS OVER ₹25,000',
  heroEyebrow: 'ATELIER COUTURE — COLLECTION IV',
  heroTitle: 'Quiet Luxury, Sculpted in Silk & Linen',
  heroSubtitle:
    'Architectural silhouettes, hand-loomed heritage textiles, and bespoke tailoring crafted for timeless elegance.',
  heroCtaText: 'Explore Collection',
  heroImage: '/images/hero-editorial.jpg',
  brandIntroEyebrow: 'THE HOUSE OF MAISON',
  brandIntroTitle: 'Where Parisian Restraint Meets Artisanal Heritage',
  brandIntroText:
    'Founded by creative director Elena Varma, MAISON crafts heirloom garments in small atelier runs—celebrating raw tussar silk, unbleached organic linen, and hand-finished couture drapery.',
  designerName: 'Elena Varma',
  designerTitle: 'Founder & Creative Director',
  designerBio:
    'Trained in Paris and Milan before establishing her flagship atelier in Mumbai, Elena Varma brings an architectural stillness to modern luxury dressing.',
  designerQuote:
    'True elegance never announces itself—it lingers in the drape of natural fabric and the quiet confidence of the wearer.',
  designerImage: '/images/designer-portrait.jpg',
  atelierPromoTitle: 'Bespoke & Bridal Private Appointments',
  atelierPromoText:
    'Reserve an intimate one-on-one fitting with our master drapers for custom bridal couture, hand-embroidered ensembles, and made-to-measure tailoring.',
  atelierPromoImage: '/images/bespoke-tailoring.jpg',
  contactEmail: 'concierge@maison-atelier.com',
  contactPhone: '+91 22 4890 3100',
  atelierAddress: '14 Heritage Courtyard, Kala Ghoda, Fort, Mumbai 400001',
  openingHours: 'Tuesday – Sunday, 11:00 AM – 7:30 PM IST',
  instagramHandle: '@maison.atelier',
};

export const ContentProvider = ({ children }) => {
  const [content, setContent] = useState(DEFAULT_CONTENT);

  const fetchContent = useCallback(async () => {
    try {
      const { data } = await api.get('/content');
      if (data.content) {
        setContent((prev) => ({ ...prev, ...data.content }));
      }
    } catch {
      // Keep default fallback when API unavailable
    }
  }, []);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  return (
    <ContentContext.Provider value={{ content, refreshContent: fetchContent, setContent }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useSiteContent = () => useContext(ContentContext);
