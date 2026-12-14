import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { api, extractErrorMessage } from '../../lib/api';
import { CustomerProfile, Payment } from '../../types';
import { LoadingSpinner, Modal, Pagination, StatCard, StatusBadge } from '../../components/ui/Components';

export const AdminPaymentsPage: React.FC = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    customer: '',
    amount_bdt: '',
    payment_method: 'BKASH',
    status: 'PAID',
    notes: '',
  });

  const { data: paymentsData, isLoading } = useQuery({
    queryKey: ['admin-payments', search, page],
    queryFn: async () => (await api.get('/payments/', { params: { search, page } })).data,
  });

  const { data: report } = useQuery({
    queryKey: ['revenue-report'],
    queryFn: async () => (await api.get('/payments/revenue_report/')).data,
  });

  const { data: customers } = useQuery({
    queryKey: ['customers-for-payment'],
    queryFn: async () => (await api.get('/customers/', { params: { page_size: 100 } })).data.results as CustomerProfile[],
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
      setForm({ customer: '', amount_bdt: '', payment_method: 'BKASH', status: 'PAID', notes: '' });
      qc.invalidateQueries({ queryKey: ['admin-payments'] });
      qc.invalidateQueries({ queryKey: ['revenue-report'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
    onError: (err) => setError(extractErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display text-[#111827]">Payments &amp; Revenue</h1>
          <p className="text-sm text-slate-500">Record payments, manage invoices, and monitor revenue reports</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3D2E] text-white text-sm font-bold hover:bg-[#165B44]"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" /> Record Payment
        </button>
      </div>

      {report && (
        <div className="grid sm:grid-cols-3 gap-4">
          <StatCard accent title="Total Collected Revenue" value={`৳${Number(report.total_revenue_bdt).toLocaleString()}`} />
          {(report.by_method || []).slice(0, 2).map((m: any) => (
            <StatCard
              key={m.payment_method}
              title={`${m.payment_method} Revenue`}
              value={`৳${Number(m.total || 0).toLocaleString()}`}
              subtitle={`${m.count} transactions`}
            />
          ))}
        </div>
      )}

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search reference or customer..."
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
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Amount (BDT)</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(paymentsData?.results || []).map((p: Payment) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#0F3D2E]">{p.payment_reference}</td>
                    <td className="px-4 py-3">{p.customer_name} ({p.customer_code})</td>
                    <td className="px-4 py-3 font-mono text-xs">{p.invoice_number || '—'}</td>
                    <td className="px-4 py-3 font-bold">৳{Number(p.amount_bdt).toLocaleString()}</td>
                    <td className="px-4 py-3">{p.payment_method}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                    <td className="px-4 py-3 text-xs text-slate-500">{new Date(p.created_at).toLocaleDateString()}</td>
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
            createPayment.mutate();
          }}
          className="space-y-4"
        >
          {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{error}</div>}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Customer *</label>
            <select required value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
              <option value="">Select customer...</option>
              {(customers || []).map((c) => (
                <option key={c.id} value={c.id}>{c.customer_code} — {c.user.full_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Amount (BDT) *</label>
            <input required type="number" value={form.amount_bdt} onChange={(e) => setForm({ ...form, amount_bdt: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Method</label>
              <select value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
                <option value="BKASH">bKash</option>
                <option value="NAGAD">Nagad</option>
                <option value="CARD">Card</option>
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
                <option value="PAID">Paid</option>
                <option value="PENDING">Pending</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
            <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <button type="submit" disabled={createPayment.isPending} className="w-full py-3 rounded-xl bg-[#0F3D2E] text-white font-bold text-sm">
            Record Payment &amp; Generate Invoice
          </button>
        </form>
      </Modal>
    </div>
  );
};
