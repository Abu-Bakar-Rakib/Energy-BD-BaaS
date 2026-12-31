import React, { useState } from 'react';
import { api, extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { FieldError, SubmitButton } from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

export const CustomerProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
    address: '',
    city: 'Dhaka',
    vehicle_type: 'Electric Three-Wheeler (Easybike)',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.first_name.trim()) {
      setFieldErrors({ first_name: 'First name is required.' });
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      await api.patch('/auth/me/', form);
      await refreshUser();
      showToast('Profile settings saved');
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      setError(extractErrorMessage(err, 'Could not update your profile.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Account Settings</h1>
      {error && (
        <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
          {error}
        </div>
      )}
      <form onSubmit={handleSave} noValidate className="bg-white rounded-xl p-6 border border-[#171717]/10 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">First Name *</label>
            <input
              required
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm"
            />
            <FieldError message={fieldErrors.first_name} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Last Name</label>
            <input
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm"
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
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525252] mb-1">Address</label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm"
            placeholder="Street / Area"
          />
        </div>
        <div className="pt-2 sm:w-48">
          <SubmitButton loading={loading} label="Save Changes" loadingLabel="Saving..." />
        </div>
      </form>
    </div>
  );
};
