import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCircle2, CreditCard, FileText, HelpCircle, Phone, Repeat } from 'lucide-react';
import { api, extractErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Invoice, Notification, Payment, Station, Subscription, SubscriptionPlan, SwapTransaction } from '../../types';
import { LoadingSpinner, Modal, StatusBadge } from '../../components/ui/Components';
import { StationMap } from '../../components/StationMap';

export const CustomerPlansPage: React.FC = () => {
  const qc = useQueryClient();
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('BKASH');
  const [feedback, setFeedback] = useState('');

  const { data: plansData, isLoading: loadingPlans } = useQuery({
    queryKey: ['plans'],
    queryFn: async () => (await api.get('/plans/')).data.results as SubscriptionPlan[],
  });

  const { data: subsData, isLoading: loadingSubs } = useQuery({
    queryKey: ['my-subscriptions'],
    queryFn: async () => (await api.get('/subscriptions/')).data.results as Subscription[],
  });

  const subscribeMut = useMutation({
    mutationFn: async (planId: number) =>
      (await api.post('/subscriptions/subscribe/', { plan_id: planId, payment_method: paymentMethod })).data,
    onSuccess: () => {
      setSelectedPlan(null);
      setFeedback('Subscription activated successfully!');
      qc.invalidateQueries({ queryKey: ['my-subscriptions'] });
      qc.invalidateQueries({ queryKey: ['customer-dashboard'] });
    },
    onError: (err) => setFeedback(extractErrorMessage(err)),
  });

  const renewMut = useMutation({
    mutationFn: async (subId: number) =>
      (await api.post(`/subscriptions/${subId}/renew/`, { payment_method: 'BKASH' })).data,
    onSuccess: () => {
      setFeedback('Subscription renewed successfully!');
      qc.invalidateQueries({ queryKey: ['my-subscriptions'] });
      qc.invalidateQueries({ queryKey: ['customer-dashboard'] });
    },
  });

  if (loadingPlans || loadingSubs) return <LoadingSpinner />;

  const activeSub = (subsData || []).find((s) => s.status === 'ACTIVE');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold font-display text-[#111827]">Subscription Plans &amp; Renewal</h1>

      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          {feedback}
        </div>
      )}

      {activeSub && (
        <div className="bg-[#0F3D2E] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#A3E635]">Current Active Plan</span>
            <h3 className="text-xl font-bold mt-1">{activeSub.plan_name}</h3>
            <p className="text-sm text-emerald-100/80">
              Valid: {activeSub.start_date} to {activeSub.end_date} • Swaps used: {activeSub.swaps_used}
              {activeSub.swap_limit ? ` / ${activeSub.swap_limit}` : ' (Unlimited)'}
            </p>
          </div>
          <button
            disabled={renewMut.isPending}
            onClick={() => renewMut.mutate(activeSub.id)}
            className="px-5 py-2.5 rounded-xl bg-[#A3E635] text-[#0F3D2E] font-bold text-sm hover:bg-[#84CC16] shrink-0"
          >
            {renewMut.isPending ? 'Renewing...' : 'Renew Current Plan'}
          </button>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {(plansData || []).map((plan) => (
          <div key={plan.id} className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#111827]">{plan.name}</h3>
                {plan.is_popular && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#A3E635] text-[#0F3D2E] text-xs font-bold">Popular</span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">{plan.description}</p>
              <p className="text-3xl font-extrabold font-display text-[#0F3D2E] my-4">
                ৳{Number(plan.price_bdt).toLocaleString()}
                <span className="text-xs font-normal text-slate-500"> / {plan.duration_days} days</span>
              </p>
              <ul className="space-y-2 text-xs text-slate-600">
                {(plan.features || []).map((f, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0F3D2E]" /> {f}
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => setSelectedPlan(plan)}
              className="w-full py-2.5 rounded-xl bg-[#0F3D2E] text-white text-sm font-semibold hover:bg-[#165B44]"
            >
              {activeSub?.plan === plan.id ? 'Re-Subscribe' : 'Select Plan'}
            </button>
          </div>
        ))}
      </div>

      <Modal open={!!selectedPlan} onClose={() => setSelectedPlan(null)} title={`Subscribe to ${selectedPlan?.name}`}>
        {selectedPlan && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Total payable: <strong className="text-[#0F3D2E]">৳{Number(selectedPlan.price_bdt).toLocaleString()}</strong> for {selectedPlan.duration_days} days.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              >
                <option value="BKASH">bKash</option>
                <option value="NAGAD">Nagad</option>
                <option value="CARD">Debit / Credit Card</option>
                <option value="CASH">Cash at Station</option>
              </select>
            </div>
            <button
              disabled={subscribeMut.isPending}
              onClick={() => subscribeMut.mutate(selectedPlan.id)}
              className="w-full py-3 rounded-xl bg-[#0F3D2E] text-white font-bold text-sm hover:bg-[#165B44]"
            >
              {subscribeMut.isPending ? 'Processing Payment...' : 'Confirm & Activate Subscription'}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export const CustomerStationsPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['customer-stations'],
    queryFn: async () => (await api.get('/stations/')).data.results as Station[],
  });

  if (isLoading) return <LoadingSpinner />;
  const stations = data || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold font-display text-[#111827]">Nearby Swapping Stations</h1>
      <StationMap stations={stations} height="420px" />
      <div className="grid md:grid-cols-2 gap-4">
        {stations.map((s) => (
          <div key={s.id} className="bg-white rounded-2xl p-5 border border-slate-200 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#65A30D]">{s.code}</span>
                <StatusBadge status={s.status} />
              </div>
              <h3 className="font-bold text-[#111827]">{s.name}</h3>
              <p className="text-xs text-slate-600">{s.address}</p>
              <p className="text-xs text-slate-500">{s.operating_hours} • {s.phone}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-2xl font-extrabold text-[#0F3D2E]">{s.available_batteries_count}</p>
              <p className="text-[11px] text-slate-500">Available</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CustomerSwapsPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['customer-swaps'],
    queryFn: async () => (await api.get('/swaps/')).data.results as SwapTransaction[],
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold font-display text-[#111827]">Swap Transaction History</h1>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Transaction</th>
                <th className="px-4 py-3">Station</th>
                <th className="px-4 py-3">Returned Battery</th>
                <th className="px-4 py-3">Issued Battery</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date &amp; Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data || []).map((sw) => (
                <tr key={sw.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-semibold text-xs">{sw.transaction_code}</td>
                  <td className="px-4 py-3">{sw.station_name}</td>
                  <td className="px-4 py-3 text-slate-600">{sw.returned_battery_code || 'Initial Issue'}</td>
                  <td className="px-4 py-3 font-semibold text-[#0F3D2E]">{sw.issued_battery_code}</td>
                  <td className="px-4 py-3"><StatusBadge status={sw.status} /></td>
                  <td className="px-4 py-3 text-xs text-slate-500">{new Date(sw.swap_time).toLocaleString()}</td>
                </tr>
              ))}
              {(data || []).length === 0 && (
                <tr><td colSpan={6} className="text-center py-8 text-slate-500">No swap transactions found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const CustomerPaymentsPage: React.FC = () => {
  const [invoiceView, setInvoiceView] = useState<Invoice | null>(null);
  const { data: payments, isLoading } = useQuery({
    queryKey: ['customer-payments'],
    queryFn: async () => (await api.get('/payments/')).data.results as Payment[],
  });
  const { data: invoices } = useQuery({
    queryKey: ['customer-invoices'],
    queryFn: async () => (await api.get('/invoices/')).data.results as Invoice[],
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold font-display text-[#111827]">Payments &amp; Invoices</h1>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 font-bold text-[#111827]">Payment History</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Plan / Notes</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(payments || []).map((p) => {
                const inv = (invoices || []).find((i) => i.payment === p.id);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold">{p.payment_reference}</td>
                    <td className="px-4 py-3">{p.plan_name || p.notes}</td>
                    <td className="px-4 py-3 font-bold">৳{Number(p.amount_bdt).toLocaleString()}</td>
                    <td className="px-4 py-3">{p.payment_method}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                    <td className="px-4 py-3">
                      {inv ? (
                        <button
                          onClick={() => setInvoiceView(inv)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0F3D2E] hover:underline"
                        >
                          <FileText className="w-3.5 h-3.5" /> {inv.invoice_number}
                        </button>
                      ) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={!!invoiceView} onClose={() => setInvoiceView(null)} title={`Invoice ${invoiceView?.invoice_number}`}>
        {invoiceView && (
          <div className="space-y-4 text-sm">
            <div className="flex justify-between border-b pb-3">
              <div>
                <p className="font-extrabold text-[#0F3D2E]">ENERGY BD LTD.</p>
                <p className="text-xs text-slate-500">Motijheel, Dhaka 1000</p>
              </div>
              <StatusBadge status={invoiceView.status} />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <p><span className="text-slate-400">Customer:</span> {invoiceView.customer_name}</p>
              <p><span className="text-slate-400">Code:</span> {invoiceView.customer_code}</p>
              <p><span className="text-slate-400">Plan:</span> {invoiceView.plan_name || 'Service Fee'}</p>
              <p><span className="text-slate-400">Method:</span> {invoiceView.payment_method}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 flex justify-between items-center font-bold">
              <span>Total Paid</span>
              <span className="text-lg text-[#0F3D2E]">৳{Number(invoiceView.total_bdt).toLocaleString()}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export const CustomerNotificationsPage: React.FC = () => {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get('/notifications/')).data.results as Notification[],
  });

  const markRead = useMutation({
    mutationFn: async (id: number) => api.post(`/notifications/${id}/mark_read/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAll = useMutation({
    mutationFn: async () => api.post('/notifications/mark_all_read/'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold font-display text-[#111827]">Notifications</h1>
        <button
          onClick={() => markAll.mutate()}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold hover:bg-slate-50"
        >
          Mark All as Read
        </button>
      </div>
      <div className="space-y-3">
        {(data || []).map((n) => (
          <div
            key={n.id}
            className={`p-4 rounded-2xl border flex items-start justify-between gap-4 ${
              n.is_read ? 'bg-white border-slate-200' : 'bg-[#E6F4EF]/60 border-[#0F3D2E]/30'
            }`}
          >
            <div className="flex items-start gap-3">
              <Bell className={`w-5 h-5 mt-0.5 ${n.is_read ? 'text-slate-400' : 'text-[#0F3D2E]'}`} />
              <div>
                <h4 className="font-bold text-sm text-[#111827]">{n.title}</h4>
                <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                <p className="text-[11px] text-slate-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
              </div>
            </div>
            {!n.is_read && (
              <button
                onClick={() => markRead.mutate(n.id)}
                className="text-xs font-bold text-[#0F3D2E] hover:underline shrink-0"
              >
                Mark Read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const CustomerSupportPage: React.FC = () => (
  <div className="space-y-6">
    <h1 className="text-2xl font-extrabold font-display text-[#111827]">Swapping Guide &amp; Support</h1>
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <h3 className="font-bold text-lg text-[#0F3D2E] flex items-center gap-2">
          <Repeat className="w-5 h-5" /> How to Use the Swapping Service
        </h3>
        <ol className="list-decimal list-inside space-y-2.5 text-sm text-slate-600">
          <li>Ensure your subscription plan is <strong>ACTIVE</strong> and your membership card is not blocked.</li>
          <li>Check nearby active stations in the <strong>Nearby Stations</strong> tab for available battery inventory.</li>
          <li>Visit the station and present your Energy BD Membership Card to the station operator.</li>
          <li>Hand over your depleted battery; the operator will verify compatibility and issue a fully charged battery.</li>
          <li>Verify your new swap receipt in the <strong>Swap History</strong> tab.</li>
        </ol>
      </div>
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <h3 className="font-bold text-lg text-[#0F3D2E] flex items-center gap-2">
          <HelpCircle className="w-5 h-5" /> Customer Support
        </h3>
        <p className="text-sm text-slate-600">
          Need assistance with your membership card, billing, or station availability? Reach our support desk 7 days a week.
        </p>
        <div className="space-y-2 text-sm font-medium text-slate-700">
          <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#0F3D2E]" /> Hotline: +880 1711-000100</p>
          <p className="flex items-center gap-2"><CreditCard className="w-4 h-4 text-[#0F3D2E]" /> Billing: billing@energybd.com</p>
        </div>
      </div>
    </div>
  </div>
);

export const CustomerProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
    address: '',
    city: 'Dhaka',
    vehicle_type: 'Electric Three-Wheeler (Easybike)',
  });
  const [saved, setSaved] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.patch('/auth/me/', form);
    await refreshUser();
    setSaved('Profile updated successfully.');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-extrabold font-display text-[#111827]">Account Settings</h1>
      {saved && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-sm font-medium">{saved}</div>}
      <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">First Name</label>
            <input
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name</label>
            <input
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            placeholder="Street / Area"
          />
        </div>
        <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#0F3D2E] text-white text-sm font-bold hover:bg-[#165B44]">
          Save Changes
        </button>
      </form>
    </div>
  );
};
