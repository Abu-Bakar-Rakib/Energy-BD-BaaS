import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { api, extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { PaginatedResponse, Subscription, SubscriptionPlan } from '../../types';
import { EmptyState, FieldError, LoadingSpinner, Modal, SubmitButton } from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

export const CustomerPlansPage: React.FC = () => {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('BKASH');
  const [modalError, setModalError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const { data: plansData, isLoading: loadingPlans } = useQuery({
    queryKey: ['plans'],
    queryFn: async () => (await api.get<PaginatedResponse<SubscriptionPlan>>('/plans/')).data.results,
  });

  const { data: subsData, isLoading: loadingSubs } = useQuery({
    queryKey: ['my-subscriptions'],
    queryFn: async () => (await api.get<PaginatedResponse<Subscription>>('/subscriptions/')).data.results,
  });

  const subscribeMut = useMutation({
    mutationFn: async (planId: number) =>
      (await api.post('/subscriptions/subscribe/', { plan_id: planId, payment_method: paymentMethod })).data,
    onSuccess: () => {
      setSelectedPlan(null);
      setModalError('');
      setFieldErrors({});
      showToast('Subscription activated successfully');
      qc.invalidateQueries({ queryKey: ['my-subscriptions'] });
      qc.invalidateQueries({ queryKey: ['customer-dashboard'] });
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      setModalError(extractErrorMessage(err, 'Payment could not be completed.'));
    },
  });

  const renewMut = useMutation({
    mutationFn: async (subId: number) =>
      (await api.post(`/subscriptions/${subId}/renew/`, { payment_method: 'BKASH' })).data,
    onSuccess: () => {
      showToast('Subscription renewed');
      qc.invalidateQueries({ queryKey: ['my-subscriptions'] });
      qc.invalidateQueries({ queryKey: ['customer-dashboard'] });
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Could not renew subscription.'), 'error');
    },
  });

  if (loadingPlans || loadingSubs) return <LoadingSpinner label="Loading subscription plans..." />;

  const plans = plansData || [];
  const activeSub = (subsData || []).find((s) => s.status === 'ACTIVE');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">
          Plans &amp; Renewal / মাসিক প্ল্যান
        </h1>
        <p className="text-sm text-[#525252] mt-1">
          Pay via bKash, Nagad, card, or cash at station.
        </p>
      </div>

      {activeSub ? (
        <div className="bg-[#0F3D2E] text-white rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#08241B]">
          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-[#A3E635]">
              Current active plan
            </span>
            <h2 className="text-xl font-semibold mt-1">{activeSub.plan_name}</h2>
            <p className="text-sm text-white/80 mt-1">
              Valid: {activeSub.start_date} to {activeSub.end_date} · Swaps used: {activeSub.swaps_used}
              {activeSub.swap_limit ? ` / ${activeSub.swap_limit}` : ' (Unlimited)'}
            </p>
          </div>
          <button
            type="button"
            disabled={renewMut.isPending}
            onClick={() => renewMut.mutate(activeSub.id)}
            className="px-5 min-h-[44px] rounded-xl bg-[#A3E635] text-[#0F3D2E] font-medium text-sm hover:bg-[#84CC16] disabled:opacity-50 inline-flex items-center justify-center gap-2 shrink-0"
          >
            {renewMut.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{renewMut.isPending ? 'Renewing...' : 'Renew Current Plan'}</span>
          </button>
        </div>
      ) : (
        <div className="rounded-xl p-4 bg-[#FFFBEB] border border-[#D97706]/25 text-[#92400E] text-sm">
          You have no active subscription. Pick a monthly plan below to start swapping batteries.
        </div>
      )}

      {plans.length === 0 ? (
        <EmptyState
          title="No subscription plans available"
          description="Plans are currently being updated by our operations team. Check back shortly."
        />
      ) : (
        <div className="grid md:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="bg-white rounded-xl p-6 border border-[#171717]/10 flex flex-col justify-between space-y-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-[#171717]">{plan.name}</h3>
                  {plan.is_popular && (
                    <span className="px-2.5 py-0.5 rounded-md bg-[#E6F4EF] text-[#0F3D2E] text-xs font-medium">
                      Popular
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#525252] mt-1">{plan.description}</p>
                <p className="text-3xl font-semibold text-[#0F3D2E] my-4 tabular-nums">
                  {Number(plan.price_bdt).toLocaleString()} BDT
                  <span className="text-xs font-normal text-[#737373]"> / {plan.duration_days} days</span>
                </p>
                <ul className="space-y-2 text-xs text-[#525252]">
                  {(plan.features || []).map((f, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#0F3D2E] shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => {
                  setModalError('');
                  setFieldErrors({});
                  setSelectedPlan(plan);
                }}
                className="w-full min-h-[44px] rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
              >
                {activeSub?.plan === plan.id ? 'Re-Subscribe' : 'Select Plan'}
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!selectedPlan}
        onClose={() => setSelectedPlan(null)}
        title={`Subscribe to ${selectedPlan?.name || ''}`}
      >
        {selectedPlan && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setModalError('');
              subscribeMut.mutate(selectedPlan.id);
            }}
            className="space-y-4"
          >
            {modalError && (
              <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
                {modalError}
              </div>
            )}
            <p className="text-sm text-[#525252]">
              Total payable:{' '}
              <strong className="text-[#0F3D2E]">
                {Number(selectedPlan.price_bdt).toLocaleString()} BDT
              </strong>{' '}
              for {selectedPlan.duration_days} days.
            </p>
            <div>
              <label className="block text-xs font-medium text-[#525252] mb-1">
                Payment method (bKash / Nagad / Cash)
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm bg-white"
              >
                <option value="BKASH">bKash</option>
                <option value="NAGAD">Nagad</option>
                <option value="CARD">Debit / Credit Card</option>
                <option value="CASH">Cash at Station</option>
              </select>
              <FieldError message={fieldErrors.payment_method} />
            </div>
            <SubmitButton
              loading={subscribeMut.isPending}
              label="Confirm & Activate Plan"
              loadingLabel="Processing payment..."
            />
          </form>
        )}
      </Modal>
    </div>
  );
};
