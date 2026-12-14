import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Eye, Search, UserCheck, UserX } from 'lucide-react';
import { api } from '../../lib/api';
import { CustomerProfile } from '../../types';
import { LoadingSpinner, Modal, Pagination, StatusBadge } from '../../components/ui/Components';

export const AdminCustomersPage: React.FC = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<CustomerProfile | null>(null);
  const [cardModalCustomer, setCardModalCustomer] = useState<CustomerProfile | null>(null);
  const [cardNumber, setCardNumber] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', search, page],
    queryFn: async () => (await api.get('/customers/', { params: { search, page } })).data,
  });

  const setStatusMut = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) =>
      api.post(`/customers/${id}/set_status/`, { account_status: status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-customers'] }),
  });

  const assignCardMut = useMutation({
    mutationFn: async () =>
      api.post(`/customers/${cardModalCustomer?.id}/assign_card/`, {
        card_number: cardNumber || undefined,
      }),
    onSuccess: () => {
      setCardModalCustomer(null);
      setCardNumber('');
      qc.invalidateQueries({ queryKey: ['admin-customers'] });
      qc.invalidateQueries({ queryKey: ['admin-cards'] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold font-display text-[#111827]">Customer Management</h1>
        <p className="text-sm text-slate-500">Manage customer accounts, membership cards, and active subscriptions</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search customer code, name, phone..."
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
                  <th className="px-4 py-3">Customer ID</th>
                  <th className="px-4 py-3">Name &amp; Phone</th>
                  <th className="px-4 py-3">Membership Card</th>
                  <th className="px-4 py-3">Active Plan</th>
                  <th className="px-4 py-3">Swaps</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.results || []).map((c: CustomerProfile) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#0F3D2E]">{c.customer_code}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{c.user.full_name}</p>
                      <p className="text-xs text-slate-500">{c.user.phone}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {c.active_card ? c.active_card.card_number : <span className="text-amber-600">Unassigned</span>}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">
                      {c.active_subscription ? c.active_subscription.plan_name : 'None'}
                    </td>
                    <td className="px-4 py-3">{c.total_swaps}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.account_status} /></td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <button onClick={() => setDetail(c)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600" title="View Details">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => setCardModalCustomer(c)} className="p-1.5 rounded-lg hover:bg-slate-100 text-[#0F3D2E]" title="Assign Card">
                        <CreditCard className="w-4 h-4" />
                      </button>
                      {c.account_status === 'ACTIVE' ? (
                        <button
                          onClick={() => setStatusMut.mutate({ id: c.id, status: 'SUSPENDED' })}
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600"
                          title="Suspend"
                        >
                          <UserX className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => setStatusMut.mutate({ id: c.id, status: 'ACTIVE' })}
                          className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600"
                          title="Activate"
                        >
                          <UserCheck className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} count={data?.count || 0} onPageChange={setPage} />
        </div>
      )}

      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Customer: ${detail?.user.full_name}`} maxWidth="max-w-xl">
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl">
              <p><span className="text-slate-400">Code:</span> <strong>{detail.customer_code}</strong></p>
              <p><span className="text-slate-400">City:</span> {detail.city}</p>
              <p><span className="text-slate-400">Vehicle:</span> {detail.vehicle_type}</p>
              <p><span className="text-slate-400">NID:</span> {detail.nid_number || '—'}</p>
            </div>
            <div>
              <h4 className="font-bold text-xs uppercase text-slate-400 mb-2">Assigned Batteries</h4>
              {detail.assigned_batteries.length === 0 ? (
                <p className="text-xs text-slate-500">None assigned.</p>
              ) : (
                detail.assigned_batteries.map((b) => (
                  <div key={b.id} className="p-3 rounded-xl border border-slate-200 flex justify-between text-xs">
                    <span className="font-bold">{b.battery_code} ({b.model_name})</span>
                    <span>{b.cycle_count} cycles</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!cardModalCustomer} onClose={() => setCardModalCustomer(null)} title={`Assign Card to ${cardModalCustomer?.user.full_name}`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            assignCardMut.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Card Number (leave blank to auto-generate)
            </label>
            <input
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="EBD-CARD-..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button type="submit" disabled={assignCardMut.isPending} className="w-full py-3 rounded-xl bg-[#0F3D2E] text-white font-bold text-sm">
            {assignCardMut.isPending ? 'Assigning...' : 'Assign & Activate Card'}
          </button>
        </form>
      </Modal>
    </div>
  );
};
