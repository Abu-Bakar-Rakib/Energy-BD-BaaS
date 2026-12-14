import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { History, Plus, Search, Wrench, CheckCircle2 } from 'lucide-react';
import { api, extractErrorMessage } from '../../lib/api';
import { Battery, BatteryModel, MaintenanceRecord, Station } from '../../types';
import { LoadingSpinner, Modal, Pagination, StatusBadge } from '../../components/ui/Components';

export const AdminBatteriesPage: React.FC = () => {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'fleet' | 'maintenance'>('fleet');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [historyBattery, setHistoryBattery] = useState<Battery | null>(null);
  const [maintBattery, setMaintBattery] = useState<Battery | null>(null);
  const [error, setError] = useState('');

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
    queryFn: async () => (await api.get('/batteries/', { params: { search, status: statusFilter || undefined, page } })).data,
  });

  const { data: modelsData } = useQuery({
    queryKey: ['battery-models-select'],
    queryFn: async () => (await api.get('/battery-models/')).data.results as BatteryModel[],
  });

  const { data: stationsData } = useQuery({
    queryKey: ['stations-select'],
    queryFn: async () => (await api.get('/stations/')).data.results as Station[],
  });

  const { data: maintData, isLoading: loadingMaint } = useQuery({
    queryKey: ['maintenance-records'],
    queryFn: async () => (await api.get('/maintenance/')).data.results as MaintenanceRecord[],
  });

  const { data: historyData } = useQuery({
    queryKey: ['battery-history', historyBattery?.id],
    enabled: !!historyBattery,
    queryFn: async () => (await api.get(`/batteries/${historyBattery?.id}/history/`)).data,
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
      setNewForm({ battery_code: '', serial_number: '', model: '', status: 'AT_STATION', current_station: '' });
      qc.invalidateQueries({ queryKey: ['admin-batteries'] });
    },
    onError: (err) => setError(extractErrorMessage(err)),
  });

  const sendMaintMut = useMutation({
    mutationFn: async () =>
      api.post(`/batteries/${maintBattery?.id}/send_maintenance/`, maintForm),
    onSuccess: () => {
      setMaintBattery(null);
      qc.invalidateQueries({ queryKey: ['admin-batteries'] });
      qc.invalidateQueries({ queryKey: ['maintenance-records'] });
    },
  });

  const completeMaintMut = useMutation({
    mutationFn: async (id: number) => api.post(`/maintenance/${id}/complete/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['maintenance-records'] });
      qc.invalidateQueries({ queryKey: ['admin-batteries'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display text-[#111827]">Battery Fleet &amp; Maintenance</h1>
          <p className="text-sm text-slate-500">Register batteries, track lifecycle status, and manage servicing</p>
        </div>
        <button
          onClick={() => {
            setError('');
            setCreateOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3D2E] text-white text-sm font-bold hover:bg-[#165B44]"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" /> Register Battery
        </button>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab('fleet')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            tab === 'fleet' ? 'border-[#0F3D2E] text-[#0F3D2E]' : 'border-transparent text-slate-500'
          }`}
        >
          Battery Inventory
        </button>
        <button
          onClick={() => setTab('maintenance')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            tab === 'maintenance' ? 'border-[#0F3D2E] text-[#0F3D2E]' : 'border-transparent text-slate-500'
          }`}
        >
          Maintenance Records
        </button>
      </div>

      {tab === 'fleet' ? (
        <>
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search battery ID, serial, model..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            >
              <option value="">All Statuses</option>
              <option value="AVAILABLE">Available</option>
              <option value="AT_STATION">At Station</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="UNDER_MAINTENANCE">Under Maintenance</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          {isLoading ? (
            <LoadingSpinner />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Battery ID</th>
                      <th className="px-4 py-3">Serial</th>
                      <th className="px-4 py-3">Model</th>
                      <th className="px-4 py-3">Location / Holder</th>
                      <th className="px-4 py-3">Cycles</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(batteriesData?.results || []).map((b: Battery) => (
                      <tr key={b.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-mono text-xs font-bold text-[#0F3D2E]">{b.battery_code}</td>
                        <td className="px-4 py-3 text-xs text-slate-500">{b.serial_number}</td>
                        <td className="px-4 py-3">{b.model_name} ({b.voltage}V)</td>
                        <td className="px-4 py-3 text-xs">
                          {b.assigned_customer_name
                            ? `Customer: ${b.assigned_customer_name} (${b.assigned_customer_code})`
                            : b.current_station_name || 'Central Warehouse'}
                        </td>
                        <td className="px-4 py-3 font-semibold">{b.cycle_count}</td>
                        <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button onClick={() => setHistoryBattery(b)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600" title="Movement History">
                            <History className="w-4 h-4" />
                          </button>
                          {b.status !== 'UNDER_MAINTENANCE' && (
                            <button onClick={() => setMaintBattery(b)} className="p-1.5 rounded-lg hover:bg-amber-50 text-amber-600" title="Send to Maintenance">
                              <Wrench className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} count={batteriesData?.count || 0} onPageChange={setPage} />
            </div>
          )}
        </>
      ) : loadingMaint ? (
        <LoadingSpinner />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Battery</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Cost (BDT)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(maintData || []).map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3 font-mono font-bold text-xs">{m.battery_code}</td>
                    <td className="px-4 py-3 font-semibold">{m.maintenance_type}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{m.description}</td>
                    <td className="px-4 py-3">৳{Number(m.cost_bdt).toLocaleString()}</td>
                    <td className="px-4 py-3"><StatusBadge status={m.status} /></td>
                    <td className="px-4 py-3 text-right">
                      {m.status !== 'COMPLETED' && (
                        <button
                          onClick={() => completeMaintMut.mutate(m.id)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Register New Battery">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMut.mutate();
          }}
          className="space-y-4"
        >
          {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{error}</div>}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Battery Code *</label>
            <input required value={newForm.battery_code} onChange={(e) => setNewForm({ ...newForm, battery_code: e.target.value })} placeholder="EBD-BAT-025" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Serial Number *</label>
            <input required value={newForm.serial_number} onChange={(e) => setNewForm({ ...newForm, serial_number: e.target.value })} placeholder="SN-LFP-2026-1025" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Battery Model *</label>
            <select required value={newForm.model} onChange={(e) => setNewForm({ ...newForm, model: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
              <option value="">Select model...</option>
              {(modelsData || []).map((m) => (
                <option key={m.id} value={m.id}>{m.name} ({m.voltage}V {m.capacity_ah}Ah)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Assign to Station</label>
            <select value={newForm.current_station} onChange={(e) => setNewForm({ ...newForm, current_station: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
              <option value="">Central Warehouse</option>
              {(stationsData || []).map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={createMut.isPending} className="w-full py-3 rounded-xl bg-[#0F3D2E] text-white font-bold text-sm">
            {createMut.isPending ? 'Registering...' : 'Register Battery'}
          </button>
        </form>
      </Modal>

      <Modal open={!!maintBattery} onClose={() => setMaintBattery(null)} title={`Send ${maintBattery?.battery_code} to Maintenance`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMaintMut.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Maintenance Type *</label>
            <input required value={maintForm.maintenance_type} onChange={(e) => setMaintForm({ ...maintForm, maintenance_type: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description *</label>
            <textarea required rows={3} value={maintForm.description} onChange={(e) => setMaintForm({ ...maintForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Estimated Cost (BDT)</label>
            <input type="number" value={maintForm.cost_bdt} onChange={(e) => setMaintForm({ ...maintForm, cost_bdt: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <button type="submit" disabled={sendMaintMut.isPending} className="w-full py-3 rounded-xl bg-amber-600 text-white font-bold text-sm">
            Confirm Maintenance
          </button>
        </form>
      </Modal>

      <Modal open={!!historyBattery} onClose={() => setHistoryBattery(null)} title={`History: ${historyBattery?.battery_code}`} maxWidth="max-w-2xl">
        <div className="space-y-4 text-sm">
          <h4 className="font-bold text-[#0F3D2E]">Movement &amp; Assignment Log</h4>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
            {(historyData?.assignments || []).map((a: any) => (
              <div key={a.id} className="p-3 flex justify-between text-xs">
                <div>
                  <span className="font-bold">{a.assignment_type.replace(/_/g, ' ')}</span>
                  <p className="text-slate-500">
                    {a.customer_code ? `Customer: ${a.customer_code}` : ''} {a.station_name ? `Station: ${a.station_name}` : ''} • {a.notes}
                  </p>
                </div>
                <span className="text-slate-400">{new Date(a.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
};
