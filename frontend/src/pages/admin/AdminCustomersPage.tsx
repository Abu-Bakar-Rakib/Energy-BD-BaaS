import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Eye, Search, UserCheck, UserX } from 'lucide-react';
import { api, extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { CustomerProfile, PaginatedResponse } from '../../types';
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

export const AdminCustomersPage: React.FC = () => {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<CustomerProfile | null>(null);
  const [cardModalCustomer, setCardModalCustomer] = useState<CustomerProfile | null>(null);
  const [cardNumber, setCardNumber] = useState('');
  const [cardError, setCardError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmSuspend, setConfirmSuspend] = useState<CustomerProfile | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', search, page],
    queryFn: async () =>
      (await api.get<PaginatedResponse<CustomerProfile>>('/customers/', { params: { search, page } })).data,
  });

  const setStatusMut = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) =>
      api.post(`/customers/${id}/set_status/`, { account_status: status }),
    onSuccess: (_, vars) => {
      setConfirmSuspend(null);
      showToast(vars.status === 'SUSPENDED' ? 'Customer account suspended' : 'Customer account activated');
      qc.invalidateQueries({ queryKey: ['admin-customers'] });
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  });

  const assignCardMut = useMutation({
    mutationFn: async () =>
      api.post(`/customers/${cardModalCustomer?.id}/assign_card/`, {
        card_number: cardNumber || undefined,
      }),
    onSuccess: () => {
      setCardModalCustomer(null);
      setCardNumber('');
      setCardError('');
      setFieldErrors({});
      showToast('Membership card assigned and activated');
      qc.invalidateQueries({ queryKey: ['admin-customers'] });
      qc.invalidateQueries({ queryKey: ['admin-cards'] });
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      setCardError(extractErrorMessage(err, 'Could not assign membership card.'));
    },
  });

  const customers = data?.results || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Customer management</h1>
        <p className="text-sm text-[#525252]">Manage driver accounts, membership cards, and active plans</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search customer code, name, phone..."
          className="w-full pl-9 pr-4 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm"
        />
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading customers..." />
      ) : customers.length === 0 ? (
        <EmptyState
          title="No customers found"
          description="Registered drivers will appear here once they create an account."
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs font-medium text-[#737373] border-b border-[#171717]/8">
                <tr>
                  <th className="px-4 py-3 font-medium">Customer ID</th>
                  <th className="px-4 py-3 font-medium">Name &amp; Phone</th>
                  <th className="px-4 py-3 font-medium">Membership Card</th>
                  <th className="px-4 py-3 font-medium">Active Plan</th>
                  <th className="px-4 py-3 font-medium">Swaps</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-mono text-xs font-medium text-[#0F3D2E]">{c.customer_code}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#171717]">{c.user.full_name}</p>
                      <p className="font-mono text-xs text-[#737373]">{c.user.phone}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {c.active_card ? (
                        c.active_card.card_number
                      ) : (
                        <span className="text-[#92400E]">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">
                      {c.active_subscription ? c.active_subscription.plan_name : 'None'}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums">{c.total_swaps}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.account_status} />
                    </td>
                    <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setDetail(c)}
                        className="p-1.5 rounded-lg hover:bg-[#F4F4F5] text-[#525252]"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCardError('');
                          setFieldErrors({});
                          setCardModalCustomer(c);
                        }}
                        className="p-1.5 rounded-lg hover:bg-[#F4F4F5] text-[#0F3D2E]"
                        title="Assign Card"
                      >
                        <CreditCard className="w-4 h-4" />
                      </button>
                      {c.account_status === 'ACTIVE' ? (
                        <button
                          type="button"
                          onClick={() => setConfirmSuspend(c)}
                          className="p-1.5 rounded-lg hover:bg-[#FEF2F2] text-[#DC2626]"
                          title="Suspend customer"
                        >
                          <UserX className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setStatusMut.mutate({ id: c.id, status: 'ACTIVE' })}
                          className="p-1.5 rounded-lg hover:bg-[#F0FDF4] text-[#16A34A]"
                          title="Activate customer"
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

      <ConfirmDialog
        open={!!confirmSuspend}
        title="Suspend customer account?"
        message={`Suspending ${confirmSuspend?.user.full_name || ''} (${confirmSuspend?.customer_code || ''}) will stop battery swaps until re-activated.`}
        confirmLabel="Suspend account"
        loading={setStatusMut.isPending}
        onCancel={() => setConfirmSuspend(null)}
        onConfirm={() => confirmSuspend && setStatusMut.mutate({ id: confirmSuspend.id, status: 'SUSPENDED' })}
      />

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Customer: ${detail?.user.full_name || ''}`}
        maxWidth="max-w-xl"
      >
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 bg-[#FAFAFA] border border-[#171717]/8 p-4 rounded-xl">
              <p>
                <span className="text-[#737373]">Code:</span>{' '}
                <strong className="font-mono">{detail.customer_code}</strong>
              </p>
              <p>
                <span className="text-[#737373]">City:</span> {detail.city}
              </p>
              <p>
                <span className="text-[#737373]">Vehicle:</span> {detail.vehicle_type}
              </p>
              <p>
                <span className="text-[#737373]">NID:</span>{' '}
                <span className="font-mono">{detail.nid_number || '—'}</span>
              </p>
            </div>
            <div>
              <h4 className="font-medium text-xs uppercase text-[#737373] mb-2">Assigned Batteries</h4>
              {detail.assigned_batteries.length === 0 ? (
                <p className="text-xs text-[#737373]">None assigned.</p>
              ) : (
                <div className="space-y-2">
                  {detail.assigned_batteries.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-lg border border-[#171717]/8 flex justify-between text-xs"
                    >
                      <span className="font-mono font-medium">
                        {b.battery_code} ({b.model_name})
                      </span>
                      <span className="tabular-nums">{b.cycle_count} cycles</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={!!cardModalCustomer}
        onClose={() => setCardModalCustomer(null)}
        title={`Assign Card to ${cardModalCustomer?.user.full_name || ''}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setCardError('');
            assignCardMut.mutate();
          }}
          noValidate
          className="space-y-4"
        >
          {cardError && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
              {cardError}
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
          <SubmitButton
            loading={assignCardMut.isPending}
            label="Assign & Activate Card"
            loadingLabel="Assigning..."
          />
        </form>
      </Modal>
    </div>
  );
};
