import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LogOut, Package, Heart, CalendarClock, Plus, Trash2, LayoutDashboard } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const AccountPage = () => {
  const { user, isAdmin, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addr, setAddr] = useState({
    label: 'Residence',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: true,
  });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.put('/auth/profile', profile);
      await refreshUser();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/addresses', addr);
      await refreshUser();
      toast.success('Address saved');
      setShowAddrForm(false);
      setAddr({ ...addr, street: '', city: '', state: '', postalCode: '' });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/auth/addresses/${id}`);
      await refreshUser();
      toast.success('Address removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Signed out');
  };

  return (
    <div className="py-14 sm:py-20 bg-maison-bg">
      <div className="maison-container">
        <div className="border-b border-maison-beige pb-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="maison-eyebrow mb-2">Private Client Portal</p>
            <h1 className="maison-heading-lg text-maison-dark">Welcome, {user?.name}</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            {isAdmin && (
              <Link to="/admin" className="btn-maison-primary">
                <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
              </Link>
            )}
            <button type="button" onClick={handleLogout} className="btn-maison-outline">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
          <Link
            to="/orders"
            className="border border-maison-beige bg-maison-secondary/50 p-6 hover:border-maison-dark transition-colors flex items-center gap-4"
          >
            <Package className="w-6 h-6 text-maison-accent stroke-[1.4]" />
            <div>
              <h2 className="font-serif text-xl text-maison-dark">My Orders</h2>
              <p className="text-xs text-maison-taupe">Track deliveries &amp; receipts</p>
            </div>
          </Link>
          <Link
            to="/wishlist"
            className="border border-maison-beige bg-maison-secondary/50 p-6 hover:border-maison-dark transition-colors flex items-center gap-4"
          >
            <Heart className="w-6 h-6 text-maison-accent stroke-[1.4]" />
            <div>
              <h2 className="font-serif text-xl text-maison-dark">Saved Wishlist</h2>
              <p className="text-xs text-maison-taupe">Curated wardrobe pieces</p>
            </div>
          </Link>
          <Link
            to="/appointments"
            className="border border-maison-beige bg-maison-secondary/50 p-6 hover:border-maison-dark transition-colors flex items-center gap-4"
          >
            <CalendarClock className="w-6 h-6 text-maison-accent stroke-[1.4]" />
            <div>
              <h2 className="font-serif text-xl text-maison-dark">Atelier Appointments</h2>
              <p className="text-xs text-maison-taupe">Private fittings &amp; bridal</p>
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Profile Settings */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSaveProfile}
              className="border border-maison-beige bg-maison-secondary/40 p-7 space-y-5"
            >
              <h2 className="font-serif text-2xl text-maison-dark">Personal Details</h2>
              <div>
                <label className="maison-label">Full Name</label>
                <input
                  required
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="maison-input bg-maison-bg"
                />
              </div>
              <div>
                <label className="maison-label">Email Address</label>
                <input
                  disabled
                  value={user?.email || ''}
                  className="maison-input bg-maison-secondary/60 text-maison-taupe"
                />
              </div>
              <div>
                <label className="maison-label">Phone Number</label>
                <input
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="maison-input bg-maison-bg"
                />
              </div>
              <button type="submit" disabled={saving} className="btn-maison-primary">
                {saving ? 'Saving...' : 'Update Profile'}
              </button>
            </form>
          </div>

          {/* Saved Addresses */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-maison-dark">Saved Delivery Addresses</h2>
              <button
                type="button"
                onClick={() => setShowAddrForm((p) => !p)}
                className="btn-maison-outline py-2 px-4"
              >
                <Plus className="w-4 h-4" /> Add Address
              </button>
            </div>

            {showAddrForm && (
              <form
                onSubmit={handleAddAddress}
                className="border border-maison-beige bg-maison-secondary/50 p-6 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    required
                    placeholder="Label (Home / Office)"
                    value={addr.label}
                    onChange={(e) => setAddr({ ...addr, label: e.target.value })}
                    className="maison-input bg-maison-bg"
                  />
                  <input
                    required
                    placeholder="Recipient Name"
                    value={addr.fullName}
                    onChange={(e) => setAddr({ ...addr, fullName: e.target.value })}
                    className="maison-input bg-maison-bg"
                  />
                  <input
                    required
                    placeholder="Phone"
                    value={addr.phone}
                    onChange={(e) => setAddr({ ...addr, phone: e.target.value })}
                    className="maison-input bg-maison-bg"
                  />
                </div>
                <input
                  required
                  placeholder="Street Address"
                  value={addr.street}
                  onChange={(e) => setAddr({ ...addr, street: e.target.value })}
                  className="maison-input bg-maison-bg"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    required
                    placeholder="City"
                    value={addr.city}
                    onChange={(e) => setAddr({ ...addr, city: e.target.value })}
                    className="maison-input bg-maison-bg"
                  />
                  <input
                    required
                    placeholder="State"
                    value={addr.state}
                    onChange={(e) => setAddr({ ...addr, state: e.target.value })}
                    className="maison-input bg-maison-bg"
                  />
                  <input
                    required
                    placeholder="Postal Code"
                    value={addr.postalCode}
                    onChange={(e) => setAddr({ ...addr, postalCode: e.target.value })}
                    className="maison-input bg-maison-bg"
                  />
                </div>
                <button type="submit" className="btn-maison-primary py-2.5">
                  Save Address
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {user?.addresses?.length ? (
                user.addresses.map((a) => (
                  <div
                    key={a._id}
                    className="border border-maison-beige p-5 flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] uppercase tracking-[0.18em] text-maison-accent font-medium">
                          {a.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(a._id)}
                          aria-label="Remove address"
                          className="text-maison-taupe hover:text-maison-dark"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="font-medium text-sm text-maison-dark">{a.fullName}</p>
                      <p className="text-xs text-maison-dark/75 mt-1">
                        {a.street}, {a.city}, {a.state} {a.postalCode}
                      </p>
                      <p className="text-xs text-maison-taupe mt-1">{a.phone}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-maison-taupe col-span-2">No saved addresses yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
