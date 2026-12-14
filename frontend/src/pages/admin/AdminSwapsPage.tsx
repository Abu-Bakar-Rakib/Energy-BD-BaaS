import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { api, extractErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Battery, CustomerProfile, Station, SwapTransaction } from '../../types';
import { LoadingSpinner, Modal, Pagination, StatusBadge } from '../../components/ui/Components';

export const AdminSwapsPage: React.FC = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [openModal, setOpenModal] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    customer: '',
    station: user?.assigned_station ? String(user.assigned_station) : '',
    returned_battery: '',
    issued_battery: '',
    notes: '',
  });

  const { data: swapsData, isLoading } = useQuery({
    queryKey: ['admin-swaps', search, page],
    queryFn: async () => (await api.get('/swaps/', { params: { search, page } })).data,
  });

  const { data: customersData } = useQuery({
    queryKey: ['all-customers-select'],
    queryFn: async () => (await api.get('/customers/', { params: { page_size: 100 } })).data.results as CustomerProfile[],
  });

  const { data: stationsData } = useQuery({
    queryKey: ['all-stations-select'],
    queryFn: async () => (await api.get('/stations/', { params: { page_size: 100 } })).data.results as Station[],
  });

  const { data: batteriesData } = useQuery({
    queryKey: ['available-batteries-select'],
    queryFn: async () => (await api.get('/batteries/', { params: { page_size: 200 } })).data.results as Battery[],
  });

  const selectedCustomer = (customersData || []).find((c) => String(c.id) === form.customer);
  const customerBatteries = selectedCustomer?.assigned_batteries || [];
  const stationAvailableBatteries = (batteriesData || []).filter(
    (b) =>
      ['AVAILABLE', 'AT_STATION'].includes(b.status) &&
      (!form.station || String(b.current_station) === form.station)
  );

  const createSwap = useMutation({
    mutationFn: async () =>
      (
        await api.post('/swaps/', {
          customer: Number(form.customer),
          station: Number(form.station),
          returned_battery: form.returned_battery ? Number(form.returned_battery) : null,
          issued_battery: Number(form.issued_battery),
          notes: form.notes,
        })
      ).data,
    onSuccess: () => {
      setOpenModal(false);
      setError('');
      setForm({ customer: '', station: user?.assigned_station ? String(user.assigned_station) : '', returned_battery: '', issued_battery: '', notes: '' });
      qc.invalidateQueries({ queryKey: ['admin-swaps'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      qc.invalidateQueries({ queryKey: ['available-batteries-select'] });
      qc.invalidateQueries({ queryKey: ['all-customers-select'] });
    },
    onError: (err) => setError(extractErrorMessage(err, 'Failed to record swap.')),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display text-[#111827]">Swap Transactions</h1>
          <p className="text-sm text-slate-500">Record battery returns and issue compatible charged packs</p>
        </div>
        <button
          onClick={() => {
            setError('');
            setOpenModal(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3D2E] text-white text-sm font-bold hover:bg-[#165B44]"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" /> Record Battery Swap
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
          placeholder="Search code, customer, battery..."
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
                  <th className="px-4 py-3">Transaction</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Station</th>
                  <th className="px-4 py-3">Returned</th>
                  <th className="px-4 py-3">Issued</th>
                  <th className="px-4 py-3">Processed By</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date &amp; Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(swapsData?.results || []).map((sw: SwapTransaction) => (
                  <tr key={sw.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold">{sw.transaction_code}</td>
                    <td className="px-4 py-3">{sw.customer_name} ({sw.customer_code})</td>
                    <td className="px-4 py-3">{sw.station_name}</td>
                    <td className="px-4 py-3 text-slate-500">{sw.returned_battery_code || 'Initial Issue'}</td>
                    <td className="px-4 py-3 font-semibold text-[#0F3D2E]">{sw.issued_battery_code}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{sw.processed_by_name}</td>
                    <td className="px-4 py-3"><StatusBadge status={sw.status} /></td>
                    <td className="px-4 py-3 text-xs text-slate-500">{new Date(sw.swap_time).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} count={swapsData?.count || 0} onPageChange={setPage} />
        </div>
      )}

      <Modal open={openModal} onClose={() => setOpenModal(false)} title="Record Battery Swap Transaction">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createSwap.mutate();
          }}
          className="space-y-4"
        >
          {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">{error}</div>}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Customer *</label>
            <select
              required
              value={form.customer}
              onChange={(e) => setForm({ ...form, customer: e.target.value, returned_battery: '' })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="">Select customer...</option>
              {(customersData || []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.customer_code} — {c.user.full_name} ({c.active_subscription?.plan_name || 'No Active Plan'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Swapping Station *</label>
            <select
              required
              value={form.station}
              onChange={(e) => setForm({ ...form, station: e.target.value, issued_battery: '' })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="">Select station...</option>
              {(stationsData || [])
                .filter((s) => s.status === 'ACTIVE')
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Returned Battery (Optional for initial issue)
            </label>
            <select
              value={form.returned_battery}
              onChange={(e) => setForm({ ...form, returned_battery: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="">None (Initial Issue)</option>
              {customerBatteries.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.battery_code} — {b.model_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Issued Charged Battery *</label>
            <select
              required
              value={form.issued_battery}
              onChange={(e) => setForm({ ...form, issued_battery: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="">Select available battery at station...</option>
              {stationAvailableBatteries.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.battery_code} — {b.model_name} ({b.voltage}V)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              placeholder="Optional swap notes"
            />
          </div>

          <button
            type="submit"
            disabled={createSwap.isPending}
            className="w-full py-3 rounded-xl bg-[#0F3D2E] text-white font-bold text-sm hover:bg-[#165B44] disabled:opacity-50"
          >
            {createSwap.isPending ? 'Recording Swap...' : 'Complete Swap Transaction'}
          </button>
        </form>
      </Modal>
    </div>
  );
};
