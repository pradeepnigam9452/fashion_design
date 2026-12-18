import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}`);
      if (user.role === 'admin' && redirectTo === '/account') {
        navigate('/admin');
      } else {
        navigate(redirectTo);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') {
      setEmail('admin@maison.com');
      setPassword('Password123!');
    } else {
      setEmail('client@maison.com');
      setPassword('Password123!');
    }
  };

  return (
    <div className="py-16 sm:py-24 bg-maison-bg min-h-[75vh] flex items-center">
      <div className="maison-container max-w-md w-full">
        <div className="bg-maison-secondary/50 border border-maison-beige p-8 sm:p-10 space-y-6">
          <div className="text-center space-y-2">
            <p className="maison-eyebrow">Member Salon</p>
            <h1 className="maison-heading-lg text-maison-dark">Sign In</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="maison-label">Email Address</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="maison-input bg-maison-bg"
              />
            </div>
            <div>
              <label className="maison-label">Password</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="maison-input bg-maison-bg"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-maison-primary w-full">
              {submitting ? 'Authenticating...' : 'Enter MAISON'}
            </button>
          </form>

          {/* Demo Access Shortcuts */}
          <div className="border-t border-maison-beige pt-5 space-y-2.5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-maison-taupe text-center">
              Quick Demo Credentials
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fillDemo('customer')}
                className="border border-maison-beige py-2 text-[11px] uppercase tracking-[0.15em] hover:border-maison-dark transition-colors bg-maison-bg"
              >
                Demo Client
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="border border-maison-beige py-2 text-[11px] uppercase tracking-[0.15em] hover:border-maison-dark transition-colors bg-maison-bg"
              >
                Demo Admin
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-maison-taupe">
            New to MAISON?{' '}
            <Link to="/register" className="text-maison-dark underline underline-offset-4">
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
