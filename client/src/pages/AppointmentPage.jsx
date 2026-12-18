import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Calendar, Clock, Upload, CheckCircle2, X, Scissors } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getStatusBadgeStyle, resolveImageUrl } from '../utils/formatters';

const SERVICE_TYPES = [
  'Bridal Couture Consultation',
  'Bespoke Tailoring',
  'Custom Ethnic Ensemble',
  'Evening Gown Fitting',
  'Wardrobe Styling Session',
  'Virtual Atelier Consultation',
];

const BUDGET_RANGES = [
  '₹35,000 – ₹75,000',
  '₹75,000 – ₹1,50,000',
  '₹1,50,000 – ₹3,50,000',
  'Above ₹3,50,000 (Couture Bridal)',
];

const AppointmentPage = () => {
  const { user, isAuthenticated } = useAuth();
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    customerName: user?.name || '',
    customerEmail: user?.email || '',
    customerPhone: user?.phone || '',
    date: today,
    timeSlot: '',
    serviceType: SERVICE_TYPES[0],
    budgetRange: BUDGET_RANGES[1],
    requirements: '',
  });

  const [slots, setSlots] = useState([]);
  const [inspirationImages, setInspirationImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [myAppointments, setMyAppointments] = useState([]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name || '',
        customerEmail: prev.customerEmail || user.email || '',
        customerPhone: prev.customerPhone || user.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!form.date) return;
    api
      .get(`/appointments/slots?date=${form.date}`)
      .then((res) => {
        const list = res.data.slots || [];
        setSlots(list);
        const firstFree = list.find((s) => s.available);
        setForm((prev) => ({
          ...prev,
          timeSlot: firstFree ? firstFree.time : '',
        }));
      })
      .catch(() => {});
  }, [form.date]);

  useEffect(() => {
    if (!isAuthenticated) return;
    api
      .get('/appointments/my-appointments')
      .then((res) => setMyAppointments(res.data.appointments || []))
      .catch(() => {});
  }, [isAuthenticated, confirmation]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));

    try {
      setUploading(true);
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setInspirationImages((prev) => [...prev, ...(data.urls || [])]);
      toast.success('Inspiration references uploaded');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.timeSlot) {
      toast.error('Please choose an available time slot');
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await api.post('/appointments', {
        ...form,
        inspirationImages,
      });
      setConfirmation(data.appointment);
      toast.success('Appointment request submitted to MAISON Atelier');
      setForm((prev) => ({ ...prev, requirements: '' }));
      setInspirationImages([]);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-maison-bg py-14 sm:py-20">
      <div className="maison-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Editorial Intro Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-maison-accent">
              <Scissors className="w-4 h-4" />
              <span>Private Couture Salon</span>
            </div>
            <h1 className="maison-heading-xl text-maison-dark">
              Book a Custom Designer Appointment
            </h1>
            <p className="text-sm sm:text-base text-maison-dark/80 leading-relaxed">
              Meet with Elena Varma and our master pattern drapers to commission a bespoke bridal
              gown, custom ethnic ensemble, or tailored suiting crafted exclusively to your
              proportions.
            </p>

            <div className="aspect-[4/3] overflow-hidden bg-maison-secondary">
              <img
                src="/images/bespoke-tailoring.jpg"
                alt="MAISON Atelier Consultation"
                className="w-full h-full object-cover"
              />
            </div>

            {myAppointments.length > 0 && (
              <div className="pt-4 space-y-4">
                <h2 className="font-serif text-2xl text-maison-dark">Your Scheduled Requests</h2>
                <div className="space-y-3">
                  {myAppointments.map((apt) => (
                    <div
                      key={apt._id}
                      className="border border-maison-beige bg-maison-secondary/50 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium tracking-wider">
                          {apt.appointmentNumber}
                        </span>
                        <span
                          className={`text-[10px] uppercase tracking-[0.16em] px-2.5 py-0.5 border ${getStatusBadgeStyle(
                            apt.status
                          )}`}
                        >
                          {apt.status}
                        </span>
                      </div>
                      <p className="font-serif text-lg text-maison-dark">{apt.serviceType}</p>
                      <p className="text-xs text-maison-taupe">
                        {apt.date} at {apt.timeSlot}
                      </p>
                      {apt.adminNotes && (
                        <p className="text-xs text-maison-accent pt-1">
                          Atelier Note: {apt.adminNotes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Booking Form Column */}
          <div className="lg:col-span-7">
            {confirmation ? (
              <div className="bg-maison-secondary border border-maison-beige p-10 sm:p-12 space-y-6">
                <CheckCircle2 className="w-11 h-11 text-maison-accent stroke-[1.3]" />
                <p className="maison-eyebrow">Appointment Request Received</p>
                <h2 className="maison-heading-md text-maison-dark">
                  We Look Forward to Welcoming You
                </h2>
                <p className="text-sm text-maison-dark/80 leading-relaxed">
                  Reference <strong>{confirmation.appointmentNumber}</strong> for{' '}
                  <strong>{confirmation.serviceType}</strong> on{' '}
                  <strong>{confirmation.date}</strong> at <strong>{confirmation.timeSlot}</strong>{' '}
                  has been logged with our salon concierge.
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="btn-maison-outline"
                >
                  Book Another Consultation
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-maison-secondary/50 border border-maison-beige p-7 sm:p-10 space-y-6"
              >
                <h2 className="font-serif text-3xl text-maison-dark border-b border-maison-beige pb-4">
                  Consultation Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="maison-label">Service Type *</label>
                    <select
                      value={form.serviceType}
                      onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                      className="maison-input bg-maison-bg"
                    >
                      {SERVICE_TYPES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="maison-label">Estimated Couture Budget</label>
                    <select
                      value={form.budgetRange}
                      onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                      className="maison-input bg-maison-bg"
                    >
                      {BUDGET_RANGES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Date & Time Slot */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="maison-label flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" /> Preferred Date *
                    </label>
                    <input
                      type="date"
                      required
                      min={today}
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      className="maison-input bg-maison-bg"
                    />
                  </div>

                  <div>
                    <label className="maison-label flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Available Time Slots *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {slots.map((slot) => (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setForm({ ...form, timeSlot: slot.time })}
                          className={`py-2 px-2 text-[11px] border transition-colors ${
                            form.timeSlot === slot.time
                              ? 'bg-maison-dark text-maison-bg border-maison-dark'
                              : slot.available
                              ? 'bg-maison-bg border-maison-beige text-maison-dark hover:border-maison-dark'
                              : 'bg-maison-secondary/40 border-maison-beige/50 text-maison-taupe/50 line-through cursor-not-allowed'
                          }`}
                        >
                          {slot.time}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Requirements */}
                <div>
                  <label className="maison-label">Custom Design Requirements *</label>
                  <textarea
                    required
                    rows={4}
                    value={form.requirements}
                    onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                    placeholder="Describe your occasion, preferred silhouettes, textiles, embroidery notes, and timeline..."
                    className="maison-input bg-maison-bg"
                  />
                </div>

                {/* Inspiration Upload */}
                <div>
                  <label className="maison-label">Upload Inspiration Images (Optional)</label>
                  <label className="flex items-center justify-center gap-2 border border-dashed border-maison-taupe bg-maison-bg/60 py-5 px-4 cursor-pointer hover:border-maison-dark transition-colors">
                    <Upload className="w-4 h-4 text-maison-accent" />
                    <span className="text-xs uppercase tracking-[0.16em] text-maison-dark">
                      {uploading ? 'Uploading References...' : 'Select Moodboard Photos (JPG / PNG)'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>

                  {inspirationImages.length > 0 && (
                    <div className="flex flex-wrap gap-3 mt-3">
                      {inspirationImages.map((url) => (
                        <div key={url} className="relative w-20 h-24 border border-maison-beige">
                          <img
                            src={resolveImageUrl(url)}
                            alt="Inspiration"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setInspirationImages((prev) => prev.filter((u) => u !== url))
                            }
                            className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-maison-dark text-maison-white flex items-center justify-center"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Contact Info */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-maison-beige">
                  <div>
                    <label className="maison-label">Full Name *</label>
                    <input
                      required
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      className="maison-input bg-maison-bg"
                    />
                  </div>
                  <div>
                    <label className="maison-label">Email *</label>
                    <input
                      required
                      type="email"
                      value={form.customerEmail}
                      onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                      className="maison-input bg-maison-bg"
                    />
                  </div>
                  <div>
                    <label className="maison-label">Phone *</label>
                    <input
                      required
                      value={form.customerPhone}
                      onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                      className="maison-input bg-maison-bg"
                    />
                  </div>
                </div>

                <button type="submit" disabled={submitting} className="btn-maison-primary w-full">
                  {submitting ? 'Submitting Request...' : 'Submit Appointment Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentPage;
