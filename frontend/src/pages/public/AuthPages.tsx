import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BatteryCharging, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage } from '../../lib/api';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(username, password);
      if (['SUPER_ADMIN', 'OPERATIONS_ADMIN', 'STATION_OPERATOR'].includes(loggedUser.role)) {
        navigate('/admin');
      } else {
        navigate('/customer');
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid username or password'));
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(u, p);
      navigate(['SUPER_ADMIN', 'OPERATIONS_ADMIN', 'STATION_OPERATOR'].includes(loggedUser.role) ? '/admin' : '/customer');
    } catch (err) {
      setError(extractErrorMessage(err, 'Demo login failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 border border-[#171717]/10 shadow-[0_8px_24px_rgba(0,0,0,0.05)] space-y-6">
        <div className="space-y-2">
          <div className="w-9 h-9 rounded-lg bg-[#0F3D2E] text-[#A3E635] flex items-center justify-center">
            <BatteryCharging className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl font-medium tracking-tight text-[#171717]">Sign in to Energy BD</h1>
          <p className="text-sm text-[#525252]">Access your customer or operations portal</p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Username</label>
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
              placeholder="Username"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
              placeholder="Password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-lg bg-[#0F3D2E] text-white font-medium text-sm hover:bg-[#165B44] disabled:opacity-50 flex items-center justify-center gap-2 transition-colors duration-150"
          >
            {loading ? 'Signing in' : 'Sign in'} <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </form>

        <div className="pt-4 border-t border-[#171717]/8 space-y-2.5">
          <p className="text-xs text-[#737373]">
            Demo accounts (password: <span className="font-mono">Password123!</span>)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Super admin', u: 'superadmin' },
              { label: 'Ops admin', u: 'opsadmin' },
              { label: 'Station operator', u: 'operator1' },
              { label: 'Customer', u: 'customer1' },
            ].map((d) => (
              <button
                key={d.u}
                type="button"
                onClick={() => quickLogin(d.u, 'Password123!')}
                className="px-3 h-8 rounded-lg border border-[#171717]/10 text-xs font-medium text-[#171717] hover:bg-[#F4F4F5] transition-colors duration-150"
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-[#737373]">
          New to Energy BD?{' '}
          <Link to="/register" className="font-medium text-[#0F3D2E] hover:underline">
            Register as a customer
          </Link>
        </p>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    phone: '',
    city: 'Dhaka',
    vehicle_type: 'Electric Three-Wheeler (Easybike)',
    nid_number: '',
    address: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/customer');
    } catch (err) {
      setError(extractErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-2xl bg-white rounded-2xl p-8 border border-[#171717]/10 shadow-[0_8px_24px_rgba(0,0,0,0.05)] space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-medium tracking-tight text-[#171717]">Create your Energy BD account</h1>
          <p className="text-sm text-[#525252]">Register to subscribe and collect your membership card</p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">First name *</label>
            <input required value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Last name</label>
            <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Username *</label>
            <input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Email *</label>
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Phone number *</label>
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+880 1711-000100" className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">City</label>
            <select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm bg-white">
              <option value="Dhaka">Dhaka</option>
              <option value="Chattogram">Chattogram</option>
              <option value="Sylhet">Sylhet</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Vehicle type</label>
            <select value={form.vehicle_type} onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })} className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm bg-white">
              <option>Electric Three-Wheeler (Easybike)</option>
              <option>E-Rickshaw</option>
              <option>Delivery Scooter</option>
              <option>Commercial Cargo EV</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">NID number</label>
            <input value={form.nid_number} onChange={(e) => setForm({ ...form, nid_number: e.target.value })} className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#525252] mb-1">Address</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#525252] mb-1">Password *</label>
            <input required type="password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm" />
          </div>
          <div className="sm:col-span-2 pt-2">
            <button type="submit" disabled={loading} className="w-full h-10 rounded-lg bg-[#0F3D2E] text-white font-medium text-sm hover:bg-[#165B44] disabled:opacity-50 transition-colors duration-150">
              {loading ? 'Creating account' : 'Create customer account'}
            </button>
          </div>
        </form>
        <p className="text-center text-xs text-[#737373]">
          Already registered?{' '}
          <Link to="/login" className="font-medium text-[#0F3D2E] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export const AdminLoginPage: React.FC = () => {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitAdminLogin = async (u: string, p: string) => {
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(u, p);
      if (!['SUPER_ADMIN', 'OPERATIONS_ADMIN', 'STATION_OPERATOR'].includes(loggedUser.role)) {
        logout();
        setError('This portal is restricted to Super Admin, Operations Admin, and Station Operator accounts.');
        return;
      }
      navigate('/admin');
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid staff credentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] px-6 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 border border-[#171717]/10 shadow-[0_8px_24px_rgba(0,0,0,0.05)] space-y-6">
        <div className="space-y-2">
          <div className="w-9 h-9 rounded-lg bg-[#0F3D2E] text-[#A3E635] flex items-center justify-center">
            <BatteryCharging className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl font-medium tracking-tight text-[#171717]">Energy BD Admin Console</h1>
          <p className="text-sm text-[#525252]">Sign in with a staff or station operator account</p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitAdminLogin(username, password);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Staff username</label>
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
              placeholder="superadmin"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
              placeholder="Password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-lg bg-[#0F3D2E] text-white font-medium text-sm hover:bg-[#165B44] disabled:opacity-50 flex items-center justify-center gap-2 transition-colors duration-150"
          >
            {loading ? 'Signing in' : 'Sign in to Admin'} <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </form>

        <div className="pt-4 border-t border-[#171717]/8 space-y-2.5">
          <p className="text-xs text-[#737373]">
            Quick staff access (password: <span className="font-mono">Password123!</span>)
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Super admin', u: 'superadmin' },
              { label: 'Ops admin', u: 'opsadmin' },
              { label: 'Operator', u: 'operator1' },
            ].map((d) => (
              <button
                key={d.u}
                type="button"
                onClick={() => submitAdminLogin(d.u, 'Password123!')}
                className="px-2 h-8 rounded-lg border border-[#171717]/10 text-xs font-medium text-[#171717] hover:bg-[#F4F4F5] transition-colors duration-150"
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[#171717]/8 flex items-center justify-between text-xs text-[#737373]">
          <Link to="/" className="hover:text-[#171717]">Back to website</Link>
          <a
            href="http://127.0.0.1:8000/admin/"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[#0F3D2E] hover:underline"
          >
            Django Admin Portal
          </a>
        </div>
      </div>
    </div>
  );
};
