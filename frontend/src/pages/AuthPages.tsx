import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Plus, Trash2, User as UserIcon } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useSEO } from '../hooks/useSEO';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import type { Address } from '../types';

export function LoginPage() {
  useSEO({ title: 'Sign In | Splendor Interiors' });
  const { loginUser, showToast } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      await loginUser(res.data.user, res.data.token);
      showToast(`Welcome back, ${res.data.user.name}`);
      navigate(res.data.user.role === 'CUSTOMER' ? '/account' : '/admin');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid login credentials.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-3xl border border-[#E3D9C8] p-8 space-y-6 shadow-xs">
        <div className="text-center space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
            Welcome Back
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">Customer Sign In</h1>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#FDF4F3] border border-[#E8C0BC] text-xs text-[#8E2B22]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#4A3528] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A3528] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#2C1E16] text-white text-sm font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <GoogleSignInButton />

        <p className="text-center text-xs text-[#6E6259]">
          New to Splendor Interiors?{' '}
          <Link to="/register" className="text-[#94743D] font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  useSEO({ title: 'Create Account | Splendor Interiors' });
  const { loginUser, showToast } = useStore();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name, email, phone, password });
      await loginUser(res.data.user, res.data.token);
      showToast('Account created successfully!');
      navigate('/account');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registration failed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-3xl border border-[#E3D9C8] p-8 space-y-6 shadow-xs">
        <div className="text-center space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
            Join Splendor Interiors
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">Create Account</h1>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#FDF4F3] border border-[#E8C0BC] text-xs text-[#8E2B22]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#4A3528] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A3528] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A3528] mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A3528] mb-1">
              Password (min 8 characters)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#2C1E16] text-white text-sm font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <GoogleSignInButton />

        <p className="text-center text-xs text-[#6E6259]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#94743D] font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export function AccountPage() {
  useSEO({ title: 'My Account | Splendor Interiors' });
  const { user, authLoading, logoutUser, showToast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    fullName: '',
    phone: '',
    line1: '',
    city: 'Rajamahendravaram',
    state: 'Andhra Pradesh',
    pinCode: '533105',
    isDefault: true,
  });

  useEffect(() => {
    const loadMe = async () => {
      if (!user) return;
      setName(user.name);
      setPhone(user.phone || '');
      try {
        const res = await api.get('/auth/me');
        setAddresses(res.data.user.addresses || []);
      } catch {
        // ignore
      }
    };
    void loadMe();
  }, [user]);

  if (authLoading) return <div className="max-w-4xl mx-auto p-12 text-sm">Loading account...</div>;

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold">Sign in to view your account</h1>
        <Link
          to="/login"
          className="inline-block px-7 py-3 rounded-full bg-[#2C1E16] text-white text-sm font-semibold"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', { name, phone });
      showToast('Profile updated');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/addresses', addrForm);
      setAddresses((prev) => [res.data.address, ...prev]);
      setShowAddressForm(false);
      showToast('Address saved');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await api.delete(`/auth/addresses/${id}`);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast('Address deleted', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#2C1E16] text-[#B5945B] flex items-center justify-center">
            <UserIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">{user.name}</h1>
            <p className="text-xs text-[#6E6259]">{user.email}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link
            to="/products"
            className="px-5 py-2.5 rounded-full bg-[#2C1E16] text-white text-xs font-semibold"
          >
            Browse Products
          </Link>
          <button
            type="button"
            onClick={() => void logoutUser()}
            className="px-5 py-2.5 rounded-full border border-[#D8CDBE] text-xs font-semibold"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl border border-[#E3D9C8] p-6 space-y-4 h-fit"
        >
          <h2 className="font-display text-2xl font-semibold">Profile Details</h2>
          <div>
            <label className="block text-xs font-semibold text-[#6E6259] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#6E6259] mb-1">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-[#2C1E16] text-white text-xs font-semibold"
          >
            Save Profile
          </button>
        </form>

        <div className="bg-white rounded-3xl border border-[#E3D9C8] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold">Saved Addresses</h2>
            <button
              type="button"
              onClick={() => setShowAddressForm((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#94743D]"
            >
              <Plus className="w-4 h-4" /> Add Address
            </button>
          </div>

          {showAddressForm && (
            <form
              onSubmit={handleAddAddress}
              className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E3D9C8] space-y-3"
            >
              <input
                type="text"
                required
                placeholder="Recipient Name"
                value={addrForm.fullName}
                onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#D8CDBE] text-xs"
              />
              <input
                type="tel"
                required
                placeholder="Phone"
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#D8CDBE] text-xs"
              />
              <input
                type="text"
                required
                placeholder="Street Address"
                value={addrForm.line1}
                onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#D8CDBE] text-xs"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-white border border-[#D8CDBE] text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-white border border-[#D8CDBE] text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="PIN"
                  value={addrForm.pinCode}
                  onChange={(e) => setAddrForm({ ...addrForm, pinCode: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-white border border-[#D8CDBE] text-xs"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#2C1E16] text-white text-xs font-semibold"
              >
                Save Address
              </button>
            </form>
          )}

          {addresses.length === 0 ? (
            <p className="text-xs text-[#6E6259]">No saved addresses yet.</p>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E3D9C8] flex justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="font-semibold text-[#1F1A17] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#B5945B]" /> {addr.fullName}
                    </p>
                    <p className="text-[#4A3528]">{addr.line1}</p>
                    <p className="text-[#6E6259]">
                      {addr.city}, {addr.state} - {addr.pinCode}
                    </p>
                    <p className="text-[#6E6259]">Phone: {addr.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteAddress(addr.id)}
                    className="text-[#8E8278] hover:text-red-700 h-fit"
                    aria-label="Delete address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
