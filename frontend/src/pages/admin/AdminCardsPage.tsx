import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { History, Plus, Search } from 'lucide-react';
import { api } from '../../lib/api';
import { MembershipCard } from '../../types';
import { LoadingSpinner, Modal, Pagination, StatusBadge } from '../../components/ui/Components';

export const AdminCardsPage: React.FC = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [historyCard, setHistoryCard] = useState<MembershipCard | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-cards', search, page],
    queryFn: async () => (await api.get('/membership-cards/', { params: { search, page } })).data,
  });

  const { data: historyLogs } = useQuery({
    queryKey: ['card-history', historyCard?.id],
    enabled: !!historyCard,
    queryFn: async () => (await api.get(`/membership-cards/${historyCard?.id}/history/`)).data,
  });

  const createMut = useMutation({
    mutationFn: async () =>
      api.post('/membership-cards/', {
        card_number: cardNumber || '',
        status: 'UNASSIGNED',
      }),
    onSuccess: () => {
      setCreateOpen(false);
      setCardNumber('');
      qc.invalidateQueries({ queryKey: ['admin-cards'] });
    },
  });

  const setStatusMut = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) =>
      api.post(`/membership-cards/${id}/set_status/`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-cards'] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display text-[#111827]">Membership Card Management</h1>
          <p className="text-sm text-slate-500">Generate, assign, block, or expire Energy BD membership cards</p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3D2E] text-white text-sm font-bold hover:bg-[#165B44]"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" /> Generate Card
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
          placeholder="Search card number or customer..."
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
                  <th className="px-4 py-3">Card Number</th>
                  <th className="px-4 py-3">Assigned Customer</th>
                  <th className="px-4 py-3">Expires</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.results || []).map((c: MembershipCard) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#0F3D2E]">{c.card_number}</td>
                    <td className="px-4 py-3 text-xs">
                      {c.customer_name ? `${c.customer_name} (${c.customer_code})` : <span className="text-slate-400">Unassigned</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{c.expires_at || '—'}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button onClick={() => setHistoryCard(c)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600" title="History">
                        <History className="w-4 h-4" />
                      </button>
                      {c.status !== 'BLOCKED' && (
                        <button
                          onClick={() => setStatusMut.mutate({ id: c.id, status: 'BLOCKED' })}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100"
                        >
                          Block
                        </button>
                      )}
                      {c.status === 'BLOCKED' && (
                        <button
                          onClick={() => setStatusMut.mutate({ id: c.id, status: 'ACTIVE' })}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100"
                        >
                          Unblock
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

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Register Membership Card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMut.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Card Number (leave blank to auto-generate unique number)
            </label>
            <input
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="EBD-CARD-..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button type="submit" disabled={createMut.isPending} className="w-full py-3 rounded-xl bg-[#0F3D2E] text-white font-bold text-sm">
            Create Card
          </button>
        </form>
      </Modal>

      <Modal open={!!historyCard} onClose={() => setHistoryCard(null)} title={`Card History: ${historyCard?.card_number}`}>
        <div className="space-y-2 text-xs">
          {(historyLogs || []).length === 0 ? (
            <p className="text-slate-500">No audit history for this card yet.</p>
          ) : (
            (historyLogs || []).map((l: any) => (
              <div key={l.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
                <span className="font-semibold">{l.action}</span>
                <span className="text-slate-400">{new Date(l.created_at).toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
};
