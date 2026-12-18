import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import api from '../services/api';

const ContactPage = () => {
  const { content } = useSiteContent();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleInquiry = async (e) => {
    e.preventDefault();
    try {
      setSending(true);
      await api.post('/newsletter/subscribe', {
        email: form.email,
        name: form.name,
        source: 'contact_concierge',
      });
      toast.success('Thank you. Our Kala Ghoda concierge will reply within 24 hours.');
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-maison-bg py-14 sm:py-20">
      <div className="maison-container">
        <div className="max-w-2xl mb-14">
          <p className="maison-eyebrow mb-2">Atelier Concierge</p>
          <h1 className="maison-heading-xl text-maison-dark mb-4">Contact MAISON</h1>
          <p className="text-base text-maison-dark/75 leading-relaxed">
            For bespoke bridal inquiries, private wardrobe styling, press loans, or order support,
            our salon specialists are at your disposal.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-maison-secondary border border-maison-beige p-8 space-y-6">
              <div className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-maison-accent shrink-0 mt-0.5" />
                <div>
                  <span className="maison-label mb-1">Flagship Courtyard</span>
                  <p className="text-sm text-maison-dark">{content.atelierAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Clock className="w-5 h-5 text-maison-accent shrink-0 mt-0.5" />
                <div>
                  <span className="maison-label mb-1">Salon Hours</span>
                  <p className="text-sm text-maison-dark">{content.openingHours}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-maison-accent shrink-0 mt-0.5" />
                <div>
                  <span className="maison-label mb-1">Concierge Email</span>
                  <p className="text-sm text-maison-dark">{content.contactEmail}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-maison-accent shrink-0 mt-0.5" />
                <div>
                  <span className="maison-label mb-1">Direct Atelier Line</span>
                  <p className="text-sm text-maison-dark">{content.contactPhone}</p>
                </div>
              </div>
            </div>

            <div className="border border-maison-beige p-8 space-y-3">
              <h2 className="font-serif text-2xl text-maison-dark">Seeking a Private Fitting?</h2>
              <p className="text-sm text-maison-dark/75">
                Schedule a dedicated consultation slot directly with our draping team.
              </p>
              <Link to="/appointments" className="btn-maison-outline mt-2">
                Book an Appointment
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleInquiry}
              className="bg-maison-secondary/40 border border-maison-beige p-8 sm:p-10 space-y-6"
            >
              <h2 className="font-serif text-3xl text-maison-dark">Send a Client Note</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="maison-label">Your Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="maison-input bg-maison-bg"
                  />
                </div>
                <div>
                  <label className="maison-label">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="maison-input bg-maison-bg"
                  />
                </div>
              </div>
              <div>
                <label className="maison-label">Inquiry / Message *</label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How may our atelier assist you?"
                  className="maison-input bg-maison-bg"
                />
              </div>
              <button type="submit" disabled={sending} className="btn-maison-primary">
                {sending ? 'Sending...' : 'Send Message to Concierge'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
