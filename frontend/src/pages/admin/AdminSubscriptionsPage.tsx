import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus } from 'lucide-react';
import { api, extractErrorMessage } from '../../lib/api';
import { Subscription, SubscriptionPlan } from '../../types';
import { LoadingSpinner, Modal, StatusBadge } from '../../components/ui/Components';

export const AdminSubscriptionsPage: React.FC = () => {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'plans' | 'subscriptions'>('plans');
  const [planModal, setPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    price_bdt: '',
    duration_days: '30',
    swap_limit: '',
    is_popular: false,
    is_active: true,
  });

  const { data: plansData, isLoading: loadingPlans } = useQuery({
    queryKey: ['admin-plans'],
    queryFn: async () => (await api.get('/plans/')).data.results as SubscriptionPlan[],
  });

  const { data: subsData, isLoading: loadingSubs } = useQuery({
    queryKey: ['admin-subscriptions'],
    queryFn: async () => (await api.get('/subscriptions/')).data.results as Subscription[],
  });

  const savePlan = useMutation({
    mutationFn: async () => {
      const payload = {
        ...form,
        price_bdt: form.price_bdt,
        duration_days: Number(form.duration_days),
        swap_limit: form.swap_limit ? Number(form.swap_limit) : null,
      };
      if (editingPlan) {
        return (await api.patch(`/plans/${editingPlan.id}/`, payload)).data;
      }
      return (await api.post('/plans/', payload)).data;
    },
    onSuccess: () => {
      setPlanModal(false);
      setEditingPlan(null);
      setError('');
      qc.invalidateQueries({ queryKey: ['admin-plans'] });
    },
    onError: (err) => setError(extractErrorMessage(err)),
  });

  const openCreate = () => {
    setEditingPlan(null);
    setError('');
    setForm({ name: '', slug: '', description: '', price_bdt: '', duration_days: '30', swap_limit: '', is_popular: false, is_active: true });
    setPlanModal(true);
  };

  const openEdit = (p: SubscriptionPlan) => {
    setEditingPlan(p);
    setError('');
    setForm({
      name: p.name,
      slug: p.slug,
      description: p.description,
      price_bdt: p.price_bdt,
      duration_days: String(p.duration_days),
      swap_limit: p.swap_limit ? String(p.swap_limit) : '',
      is_popular: p.is_popular,
      is_active: p.is_active,
    });
    setPlanModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display text-[#111827]">Plans &amp; Subscriptions</h1>
          <p className="text-sm text-slate-500">Configure service plans and monitor customer subscriptions</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3D2E] text-white text-sm font-bold hover:bg-[#165B44]"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" /> Create Plan
        </button>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab('plans')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 ${tab === 'plans' ? 'border-[#0F3D2E] text-[#0F3D2E]' : 'border-transparent text-slate-500'}`}
        >
          Subscription Plans
        </button>
        <button
          onClick={() => setTab('subscriptions')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 ${tab === 'subscriptions' ? 'border-[#0F3D2E] text-[#0F3D2E]' : 'border-transparent text-slate-500'}`}
        >
          Customer Subscriptions
        </button>
      </div>

      {tab === 'plans' ? (
        loadingPlans ? (
          <LoadingSpinner />
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {(plansData || []).map((p) => (
              <div key={p.id} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-lg text-[#111827]">{p.name}</h3>
                    <p className="text-xs text-slate-500">{p.active_subscribers_count} active subscribers</p>
                  </div>
                  <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600">
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-2xl font-extrabold font-display text-[#0F3D2E]">
                  ৳{Number(p.price_bdt).toLocaleString()}
                  <span className="text-xs font-normal text-slate-500"> / {p.duration_days} days</span>
                </p>
                <p className="text-xs text-slate-600">{p.description}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span>Swap Limit: {p.swap_limit ?? 'Unlimited'}</span>
                  <StatusBadge status={p.is_active ? 'ACTIVE' : 'INACTIVE'} />
                </div>
              </div>
            ))}
          </div>
        )
      ) : loadingSubs ? (
        <LoadingSpinner />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Period</th>
                  <th className="px-4 py-3">Swaps Used</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(subsData || []).map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-semibold">{s.customer_name} ({s.customer_code})</td>
                    <td className="px-4 py-3">{s.plan_name}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{s.start_date} → {s.end_date}</td>
                    <td className="px-4 py-3">{s.swaps_used} / {s.swap_limit ?? '∞'}</td>
                    <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={planModal} onClose={() => setPlanModal(false)} title={editingPlan ? 'Edit Plan' : 'Create Subscription Plan'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            savePlan.mutate();
          }}
          className="space-y-4"
        >
          {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{error}</div>}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Plan Name *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Slug *</label>
            <input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description *</label>
            <textarea required rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Price (BDT) *</label>
              <input required type="number" value={form.price_bdt} onChange={(e) => setForm({ ...form, price_bdt: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (Days)</label>
              <input required type="number" value={form.duration_days} onChange={(e) => setForm({ ...form, duration_days: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Swap Limit</label>
              <input type="number" placeholder="Unlimited" value={form.swap_limit} onChange={(e) => setForm({ ...form, swap_limit: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
          </div>
          <button type="submit" disabled={savePlan.isPending} className="w-full py-3 rounded-xl bg-[#0F3D2E] text-white font-bold text-sm">
            {savePlan.isPending ? 'Saving...' : 'Save Plan'}
          </button>
        </form>
      </Modal>
    </div>
  );
};
