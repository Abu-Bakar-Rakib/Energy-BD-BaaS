import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FileText } from 'lucide-react';
import { api } from '../../lib/api';
import { Invoice, PaginatedResponse, Payment } from '../../types';
import { EmptyState, LoadingSpinner, Modal, StatusBadge } from '../../components/ui/Components';

export const CustomerPaymentsPage: React.FC = () => {
  const [invoiceView, setInvoiceView] = useState<Invoice | null>(null);

  const { data: payments, isLoading } = useQuery({
    queryKey: ['customer-payments'],
    queryFn: async () => (await api.get<PaginatedResponse<Payment>>('/payments/')).data.results,
  });

  const { data: invoices } = useQuery({
    queryKey: ['customer-invoices'],
    queryFn: async () => (await api.get<PaginatedResponse<Invoice>>('/invoices/')).data.results,
  });

  if (isLoading) return <LoadingSpinner label="Loading payment history..." />;
  const paymentList = payments || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">
          Payments &amp; Invoices / পেমেন্ট রসিদ
        </h1>
        <p className="text-sm text-[#525252] mt-1">bKash, Nagad, card, and station receipts.</p>
      </div>

      {paymentList.length === 0 ? (
        <EmptyState
          title="No payments recorded yet"
          description="Your subscription payments and downloadable receipts will appear here after your first plan purchase."
          action={
            <Link
              to="/customer/plans"
              className="px-5 h-10 inline-flex items-center rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
            >
              View subscription plans
            </Link>
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F4F4F5] text-xs uppercase text-[#737373] border-b border-[#171717]/8">
                <tr>
                  <th className="px-4 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 font-medium">Plan / Notes</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {paymentList.map((p) => {
                  const inv = (invoices || []).find((i) => i.payment === p.id);
                  return (
                    <tr key={p.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3 font-mono text-xs">{p.payment_reference}</td>
                      <td className="px-4 py-3">{p.plan_name || p.notes}</td>
                      <td className="px-4 py-3 font-medium tabular-nums">
                        {Number(p.amount_bdt).toLocaleString()} BDT
                      </td>
                      <td className="px-4 py-3 text-xs">{p.payment_method}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-4 py-3">
                        {inv ? (
                          <button
                            type="button"
                            onClick={() => setInvoiceView(inv)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#0F3D2E] hover:underline"
                          >
                            <FileText className="w-3.5 h-3.5" /> {inv.invoice_number}
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={!!invoiceView}
        onClose={() => setInvoiceView(null)}
        title={`Invoice ${invoiceView?.invoice_number || ''}`}
      >
        {invoiceView && (
          <div className="space-y-4 text-sm">
            <div className="flex justify-between border-b border-[#171717]/8 pb-3">
              <div>
                <p className="font-semibold text-[#0F3D2E]">ENERGY BD LTD.</p>
                <p className="text-xs text-[#737373]">Dhaka, Bangladesh · 01400334960</p>
              </div>
              <StatusBadge status={invoiceView.status} />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <p>
                <span className="text-[#737373]">Customer:</span> {invoiceView.customer_name}
              </p>
              <p>
                <span className="text-[#737373]">Code:</span> {invoiceView.customer_code}
              </p>
              <p>
                <span className="text-[#737373]">Plan:</span> {invoiceView.plan_name || 'Service Fee'}
              </p>
              <p>
                <span className="text-[#737373]">Method:</span> {invoiceView.payment_method}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#F4F4F5] flex justify-between items-center font-medium">
              <span>Total Paid</span>
              <span className="text-lg text-[#0F3D2E] tabular-nums">
                {Number(invoiceView.total_bdt).toLocaleString()} BDT
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
