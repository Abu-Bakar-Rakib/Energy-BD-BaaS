import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit2, Plus } from 'lucide-react';
import { api, extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { PaginatedResponse, Subscription, SubscriptionPlan } from '../../types';
import { EmptyState, LoadingSpinner, StatusBadge } from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';
import { AdminSubscriptionModal, PlanFormState } from './AdminSubscriptionModal';

export const AdminSubscriptionsPage: React.FC = () => {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [tab, setTab] = useState<'plans' | 'subscriptions'>('plans');
  const [planModal, setPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState<PlanFormState>({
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
    queryFn: async () =>
      (await api.get<PaginatedResponse<SubscriptionPlan>>('/plans/')).data.results,
  });

  const { data: subsData, isLoading: loadingSubs } = useQuery({
    queryKey: ['admin-subscriptions'],
    queryFn: async () =>
      (await api.get<PaginatedResponse<Subscription>>('/subscriptions/')).data.results,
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
      setFieldErrors({});
      showToast(editingPlan ? 'Subscription plan updated' : 'Subscription plan created');
      qc.invalidateQueries({ queryKey: ['admin-plans'] });
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      setError(extractErrorMessage(err, 'Could not save subscription plan.'));
    },
  });

  const openCreate = () => {
    setEditingPlan(null);
    setError('');
    setFieldErrors({});
    setForm({
      name: '',
      slug: '',
      description: '',
      price_bdt: '',
      duration_days: '30',
      swap_limit: '',
      is_popular: false,
      is_active: true,
    });
    setPlanModal(true);
  };

  const openEdit = (p: SubscriptionPlan) => {
    setEditingPlan(p);
    setError('');
    setFieldErrors({});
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

  const plans = plansData || [];
  const subs = subsData || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Plans &amp; subscriptions</h1>
          <p className="text-sm text-[#525252]">Configure BDT service plans and monitor active subscribers</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
        >
          <Plus className="w-4 h-4 text-[#A3E635]" /> Create Plan
        </button>
      </div>

      <div className="flex gap-2 border-b border-[#171717]/10">
        <button
          type="button"
          onClick={() => setTab('plans')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === 'plans' ? 'border-[#0F3D2E] text-[#0F3D2E]' : 'border-transparent text-[#525252]'
          }`}
        >
          Subscription Plans
        </button>
        <button
          type="button"
          onClick={() => setTab('subscriptions')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === 'subscriptions' ? 'border-[#0F3D2E] text-[#0F3D2E]' : 'border-transparent text-[#525252]'
          }`}
        >
          Customer Subscriptions
        </button>
      </div>

      {tab === 'plans' ? (
        loadingPlans ? (
          <LoadingSpinner label="Loading plans..." />
        ) : plans.length === 0 ? (
          <EmptyState
            title="No subscription plans yet"
            description="Create a monthly Easybike or fleet plan so drivers can subscribe."
            action={
              <button
                type="button"
                onClick={openCreate}
                className="px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
              >
                Create Plan
              </button>
            }
          />
        ) : (
          <div className="grid md:grid-cols-3 gap-5">
            {plans.map((p) => (
              <div key={p.id} className="bg-white rounded-xl p-6 border border-[#171717]/10 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-base text-[#171717]">{p.name}</h3>
                    <p className="text-xs text-[#737373]">{p.active_subscribers_count} active subscribers</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="p-1.5 rounded-lg hover:bg-[#F4F4F5] text-[#525252]"
                    title="Edit plan"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-2xl font-semibold text-[#0F3D2E] tabular-nums">
                  {Number(p.price_bdt).toLocaleString()} BDT
                  <span className="text-xs font-normal text-[#737373]"> / {p.duration_days} days</span>
                </p>
                <p className="text-xs text-[#525252]">{p.description}</p>
                <div className="flex items-center justify-between pt-3 border-t border-[#171717]/8 text-xs">
                  <span>Swap Limit: {p.swap_limit ?? 'Unlimited'}</span>
                  <StatusBadge status={p.is_active ? 'ACTIVE' : 'INACTIVE'} />
                </div>
              </div>
            ))}
          </div>
        )
      ) : loadingSubs ? (
        <LoadingSpinner label="Loading customer subscriptions..." />
      ) : subs.length === 0 ? (
        <EmptyState
          title="No customer subscriptions yet"
          description="Active and past driver subscriptions will appear here once customers subscribe."
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs font-medium text-[#737373] border-b border-[#171717]/8">
                <tr>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Period</th>
                  <th className="px-4 py-3 font-medium">Swaps Used</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {subs.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-medium text-[#171717]">
                      {s.customer_name} <span className="font-mono text-xs text-[#737373]">({s.customer_code})</span>
                    </td>
                    <td className="px-4 py-3">{s.plan_name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#525252]">
                      {s.start_date} to {s.end_date}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums">
                      {s.swaps_used} / {s.swap_limit ?? 'Unlimited'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={s.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AdminSubscriptionModal
        open={planModal}
        editingPlan={editingPlan}
        onClose={() => setPlanModal(false)}
        form={form}
        setForm={setForm}
        error={error}
        fieldErrors={fieldErrors}
        loading={savePlan.isPending}
        onSubmit={() => {
          setError('');
          savePlan.mutate();
        }}
      />
    </div>
  );
};
