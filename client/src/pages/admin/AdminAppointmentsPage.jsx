import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Check, X, CalendarClock } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getStatusBadgeStyle, resolveImageUrl } from '../../utils/formatters';

const SLOTS = ['11:00 AM', '12:30 PM', '02:30 PM', '04:00 PM', '05:30 PM', '06:30 PM'];

const AdminAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState(SLOTS[0]);
  const [adminNotes, setAdminNotes] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/appointments');
      setAppointments(data.appointments || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id, payload) => {
    try {
      const { data } = await api.put(`/appointments/${id}`, payload);
      setAppointments((prev) => prev.map((a) => (a._id === id ? data.appointment : a)));
      toast.success(`Appointment marked as ${payload.status}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    await updateStatus(rescheduleTarget._id, {
      status: 'rescheduled',
      rescheduledDate: newDate,
      rescheduledTimeSlot: newSlot,
      adminNotes,
    });
    setRescheduleTarget(null);
  };

  if (loading) return <LoadingSpinner text="Loading Appointments..." />;

  return (
    <div className="space-y-8">
      <div className="border-b border-maison-beige pb-6">
        <p className="maison-eyebrow mb-1">Private Couture Calendar</p>
        <h1 className="maison-heading-lg text-maison-dark">Appointments Management</h1>
      </div>

      <div className="space-y-5">
        {appointments.map((apt) => (
          <div
            key={apt._id}
            className="bg-maison-white border border-maison-beige p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-medium tracking-wider">{apt.appointmentNumber}</span>
                <span
                  className={`text-[10px] uppercase tracking-[0.16em] px-2.5 py-0.5 border ${getStatusBadgeStyle(
                    apt.status
                  )}`}
                >
                  {apt.status}
                </span>
                <span className="text-xs text-maison-taupe">
                  {apt.date} · {apt.timeSlot}
                </span>
              </div>
              <h3 className="font-serif text-2xl text-maison-dark">
                {apt.customerName} — {apt.serviceType}
              </h3>
              <p className="text-xs text-maison-taupe">
                {apt.customerEmail} · {apt.customerPhone} · Budget: {apt.budgetRange}
              </p>
              <p className="text-sm text-maison-dark/80 pt-1">{apt.requirements}</p>
              {apt.inspirationImages?.length > 0 && (
                <div className="flex gap-2 pt-2">
                  {apt.inspirationImages.map((img, i) => (
                    <img
                      key={i}
                      src={resolveImageUrl(img)}
                      alt="Inspiration"
                      className="w-12 h-14 object-cover border border-maison-beige"
                    />
                  ))}
                </div>
              )}
              {apt.adminNotes && (
                <p className="text-xs text-maison-accent">Atelier Note: {apt.adminNotes}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  updateStatus(apt._id, {
                    status: 'approved',
                    adminNotes: apt.adminNotes || 'Confirmed by Atelier Concierge.',
                  })
                }
                className="btn-maison-primary py-2 px-4"
              >
                <Check className="w-3.5 h-3.5" /> Approve
              </button>
              <button
                type="button"
                onClick={() => {
                  setRescheduleTarget(apt);
                  setNewDate(apt.date);
                  setNewSlot(apt.timeSlot);
                  setAdminNotes(apt.adminNotes || '');
                }}
                className="btn-maison-outline py-2 px-4"
              >
                <CalendarClock className="w-3.5 h-3.5" /> Reschedule
              </button>
              <button
                type="button"
                onClick={() =>
                  updateStatus(apt._id, {
                    status: 'rejected',
                    adminNotes: 'Slot unavailable; please select an alternative date.',
                  })
                }
                className="border border-maison-beige px-4 py-2 text-xs uppercase tracking-[0.18em] text-maison-accent hover:border-maison-dark"
              >
                <X className="w-3.5 h-3.5 inline mr-1" /> Reject
              </button>
            </div>
          </div>
        ))}
      </div>

      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 bg-maison-dark/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleRescheduleSubmit}
            className="bg-maison-bg border border-maison-beige w-full max-w-md p-7 space-y-4"
          >
            <h2 className="font-serif text-2xl">Reschedule {rescheduleTarget.appointmentNumber}</h2>
            <div>
              <label className="maison-label">New Date</label>
              <input
                required
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="maison-input bg-maison-white"
              />
            </div>
            <div>
              <label className="maison-label">New Time Slot</label>
              <select
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
                className="maison-input bg-maison-white"
              >
                {SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="maison-label">Client Note</label>
              <textarea
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="maison-input bg-maison-white"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="btn-maison-outline py-2"
              >
                Cancel
              </button>
              <button type="submit" className="btn-maison-primary py-2">
                Confirm Reschedule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminAppointmentsPage;
