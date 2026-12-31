import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Search, ShieldCheck, X } from 'lucide-react';
import { api, extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { CustomerProfile, PaginatedResponse } from '../../types';
import {
  EmptyState,
  FieldError,
  LoadingSpinner,
  Modal,
  Pagination,
  StatusBadge,
  SubmitButton,
} from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

export const AdminVerificationPage: React.FC = () => {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState<'PENDING' | 'VERIFIED' | 'REJECTED' | ''>('PENDING');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [verifyTarget, setVerifyTarget] = useState<CustomerProfile | null>(null);
  const [cardNumber, setCardNumber] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customer-verification', statusFilter, search, page],
    queryFn: async () =>
      (
        await api.get<PaginatedResponse<CustomerProfile>>('/customers/', {
          params: {
            verification_status: statusFilter || undefined,
            search,
            page,
          },
        })
      ).data,
  });

  const verifyMut = useMutation({
    mutationFn: async () =>
      (
        await api.post(`/customers/${verifyTarget?.id}/verify/`, {
          card_number: cardNumber || undefined,
        })
      ).data,
    onSuccess: () => {
      setVerifyTarget(null);
      setCardNumber('');
      setError('');
      setFieldErrors({});
      showToast('Customer verified and membership card issued');
      qc.invalidateQueries({ queryKey: ['admin-customer-verification'] });
      qc.invalidateQueries({ queryKey: ['pending-verifications-count'] });
      qc.invalidateQueries({ queryKey: ['admin-customers'] });
      qc.invalidateQueries({ queryKey: ['admin-cards'] });
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      setError(extractErrorMessage(err, 'Verification failed'));
    },
  });

  const rejectMut = useMutation({
    mutationFn: async (id: number) =>
      api.post(`/customers/${id}/reject/`, { reason: 'Incomplete or invalid verification details.' }),
    onSuccess: () => {
      showToast('Customer verification rejected');
      qc.invalidateQueries({ queryKey: ['admin-customer-verification'] });
      qc.invalidateQueries({ queryKey: ['pending-verifications-count'] });
      qc.invalidateQueries({ queryKey: ['admin-customers'] });
    },
    onError: (err) => showToast(extractErrorMessage(err), 'error'),
  });

  const tabs: { label: string; value: 'PENDING' | 'VERIFIED' | 'REJECTED' | '' }[] = [
    { label: 'Pending', value: 'PENDING' },
    { label: 'Verified', value: 'VERIFIED' },
    { label: 'Rejected', value: 'REJECTED' },
    { label: 'All', value: '' },
  ];

  const rows = data?.results || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Customer verification</h1>
        <p className="text-sm text-[#525252] mt-0.5">
          Verify newly registered drivers and issue their Energy BD membership card
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-[#F4F4F5] border border-[#171717]/8 w-fit">
          {tabs.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => {
                setStatusFilter(t.value);
                setPage(1);
              }}
              className={`px-3.5 h-8 rounded-lg text-xs font-medium transition-colors duration-150 ${
                statusFilter === t.value
                  ? 'bg-white text-[#171717] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, code, phone..."
            className="w-full pl-9 pr-4 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading verification queue..." />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No customers in this queue"
          description="New customer registrations waiting for ID verification will appear here."
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs font-medium text-[#737373] border-b border-[#171717]/8">
                <tr>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Customer</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Contact</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">NID &amp; Vehicle</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Card</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Verification</th>
                  <th className="px-4 py-3 font-medium text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {rows.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#171717]">{c.user.full_name}</p>
                      <p className="font-mono text-xs text-[#737373]">{c.customer_code}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#525252]">
                      <p>{c.user.email}</p>
                      <p className="font-mono text-[#737373]">{c.user.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#525252]">
                      <p className="font-mono">{c.nid_number || 'No NID'}</p>
                      <p className="text-[#737373]">{c.vehicle_type}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {c.active_card ? (
                        c.active_card.card_number
                      ) : (
                        <span className="text-[#92400E]">Pending issue</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.verification_status || 'PENDING'} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                      {c.verification_status !== 'VERIFIED' && (
                        <button
                          type="button"
                          onClick={() => {
                            setError('');
                            setFieldErrors({});
                            setCardNumber('');
                            setVerifyTarget(c);
                          }}
                          className="inline-flex items-center gap-1 px-3 h-8 rounded-lg bg-[#0F3D2E] text-white text-xs font-medium hover:bg-[#165B44]"
                        >
                          <Check className="w-3.5 h-3.5 text-[#A3E635]" strokeWidth={1.5} /> Verify &amp; issue card
                        </button>
                      )}
                      {c.verification_status === 'PENDING' && (
                        <button
                          type="button"
                          disabled={rejectMut.isPending}
                          onClick={() => rejectMut.mutate(c.id)}
                          className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-[#171717]/10 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                        >
                          <X className="w-3.5 h-3.5" strokeWidth={1.5} /> Reject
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

      <Modal
        open={!!verifyTarget}
        onClose={() => setVerifyTarget(null)}
        title={`Verify ${verifyTarget?.user.full_name || ''}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError('');
            verifyMut.mutate();
          }}
          noValidate
          className="space-y-4"
        >
          {error && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
              {error}
            </div>
          )}
          <div className="p-3.5 rounded-lg bg-[#FAFAFA] border border-[#171717]/8 text-xs space-y-1 text-[#525252]">
            <p>
              <span className="text-[#737373]">Customer:</span>{' '}
              <strong className="font-mono text-[#171717]">{verifyTarget?.customer_code}</strong>
            </p>
            <p>
              <span className="text-[#737373]">NID:</span>{' '}
              <span className="font-mono">{verifyTarget?.nid_number || 'Not provided'}</span>
            </p>
            <p>
              <span className="text-[#737373]">Vehicle:</span> {verifyTarget?.vehicle_type}
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">
              Membership card number (leave blank to auto-generate)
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
            loading={verifyMut.isPending}
            label="Verify customer & activate card"
            loadingLabel="Verifying..."
          />
          <div className="hidden">
            <ShieldCheck />
          </div>
        </form>
      </Modal>
    </div>
  );
};
