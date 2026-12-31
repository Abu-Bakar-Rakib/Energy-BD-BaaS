import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { History, Plus, Search } from 'lucide-react';
import { api, extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { AuditLogEntry, MembershipCard, PaginatedResponse } from '../../types';
import {
  ConfirmDialog,
  EmptyState,
  FieldError,
  LoadingSpinner,
  Modal,
  Pagination,
  StatusBadge,
  SubmitButton,
} from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

export const AdminCardsPage: React.FC = () => {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [createError, setCreateError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [historyCard, setHistoryCard] = useState<MembershipCard | null>(null);
  const [confirmBlock, setConfirmBlock] = useState<MembershipCard | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-cards', search, page],
    queryFn: async () =>
      (await api.get<PaginatedResponse<MembershipCard>>('/membership-cards/', { params: { search, page } })).data,
  });

  const { data: historyLogs } = useQuery({
    queryKey: ['card-history', historyCard?.id],
    enabled: !!historyCard,
    queryFn: async () => (await api.get<AuditLogEntry[]>(`/membership-cards/${historyCard?.id}/history/`)).data,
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
      setCreateError('');
      setFieldErrors({});
      showToast('Membership card generated');
      qc.invalidateQueries({ queryKey: ['admin-cards'] });
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      setCreateError(extractErrorMessage(err, 'Could not create card.'));
    },
  });

  const setStatusMut = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) =>
      api.post(`/membership-cards/${id}/set_status/`, { status }),
    onSuccess: (_, vars) => {
      setConfirmBlock(null);
      showToast(vars.status === 'BLOCKED' ? 'Membership card blocked' : 'Membership card unblocked');
      qc.invalidateQueries({ queryKey: ['admin-cards'] });
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  });

  const cards = data?.results || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Membership cards</h1>
          <p className="text-sm text-[#525252]">Generate, assign, block, or unblock Energy BD cards</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCreateError('');
            setFieldErrors({});
            setCreateOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" /> Generate Card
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
          placeholder="Search card number or customer..."
          className="w-full pl-9 pr-4 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm"
        />
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading membership cards..." />
      ) : cards.length === 0 ? (
        <EmptyState
          title="No membership cards found"
          description="Generate a card batch or verify pending customers to issue cards."
          action={
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
            >
              Generate Card
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs font-medium text-[#737373] border-b border-[#171717]/8">
                <tr>
                  <th className="px-4 py-3 font-medium">Card Number</th>
                  <th className="px-4 py-3 font-medium">Assigned Customer</th>
                  <th className="px-4 py-3 font-medium">Expires</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {cards.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-mono text-xs font-medium text-[#0F3D2E]">{c.card_number}</td>
                    <td className="px-4 py-3 text-xs">
                      {c.customer_name ? (
                        `${c.customer_name} (${c.customer_code})`
                      ) : (
                        <span className="text-[#737373]">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#737373]">{c.expires_at || '—'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setHistoryCard(c)}
                        className="p-1.5 rounded-lg hover:bg-[#F4F4F5] text-[#525252]"
                        title="History"
                      >
                        <History className="w-4 h-4" />
                      </button>
                      {c.status !== 'BLOCKED' ? (
                        <button
                          type="button"
                          onClick={() => setConfirmBlock(c)}
                          className="px-2.5 h-8 rounded-lg bg-[#FEF2F2] text-[#DC2626] text-xs font-medium hover:bg-[#FEE2E2]"
                        >
                          Block
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={setStatusMut.isPending}
                          onClick={() => setStatusMut.mutate({ id: c.id, status: 'ACTIVE' })}
                          className="px-2.5 h-8 rounded-lg bg-[#F0FDF4] text-[#166534] text-xs font-medium hover:bg-[#DCFCE7]"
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

      <ConfirmDialog
        open={!!confirmBlock}
        title="Block membership card?"
        message={`Blocking card ${confirmBlock?.card_number || ''} will stop the driver from swapping batteries until unblocked.`}
        confirmLabel="Block card"
        loading={setStatusMut.isPending}
        onCancel={() => setConfirmBlock(null)}
        onConfirm={() => confirmBlock && setStatusMut.mutate({ id: confirmBlock.id, status: 'BLOCKED' })}
      />

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Register Membership Card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setCreateError('');
            createMut.mutate();
          }}
          noValidate
          className="space-y-4"
        >
          {createError && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
              {createError}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">
              Card Number (leave blank to auto-generate)
            </label>
            <input
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="EBD-CARD-..."
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm font-mono"
            />
            <FieldError message={fieldErrors.card_number} />
          </div>
          <SubmitButton loading={createMut.isPending} label="Create Card" loadingLabel="Creating..." />
        </form>
      </Modal>

      <Modal
        open={!!historyCard}
        onClose={() => setHistoryCard(null)}
        title={`Card History: ${historyCard?.card_number || ''}`}
      >
        <div className="space-y-2 text-xs">
          {(historyLogs || []).length === 0 ? (
            <p className="text-[#737373]">No audit history for this card yet.</p>
          ) : (
            (historyLogs || []).map((l) => (
              <div
                key={l.id}
                className="p-3 rounded-lg bg-[#FAFAFA] border border-[#171717]/8 flex justify-between"
              >
                <span className="font-medium text-[#171717]">{l.action}</span>
                <span className="font-mono text-[#737373]">{new Date(l.created_at).toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
};
