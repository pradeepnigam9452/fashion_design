import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useSiteContent } from '../../context/ContentContext';

const AdminContentPage = () => {
  const { content, refreshContent } = useSiteContent();
  const [form, setForm] = useState(content);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(content);
  }, [content]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.put('/content', form);
      await refreshContent();
      toast.success('Website content published');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="border-b border-maison-beige pb-6">
        <p className="maison-eyebrow mb-1">Editorial CMS</p>
        <h1 className="maison-heading-lg text-maison-dark">Website Content Management</h1>
      </div>

      <form onSubmit={handleSave} className="bg-maison-white border border-maison-beige p-6 sm:p-8 space-y-6">
        <div>
          <label className="maison-label">Top Announcement Bar Text</label>
          <input
            value={form.announcementText || ''}
            onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
            className="maison-input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="maison-label">Hero Eyebrow</label>
            <input
              value={form.heroEyebrow || ''}
              onChange={(e) => setForm({ ...form, heroEyebrow: e.target.value })}
              className="maison-input"
            />
          </div>
          <div>
            <label className="maison-label">Hero CTA Button</label>
            <input
              value={form.heroCtaText || ''}
              onChange={(e) => setForm({ ...form, heroCtaText: e.target.value })}
              className="maison-input"
            />
          </div>
        </div>

        <div>
          <label className="maison-label">Hero Editorial Headline</label>
          <input
            value={form.heroTitle || ''}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className="maison-input"
          />
        </div>

        <div>
          <label className="maison-label">Hero Subtitle</label>
          <textarea
            rows={2}
            value={form.heroSubtitle || ''}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="maison-input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-maison-beige">
          <div>
            <label className="maison-label">Designer Name</label>
            <input
              value={form.designerName || ''}
              onChange={(e) => setForm({ ...form, designerName: e.target.value })}
              className="maison-input"
            />
          </div>
          <div>
            <label className="maison-label">Designer Title</label>
            <input
              value={form.designerTitle || ''}
              onChange={(e) => setForm({ ...form, designerTitle: e.target.value })}
              className="maison-input"
            />
          </div>
        </div>

        <div>
          <label className="maison-label">Designer Quote</label>
          <textarea
            rows={2}
            value={form.designerQuote || ''}
            onChange={(e) => setForm({ ...form, designerQuote: e.target.value })}
            className="maison-input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-maison-beige">
          <div>
            <label className="maison-label">Concierge Email</label>
            <input
              value={form.contactEmail || ''}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="maison-input"
            />
          </div>
          <div>
            <label className="maison-label">Atelier Phone</label>
            <input
              value={form.contactPhone || ''}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="maison-input"
            />
          </div>
        </div>

        <div>
          <label className="maison-label">Atelier Address</label>
          <input
            value={form.atelierAddress || ''}
            onChange={(e) => setForm({ ...form, atelierAddress: e.target.value })}
            className="maison-input"
          />
        </div>

        <button type="submit" disabled={saving} className="btn-maison-primary">
          {saving ? 'Publishing...' : 'Publish Content Changes'}
        </button>
      </form>
    </div>
  );
};

export default AdminContentPage;
