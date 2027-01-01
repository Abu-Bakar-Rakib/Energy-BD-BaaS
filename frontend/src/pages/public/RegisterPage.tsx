import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { FieldError, SubmitButton } from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedPlanSlug = (searchParams.get('plan') || '').trim();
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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const nextErrors: Record<string, string> = {};
    if (!form.first_name.trim()) nextErrors.first_name = 'First name is required.';
    if (!form.username.trim()) nextErrors.username = 'Choose a username.';
    if (!form.email.trim()) nextErrors.email = 'Enter a valid email address.';
    if (!form.phone.trim()) nextErrors.phone = 'Enter your mobile number (e.g. 017XXXXXXXX).';
    if (form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters.';
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    try {
      await register(form);
      showToast('Account created. Pending admin verification for your membership card.');
      navigate(selectedPlanSlug ? '/customer/plans' : '/customer');
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      setError(extractErrorMessage(err, 'Could not create your account. Check the highlighted fields.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-start justify-center px-4 sm:px-6 py-8">
      <div className="w-full max-w-2xl bg-white rounded-xl p-6 sm:p-8 border border-[#171717]/10 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">
            Create your account / নতুন একাউন্ট খুলুন
          </h1>
          <p className="text-sm text-[#404040]">
            Register to get verified by an Energy BD station admin and receive your membership card.
          </p>
        </div>

        {selectedPlanSlug && (
          <div className="p-3 rounded-lg bg-[#E6F4EF] border border-[#0F3D2E]/25 text-[#0F3D2E] text-xs font-medium">
            Selected plan: <span className="font-mono font-semibold">{selectedPlanSlug}</span> — after registration and admin verification, you can activate this plan directly in your portal.
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">First name *</label>
            <input
              required
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
            <FieldError message={fieldErrors.first_name} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Last name</label>
            <input
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
            <FieldError message={fieldErrors.last_name} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Username *</label>
            <input
              required
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
            <FieldError message={fieldErrors.username} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Email *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
            <FieldError message={fieldErrors.email} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Phone number *</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="01400334960"
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
            <FieldError message={fieldErrors.phone} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">City</label>
            <select
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm bg-white"
            >
              <option value="Dhaka">Dhaka</option>
              <option value="Chattogram">Chattogram</option>
              <option value="Sylhet">Sylhet</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Vehicle type</label>
            <select
              value={form.vehicle_type}
              onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm bg-white"
            >
              <option>Electric Three-Wheeler (Easybike)</option>
              <option>E-Rickshaw</option>
              <option>Delivery Scooter</option>
              <option>Commercial Cargo EV</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">NID number</label>
            <input
              value={form.nid_number}
              onChange={(e) => setForm({ ...form, nid_number: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
            <FieldError message={fieldErrors.nid_number} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#525252] mb-1">Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#525252] mb-1">Password *</label>
            <input
              required
              type="password"
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
            <FieldError message={fieldErrors.password} />
          </div>
          <div className="sm:col-span-2 pt-2">
            <SubmitButton
              loading={loading}
              label="Create customer account"
              loadingLabel="Creating account..."
            />
          </div>
        </form>
        <p className="text-center text-xs text-[#404040]">
          Already registered?{' '}
          <Link to="/login" className="font-medium text-[#0F3D2E] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
