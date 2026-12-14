import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { api, extractErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Station, User } from '../../types';
import { LoadingSpinner, Modal, StatusBadge } from '../../components/ui/Components';

export const AdminStaffPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    phone: '',
    role: 'STATION_OPERATOR',
    assigned_station: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => (await api.get('/users/')).data.results as User[],
  });

  const { data: stations } = useQuery({
    queryKey: ['stations-for-staff'],
    queryFn: async () => (await api.get('/stations/')).data.results as Station[],
  });

  const createStaff = useMutation({
    mutationFn: async () =>
      api.post('/users/', {
        ...form,
        assigned_station: form.assigned_station ? Number(form.assigned_station) : null,
      }),
    onSuccess: () => {
      setModalOpen(false);
      setError('');
      setForm({ username: '', email: '', password: '', first_name: '', last_name: '', phone: '', role: 'STATION_OPERATOR', assigned_station: '' });
      qc.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err) => setError(extractErrorMessage(err)),
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold font-display text-[#111827]">Staff &amp; Role Management</h1>
          <p className="text-sm text-slate-500">Super Admins, Operations Admins, and Station Operators</p>
        </div>
        {currentUser?.role === 'SUPER_ADMIN' && (
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3D2E] text-white text-sm font-bold"
          >
            <Plus className="w-4 h-4 text-[#A3E635]" /> Add Staff User
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Username / Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Assigned Station</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data || []).map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-semibold">{u.full_name}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{u.username} • {u.email}</td>
                  <td className="px-4 py-3 text-xs font-bold text-[#0F3D2E]">{u.role.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-3 text-xs">{u.assigned_station_name || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={u.is_active ? 'ACTIVE' : 'INACTIVE'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Staff User">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createStaff.mutate();
          }}
          className="space-y-3"
        >
          {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{error}</div>}
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="First Name *" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            <input placeholder="Last Name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <input required placeholder="Username *" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          <input required type="email" placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          <input required type="password" minLength={6} placeholder="Password *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
            <option value="STATION_OPERATOR">Station Operator</option>
            <option value="OPERATIONS_ADMIN">Operations Admin</option>
            <option value="SUPER_ADMIN">Super Admin</option>
          </select>
          {form.role === 'STATION_OPERATOR' && (
            <select value={form.assigned_station} onChange={(e) => setForm({ ...form, assigned_station: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
              <option value="">Select Assigned Station...</option>
              {(stations || []).map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          )}
          <button type="submit" disabled={createStaff.isPending} className="w-full py-3 rounded-xl bg-[#0F3D2E] text-white font-bold text-sm">
            Create Staff Account
          </button>
        </form>
      </Modal>
    </div>
  );
};
