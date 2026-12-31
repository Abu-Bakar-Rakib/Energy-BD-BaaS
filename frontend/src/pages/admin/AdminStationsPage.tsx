import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { api, extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { PaginatedResponse, Station, StationInventoryData } from '../../types';
import {
  ConfirmDialog,
  EmptyState,
  LoadingSpinner,
  Pagination,
  StatusBadge,
} from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';
import {
  AdminStationFormModal,
  AdminStationInventoryModal,
  StationFormState,
} from './AdminStationModals';

export const AdminStationsPage: React.FC = () => {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Station | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Station | null>(null);
  const [detailStation, setDetailStation] = useState<Station | null>(null);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState<StationFormState>({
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
    queryFn: async () =>
      (await api.get<PaginatedResponse<Station>>('/stations/', { params: { search, page } })).data,
  });

  const { data: stationInventory } = useQuery({
    queryKey: ['station-inventory', detailStation?.id],
    enabled: !!detailStation,
    queryFn: async () =>
      (await api.get<StationInventoryData>(`/stations/${detailStation?.id}/inventory/`)).data,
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
      setFieldErrors({});
      showToast(editing ? 'Station updated' : 'Station added');
      qc.invalidateQueries({ queryKey: ['admin-stations'] });
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      setError(extractErrorMessage(err, 'Could not save station details.'));
    },
  });

  const deleteMut = useMutation({
    mutationFn: async (id: number) => api.delete(`/stations/${id}/`),
    onSuccess: () => {
      setDeleteTarget(null);
      showToast('Station deleted');
      qc.invalidateQueries({ queryKey: ['admin-stations'] });
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  });

  const openCreate = () => {
    setEditing(null);
    setError('');
    setFieldErrors({});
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
    setFieldErrors({});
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

  const stations = data?.results || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Stations</h1>
          <p className="text-sm text-[#525252]">Manage swapping hubs, coordinates, and station battery inventory</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" /> Add Station
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search station name, code, city..."
          className="w-full pl-9 pr-4 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm"
        />
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading stations..." />
      ) : stations.length === 0 ? (
        <EmptyState
          title="No stations found"
          description="Add a swapping hub to begin tracking station battery stock and swaps."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
            >
              Add Station
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs font-medium text-[#737373] border-b border-[#171717]/8">
                <tr>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Station Name</th>
                  <th className="px-4 py-3 font-medium">City / Area</th>
                  <th className="px-4 py-3 font-medium">Available / Cap</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {stations.map((st) => (
                  <tr key={st.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-mono text-xs font-medium text-[#0F3D2E]">{st.code}</td>
                    <td className="px-4 py-3 font-medium text-[#171717]">{st.name}</td>
                    <td className="px-4 py-3 text-[#525252]">
                      {st.city}
                      {st.area ? ` · ${st.area}` : ''}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums">
                      {st.available_batteries_count} / {st.capacity}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={st.status} />
                    </td>
                    <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setDetailStation(st)}
                        className="p-1.5 rounded-lg hover:bg-[#F4F4F5] text-[#525252]"
                        title="Inventory"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(st)}
                        className="p-1.5 rounded-lg hover:bg-[#F4F4F5] text-[#525252]"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(st)}
                        className="p-1.5 rounded-lg hover:bg-[#FEF2F2] text-[#DC2626]"
                        title="Delete"
                      >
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

      <AdminStationFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
        form={form}
        setForm={setForm}
        error={error}
        fieldErrors={fieldErrors}
        loading={saveMut.isPending}
        onSubmit={() => {
          setError('');
          saveMut.mutate();
        }}
      />

      <AdminStationInventoryModal
        station={detailStation}
        inventory={stationInventory}
        onClose={() => setDetailStation(null)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Station"
        message={`Are you sure you want to delete "${deleteTarget?.name || ''}"? This action cannot be undone.`}
        confirmLabel="Delete Station"
        loading={deleteMut.isPending}
        onConfirm={() => deleteTarget && deleteMut.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
