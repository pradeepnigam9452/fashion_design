import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      setSubmitting(true);
      await register(form);
      toast.success('Welcome to the House of MAISON');
      navigate('/account');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-16 sm:py-24 bg-maison-bg min-h-[75vh] flex items-center">
      <div className="maison-container max-w-md w-full">
        <div className="bg-maison-secondary/50 border border-maison-beige p-8 sm:p-10 space-y-6">
          <div className="text-center space-y-2">
            <p className="maison-eyebrow">Client Registry</p>
            <h1 className="maison-heading-lg text-maison-dark">Create Account</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="maison-label">Full Name *</label>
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
            <div>
              <label className="maison-label">Phone Number</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="maison-input bg-maison-bg"
              />
            </div>
            <div>
              <label className="maison-label">Password *</label>
              <input
                required
                type="password"
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="maison-input bg-maison-bg"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-maison-primary w-full mt-2">
              {submitting ? 'Creating Account...' : 'Join MAISON'}
            </button>
          </form>

          <p className="text-center text-xs text-maison-taupe">
            Already registered?{' '}
            <Link to="/login" className="text-maison-dark underline underline-offset-4">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
