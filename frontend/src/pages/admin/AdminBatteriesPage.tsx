import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { api, extractErrorMessage, extractFieldErrors } from '../../lib/api';
import {
  Battery,
  BatteryHistoryData,
  BatteryModel,
  MaintenanceRecord,
  PaginatedResponse,
  Station,
} from '../../types';
import { useToast } from '../../components/ui/Toast';
import {
  BatteryHistoryModal,
  RegisterBatteryModal,
  SendMaintenanceModal,
} from './AdminBatteryModals';
import { AdminBatteryFleetTab } from './AdminBatteryFleetTab';
import { AdminMaintenanceTab } from './AdminMaintenanceTab';

export const AdminBatteriesPage: React.FC = () => {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [tab, setTab] = useState<'fleet' | 'maintenance'>('fleet');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [historyBattery, setHistoryBattery] = useState<Battery | null>(null);
  const [maintBattery, setMaintBattery] = useState<Battery | null>(null);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [newForm, setNewForm] = useState({
    battery_code: '',
    serial_number: '',
    model: '',
    status: 'AT_STATION',
    current_station: '',
  });

  const [maintForm, setMaintForm] = useState({
    maintenance_type: 'Routine Inspection',
    description: '',
    cost_bdt: '0',
  });

  const { data: batteriesData, isLoading } = useQuery({
    queryKey: ['admin-batteries', search, statusFilter, page],
    queryFn: async () =>
      (
        await api.get<PaginatedResponse<Battery>>('/batteries/', {
          params: { search, status: statusFilter || undefined, page },
        })
      ).data,
  });

  const { data: modelsData } = useQuery({
    queryKey: ['battery-models-select'],
    queryFn: async () => (await api.get<PaginatedResponse<BatteryModel>>('/battery-models/')).data.results,
  });

  const { data: stationsData } = useQuery({
    queryKey: ['stations-select'],
    queryFn: async () => (await api.get<PaginatedResponse<Station>>('/stations/')).data.results,
  });

  const { data: maintData, isLoading: loadingMaint } = useQuery({
    queryKey: ['maintenance-records'],
    queryFn: async () => (await api.get<PaginatedResponse<MaintenanceRecord>>('/maintenance/')).data.results,
  });

  const { data: historyData } = useQuery({
    queryKey: ['battery-history', historyBattery?.id],
    enabled: !!historyBattery,
    queryFn: async () => (await api.get<BatteryHistoryData>(`/batteries/${historyBattery?.id}/history/`)).data,
  });

  const createMut = useMutation({
    mutationFn: async () =>
      (
        await api.post('/batteries/', {
          ...newForm,
          model: Number(newForm.model),
          current_station: newForm.current_station ? Number(newForm.current_station) : null,
        })
      ).data,
    onSuccess: () => {
      setCreateOpen(false);
      setError('');
      setFieldErrors({});
      setNewForm({ battery_code: '', serial_number: '', model: '', status: 'AT_STATION', current_station: '' });
      showToast('Battery registered to fleet');
      qc.invalidateQueries({ queryKey: ['admin-batteries'] });
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      setError(extractErrorMessage(err, 'Could not register battery.'));
    },
  });

  const sendMaintMut = useMutation({
    mutationFn: async () => api.post(`/batteries/${maintBattery?.id}/send_maintenance/`, maintForm),
    onSuccess: () => {
      setMaintBattery(null);
      showToast('Battery sent to maintenance');
      qc.invalidateQueries({ queryKey: ['admin-batteries'] });
      qc.invalidateQueries({ queryKey: ['maintenance-records'] });
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  });

  const completeMaintMut = useMutation({
    mutationFn: async (id: number) => api.post(`/maintenance/${id}/complete/`),
    onSuccess: () => {
      showToast('Maintenance marked complete');
      qc.invalidateQueries({ queryKey: ['maintenance-records'] });
      qc.invalidateQueries({ queryKey: ['admin-batteries'] });
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Batteries &amp; Maintenance</h1>
          <p className="text-sm text-[#525252]">Register packs, track lifecycle status, and manage servicing</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError('');
            setFieldErrors({});
            setCreateOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" /> Register Battery
        </button>
      </div>

      <div className="flex gap-2 border-b border-[#171717]/10">
        <button
          type="button"
          onClick={() => setTab('fleet')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === 'fleet' ? 'border-[#0F3D2E] text-[#0F3D2E]' : 'border-transparent text-[#525252]'
          }`}
        >
          Battery Inventory
        </button>
        <button
          type="button"
          onClick={() => setTab('maintenance')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === 'maintenance' ? 'border-[#0F3D2E] text-[#0F3D2E]' : 'border-transparent text-[#525252]'
          }`}
        >
          Maintenance Records
        </button>
      </div>

      {tab === 'fleet' ? (
        <AdminBatteryFleetTab
          loading={isLoading}
          batteries={batteriesData?.results || []}
          count={batteriesData?.count || 0}
          page={page}
          search={search}
          statusFilter={statusFilter}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          onStatusFilterChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          onPageChange={setPage}
          onOpenCreate={() => setCreateOpen(true)}
          onSelectHistory={setHistoryBattery}
          onSelectMaint={setMaintBattery}
        />
      ) : (
        <AdminMaintenanceTab
          loading={loadingMaint}
          records={maintData || []}
          onComplete={(id) => completeMaintMut.mutate(id)}
        />
      )}

      <RegisterBatteryModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        form={newForm}
        setForm={setNewForm}
        models={modelsData || []}
        stations={stationsData || []}
        error={error}
        fieldErrors={fieldErrors}
        loading={createMut.isPending}
        onSubmit={() => createMut.mutate()}
      />

      <SendMaintenanceModal
        battery={maintBattery}
        onClose={() => setMaintBattery(null)}
        form={maintForm}
        setForm={setMaintForm}
        loading={sendMaintMut.isPending}
        onSubmit={() => sendMaintMut.mutate()}
      />

      <BatteryHistoryModal
        battery={historyBattery}
        historyData={historyData}
        onClose={() => setHistoryBattery(null)}
      />
    </div>
  );
};
