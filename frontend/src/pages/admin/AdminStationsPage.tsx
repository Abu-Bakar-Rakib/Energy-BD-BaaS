import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { api, extractErrorMessage } from '../../lib/api';
import { Station } from '../../types';
import { ConfirmDialog, LoadingSpinner, Modal, Pagination, StatusBadge } from '../../components/ui/Components';

export const AdminStationsPage: React.FC = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Station | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Station | null>(null);
  const [detailStation, setDetailStation] = useState<Station | null>(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    code: '',
    address: '',
    city: 'Dhaka',
    area: '',
    phone: '',
    email: '',
    latitude: '23.777176',
    longitude: '90.399452',
    operating_hours: '06:00 AM - 11:00 PM',
    capacity: '20',
    status: 'ACTIVE',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-stations', search, page],
    queryFn: async () => (await api.get('/stations/', { params: { search, page } })).data,
  });

  const { data: stationInventory } = useQuery({
    queryKey: ['station-inventory', detailStation?.id],
    enabled: !!detailStation,
    queryFn: async () => (await api.get(`/stations/${detailStation?.id}/inventory/`)).data,
  });

  const saveMut = useMutation({
    mutationFn: async () => {
      const payload = { ...form, capacity: Number(form.capacity) };
      if (editing) {
        return (await api.patch(`/stations/${editing.id}/`, payload)).data;
      }
      return (await api.post('/stations/', payload)).data;
    },
    onSuccess: () => {
      setModalOpen(false);
      setEditing(null);
      setError('');
      qc.invalidateQueries({ queryKey: ['admin-stations'] });
    },
    onError: (err) => setError(extractErrorMessage(err)),
  });

  const deleteMut = useMutation({
    mutationFn: async (id: number) => api.delete(`/stations/${id}/`),
    onSuccess: () => {
      setDeleteTarget(null);
      qc.invalidateQueries({ queryKey: ['admin-stations'] });
    },
  });

  const openCreate = () => {
    setEditing(null);
    setError('');
    setForm({
      name: '',
      code: '',
      address: '',
      city: 'Dhaka',
      area: '',
      phone: '',
      email: '',
      latitude: '23.777176',
      longitude: '90.399452',
      operating_hours: '06:00 AM - 11:00 PM',
      capacity: '20',
      status: 'ACTIVE',
    });
    setModalOpen(true);
  };

  const openEdit = (st: Station) => {
    setEditing(st);
    setError('');
    setForm({
      name: st.name,
      code: st.code,
      address: st.address,
      city: st.city,
      area: st.area,
      phone: st.phone,
      email: st.email,
      latitude: st.latitude,
      longitude: st.longitude,
      operating_hours: st.operating_hours,
      capacity: String(st.capacity),
      status: st.status,
    });
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display text-[#111827]">Station Management</h1>
          <p className="text-sm text-slate-500">Manage swapping hubs, coordinates, and station battery inventory</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3D2E] text-white text-sm font-bold hover:bg-[#165B44]"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" /> Add Station
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search station name, code, city..."
          className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm"
        />
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Station Name</th>
                  <th className="px-4 py-3">City / Area</th>
                  <th className="px-4 py-3">Available / Cap</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.results || []).map((st: Station) => (
                  <tr key={st.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#0F3D2E]">{st.code}</td>
                    <td className="px-4 py-3 font-semibold">{st.name}</td>
                    <td className="px-4 py-3 text-slate-600">{st.city}{st.area ? ` • ${st.area}` : ''}</td>
                    <td className="px-4 py-3 font-semibold">{st.available_batteries_count} / {st.capacity}</td>
                    <td className="px-4 py-3"><StatusBadge status={st.status} /></td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button onClick={() => setDetailStation(st)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600" title="Inventory">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => openEdit(st)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600" title="Edit">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteTarget(st)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} count={data?.count || 0} onPageChange={setPage} />
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Station' : 'Add Swapping Station'} maxWidth="max-w-2xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMut.mutate();
          }}
          className="grid sm:grid-cols-2 gap-4"
        >
          {error && <div className="sm:col-span-2 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{error}</div>}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Station Name *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Station Code *</label>
            <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" placeholder="EBD-DHK-05" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Address *</label>
            <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
            <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Area</label>
            <input value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone *</label>
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
              <option value="ACTIVE">Active</option>
              <option value="MAINTENANCE">Under Maintenance</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Latitude</label>
            <input required value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Longitude</label>
            <input required value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Operating Hours</label>
            <input value={form.operating_hours} onChange={(e) => setForm({ ...form, operating_hours: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Capacity</label>
            <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div className="sm:col-span-2 pt-2">
            <button type="submit" disabled={saveMut.isPending} className="w-full py-3 rounded-xl bg-[#0F3D2E] text-white font-bold text-sm hover:bg-[#165B44]">
              {saveMut.isPending ? 'Saving...' : 'Save Station'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!detailStation} onClose={() => setDetailStation(null)} title={`Station Inventory: ${detailStation?.name}`} maxWidth="max-w-2xl">
        <div className="space-y-3">
          {(stationInventory?.batteries || []).length === 0 ? (
            <p className="text-sm text-slate-500">No batteries currently at this station.</p>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {(stationInventory?.batteries || []).map((b: any) => (
                <div key={b.id} className="p-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-bold text-[#111827]">{b.battery_code}</p>
                    <p className="text-xs text-slate-500">{b.model_name} • {b.voltage}V {b.capacity_ah}Ah • {b.cycle_count} cycles</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Station"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Station"
        loading={deleteMut.isPending}
        onConfirm={() => deleteTarget && deleteMut.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
