import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { api, extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  Battery,
  CustomerProfile,
  PaginatedResponse,
  Station,
  SwapTransaction,
} from '../../types';
import { EmptyState, LoadingSpinner, Pagination, StatusBadge } from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';
import { AdminSwapModal, SwapFormState } from './AdminSwapModal';

export const AdminSwapsPage: React.FC = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [openModal, setOpenModal] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [cardLookup, setCardLookup] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [matchedCustomer, setMatchedCustomer] = useState<CustomerProfile | null>(null);

  const [form, setForm] = useState<SwapFormState>({
    customer: '',
    station: user?.assigned_station ? String(user.assigned_station) : '',
    returned_battery: '',
    issued_battery: '',
    notes: '',
  });

  const { data: swapsData, isLoading } = useQuery({
    queryKey: ['admin-swaps', search, page],
    queryFn: async () =>
      (await api.get<PaginatedResponse<SwapTransaction>>('/swaps/', { params: { search, page } })).data,
  });

  const { data: customersData } = useQuery({
    queryKey: ['all-customers-select'],
    queryFn: async () =>
      (await api.get<PaginatedResponse<CustomerProfile>>('/customers/', { params: { page_size: 100 } })).data.results,
  });

  const { data: stationsData } = useQuery({
    queryKey: ['all-stations-select'],
    queryFn: async () =>
      (await api.get<PaginatedResponse<Station>>('/stations/', { params: { page_size: 100 } })).data.results,
  });

  const { data: batteriesData } = useQuery({
    queryKey: ['available-batteries-select'],
    queryFn: async () =>
      (await api.get<PaginatedResponse<Battery>>('/batteries/', { params: { page_size: 200 } })).data.results,
  });

  const selectedCustomer =
    matchedCustomer || (customersData || []).find((c) => String(c.id) === form.customer) || null;
  const customerBatteries = selectedCustomer?.assigned_batteries || [];
  const stationAvailableBatteries = (batteriesData || []).filter(
    (b) =>
      ['AVAILABLE', 'AT_STATION'].includes(b.status) &&
      (!form.station || String(b.current_station) === form.station)
  );

  const handleCardLookup = async () => {
    const cleaned = cardLookup.trim();
    if (!cleaned) {
      setLookupError('Enter a membership card number first.');
      return;
    }
    setLookupError('');
    setLookupLoading(true);
    try {
      const cust = (
        await api.get<CustomerProfile>('/customers/by_card/', {
          params: { card_number: cleaned },
        })
      ).data;
      setMatchedCustomer(cust);
      setForm((prev) => ({
        ...prev,
        customer: String(cust.id),
        returned_battery: cust.assigned_batteries?.[0]?.id ? String(cust.assigned_batteries[0].id) : '',
      }));
    } catch (err) {
      setMatchedCustomer(null);
      setLookupError(extractErrorMessage(err, 'No customer found for that card number.'));
    } finally {
      setLookupLoading(false);
    }
  };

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
      setFieldErrors({});
      setCardLookup('');
      setMatchedCustomer(null);
      setForm({
        customer: '',
        station: user?.assigned_station ? String(user.assigned_station) : '',
        returned_battery: '',
        issued_battery: '',
        notes: '',
      });
      showToast('Battery swap recorded successfully');
      qc.invalidateQueries({ queryKey: ['admin-swaps'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      qc.invalidateQueries({ queryKey: ['available-batteries-select'] });
      qc.invalidateQueries({ queryKey: ['all-customers-select'] });
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      setError(extractErrorMessage(err, 'Failed to record swap. Check the details and try again.'));
    },
  });

  const swaps = swapsData?.results || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Swap transactions</h1>
          <p className="text-sm text-[#525252]">Record battery returns and issue compatible charged packs</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError('');
            setFieldErrors({});
            setLookupError('');
            setOpenModal(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" /> Record Battery Swap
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
          placeholder="Search code, customer, battery..."
          className="w-full pl-9 pr-4 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm"
        />
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading swap transactions..." />
      ) : swaps.length === 0 ? (
        <EmptyState
          title="No swap transactions found"
          description="Record a driver battery swap using their membership card or customer profile."
          action={
            <button
              type="button"
              onClick={() => setOpenModal(true)}
              className="px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
            >
              Record first swap
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs font-medium text-[#737373] border-b border-[#171717]/8">
                <tr>
                  <th className="px-4 py-3 font-medium">Transaction</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Station</th>
                  <th className="px-4 py-3 font-medium">Returned</th>
                  <th className="px-4 py-3 font-medium">Issued</th>
                  <th className="px-4 py-3 font-medium">Processed By</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date &amp; Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {swaps.map((sw) => (
                  <tr key={sw.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-mono text-xs">{sw.transaction_code}</td>
                    <td className="px-4 py-3">
                      {sw.customer_name} <span className="font-mono text-xs text-[#737373]">({sw.customer_code})</span>
                    </td>
                    <td className="px-4 py-3">{sw.station_name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#525252]">
                      {sw.returned_battery_code || 'Initial Issue'}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-medium text-[#0F3D2E]">
                      {sw.issued_battery_code}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#525252]">{sw.processed_by_name}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={sw.status} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#737373] tabular-nums">
                      {new Date(sw.swap_time).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} count={swapsData?.count || 0} onPageChange={setPage} />
        </div>
      )}

      <AdminSwapModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        form={form}
        setForm={setForm}
        cardLookup={cardLookup}
        setCardLookup={setCardLookup}
        lookupLoading={lookupLoading}
        lookupError={lookupError}
        onCardLookup={handleCardLookup}
        selectedCustomer={selectedCustomer}
        setMatchedCustomer={setMatchedCustomer}
        customers={customersData || []}
        stations={stationsData || []}
        customerBatteries={customerBatteries}
        stationAvailableBatteries={stationAvailableBatteries}
        error={error}
        fieldErrors={fieldErrors}
        loading={createSwap.isPending}
        onSubmit={() => {
          setError('');
          createSwap.mutate();
        }}
      />
    </div>
  );
};
