import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api, getApiErrorMessage } from '../../lib/api';
import { useStore } from '../../context/StoreContext';
import { useSEO } from '../../hooks/useSEO';
import { UPDATED_LOGO_URL } from '../../lib/format';

export function AdminLoginPage() {
  useSEO({ title: 'Admin Login | Splendor Interiors' });
  const { user, loginUser, showToast } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (user && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN')) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/admin-login', { email, password });
      await loginUser(res.data.user, res.data.token);
      showToast('Admin session started');
      navigate('/admin/dashboard');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid admin credentials.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#2C1E16] flex items-center justify-center p-4">
      <div className="bg-[#FAF7F2] rounded-3xl max-w-md w-full p-8 shadow-2xl border border-[#B5945B]/30 space-y-6">
        <div className="text-center space-y-2.5">
          <Link
            to="/"
            className="splendor-logo-frame w-20 h-20 rounded-2xl bg-white border border-[#E3D9C8] shadow-sm p-1 flex items-center justify-center mx-auto overflow-hidden hover:border-[#B5945B] transition-colors"
          >
            <img
              src={UPDATED_LOGO_URL}
              alt="Splendor Interiors — For Beautiful Living Ideas"
              className="w-full h-full object-contain"
            />
          </Link>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">
            Splendor Admin Portal
          </h1>
          <p className="text-xs text-[#6E6259]">
            Authorized store staff login for catalogue, enquiries, and showroom settings.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#FDF4F3] border border-[#E8C0BC] text-xs text-[#8E2B22]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#4A3528] mb-1">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@splendorinteriors.in"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CDBE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A3528] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CDBE] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#2C1E16] text-white text-sm font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors"
          >
            {loading ? 'Signing In...' : 'Sign In to Admin'}
          </button>
        </form>

        <div className="text-center">
          <Link to="/" className="text-xs text-[#94743D] hover:underline">
            ← Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
