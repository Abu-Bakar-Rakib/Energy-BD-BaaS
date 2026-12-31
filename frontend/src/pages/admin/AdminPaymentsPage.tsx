import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { api, extractErrorMessage, extractFieldErrors } from '../../lib/api';
import {
  CustomerProfile,
  PaginatedResponse,
  Payment,
  RevenueReportData,
} from '../../types';
import {
  EmptyState,
  FieldError,
  LoadingSpinner,
  Modal,
  Pagination,
  StatCard,
  StatusBadge,
  SubmitButton,
} from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

export const AdminPaymentsPage: React.FC = () => {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    customer: '',
    amount_bdt: '',
    payment_method: 'BKASH',
    status: 'PAID',
    notes: '',
  });

  const { data: paymentsData, isLoading } = useQuery({
    queryKey: ['admin-payments', search, page],
    queryFn: async () =>
      (await api.get<PaginatedResponse<Payment>>('/payments/', { params: { search, page } })).data,
  });

  const { data: report } = useQuery({
    queryKey: ['revenue-report'],
    queryFn: async () => (await api.get<RevenueReportData>('/payments/revenue_report/')).data,
  });

  const { data: customers } = useQuery({
    queryKey: ['customers-for-payment'],
    queryFn: async () =>
      (await api.get<PaginatedResponse<CustomerProfile>>('/customers/', { params: { page_size: 100 } })).data.results,
  });

  const createPayment = useMutation({
    mutationFn: async () =>
      api.post('/payments/', {
        customer: Number(form.customer),
        amount_bdt: form.amount_bdt,
        payment_method: form.payment_method,
        status: form.status,
        notes: form.notes,
      }),
    onSuccess: () => {
      setModalOpen(false);
      setError('');
      setFieldErrors({});
      setForm({ customer: '', amount_bdt: '', payment_method: 'BKASH', status: 'PAID', notes: '' });
      showToast('Payment recorded and invoice generated');
      qc.invalidateQueries({ queryKey: ['admin-payments'] });
      qc.invalidateQueries({ queryKey: ['revenue-report'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      setError(extractErrorMessage(err, 'Could not record payment.'));
    },
  });

  const payments = paymentsData?.results || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Payments &amp; revenue</h1>
          <p className="text-sm text-[#525252]">Record bKash, Nagad, or cash payments and view receipts</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError('');
            setFieldErrors({});
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" /> Record Payment
        </button>
      </div>

      {report && (
        <div className="grid sm:grid-cols-3 gap-4">
          <StatCard
            accent
            title="Total Collected Revenue"
            value={`${Number(report.total_revenue_bdt).toLocaleString()} BDT`}
          />
          {(report.by_method || []).slice(0, 2).map((m) => (
            <StatCard
              key={m.payment_method}
              title={`${m.payment_method} Revenue`}
              value={`${Number(m.total || 0).toLocaleString()} BDT`}
              subtitle={`${m.count} transactions`}
            />
          ))}
        </div>
      )}

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search reference or customer..."
          className="w-full pl-9 pr-4 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm"
        />
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading payments..." />
      ) : payments.length === 0 ? (
        <EmptyState
          title="No payments recorded yet"
          description="Customer subscription payments and manual station receipts will appear here."
          action={
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
            >
              Record Payment
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs font-medium text-[#737373] border-b border-[#171717]/8">
                <tr>
                  <th className="px-4 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Invoice</th>
                  <th className="px-4 py-3 font-medium">Amount (BDT)</th>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-mono text-xs font-medium text-[#0F3D2E]">
                      {p.payment_reference}
                    </td>
                    <td className="px-4 py-3">
                      {p.customer_name} <span className="font-mono text-xs text-[#737373]">({p.customer_code})</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{p.invoice_number || '—'}</td>
                    <td className="px-4 py-3 font-medium tabular-nums">
                      {Number(p.amount_bdt).toLocaleString()} BDT
                    </td>
                    <td className="px-4 py-3 text-xs">{p.payment_method}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#737373]">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} count={paymentsData?.count || 0} onPageChange={setPage} />
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Customer Payment">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError('');
            createPayment.mutate();
          }}
          noValidate
          className="space-y-4"
        >
          {error && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Customer *</label>
            <select
              required
              value={form.customer}
              onChange={(e) => setForm({ ...form, customer: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm bg-white"
            >
              <option value="">Select customer...</option>
              {(customers || []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.customer_code} — {c.user.full_name}
                </option>
              ))}
            </select>
            <FieldError message={fieldErrors.customer} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Amount (BDT) *</label>
            <input
              required
              type="number"
              value={form.amount_bdt}
              onChange={(e) => setForm({ ...form, amount_bdt: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm"
            />
            <FieldError message={fieldErrors.amount_bdt} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#525252] mb-1">Method</label>
              <select
                value={form.payment_method}
                onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm bg-white"
              >
                <option value="BKASH">bKash</option>
                <option value="NAGAD">Nagad</option>
                <option value="CARD">Card</option>
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525252] mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm bg-white"
              >
                <option value="PAID">Paid</option>
                <option value="PENDING">Pending</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Notes</label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm"
            />
          </div>
          <SubmitButton
            loading={createPayment.isPending}
            label="Record Payment & Generate Invoice"
            loadingLabel="Recording..."
          />
        </form>
      </Modal>
    </div>
  );
};
