import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { api, extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { PaginatedResponse, Station, User } from '../../types';
import {
  EmptyState,
  FieldError,
  LoadingSpinner,
  Modal,
  StatusBadge,
  SubmitButton,
} from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

export const AdminStaffPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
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
    queryFn: async () => (await api.get<PaginatedResponse<User>>('/users/')).data.results,
  });

  const { data: stations } = useQuery({
    queryKey: ['stations-for-staff'],
    queryFn: async () => (await api.get<PaginatedResponse<Station>>('/stations/')).data.results,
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
      setFieldErrors({});
      setForm({
        username: '',
        email: '',
        password: '',
        first_name: '',
        last_name: '',
        phone: '',
        role: 'STATION_OPERATOR',
        assigned_station: '',
      });
      showToast('Staff account created');
      qc.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      setError(extractErrorMessage(err, 'Could not create staff user.'));
    },
  });

  if (isLoading) return <LoadingSpinner label="Loading staff directory..." />;
  const users = data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Staff &amp; roles</h1>
          <p className="text-sm text-[#525252]">Super Admin, Operations Admins, and Station Operators</p>
        </div>
        {currentUser?.role === 'SUPER_ADMIN' && (
          <button
            type="button"
            onClick={() => {
              setError('');
              setFieldErrors({});
              setModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
          >
            <Plus className="w-4 h-4 text-[#A3E635]" /> Add Staff User
          </button>
        )}
      </div>

      {users.length === 0 ? (
        <EmptyState
          title="No staff users listed"
          description="Station operators and operations admins will appear here."
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs font-medium text-[#737373] border-b border-[#171717]/8">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Username / Email</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Assigned Station</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-medium text-[#171717]">{u.full_name}</td>
                    <td className="px-4 py-3 text-xs text-[#525252]">
                      <span className="font-mono">{u.username}</span> · {u.email}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#0F3D2E]">{u.role.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 text-xs">{u.assigned_station_name || '—'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.is_active ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Staff User">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError('');
            createStaff.mutate();
          }}
          noValidate
          className="space-y-3"
        >
          {error && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
              {error}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <input
                required
                placeholder="First Name *"
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
              />
              <FieldError message={fieldErrors.first_name} />
            </div>
            <input
              placeholder="Last Name"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
            />
          </div>
          <div>
            <input
              required
              placeholder="Username *"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
            />
            <FieldError message={fieldErrors.username} />
          </div>
          <div>
            <input
              required
              type="email"
              placeholder="Email *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
            />
            <FieldError message={fieldErrors.email} />
          </div>
          <div>
            <input
              required
              type="password"
              minLength={6}
              placeholder="Password *"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
            />
            <FieldError message={fieldErrors.password} />
          </div>
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm bg-white"
          >
            <option value="STATION_OPERATOR">Station Operator</option>
            <option value="OPERATIONS_ADMIN">Operations Admin</option>
          </select>
          {form.role === 'STATION_OPERATOR' && (
            <select
              value={form.assigned_station}
              onChange={(e) => setForm({ ...form, assigned_station: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm bg-white"
            >
              <option value="">Select Assigned Station...</option>
              {(stations || []).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          )}
          <SubmitButton
            loading={createStaff.isPending}
            label="Create Staff Account"
            loadingLabel="Creating..."
          />
        </form>
      </Modal>
    </div>
  );
};
