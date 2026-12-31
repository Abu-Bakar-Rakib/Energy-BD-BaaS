import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Check } from 'lucide-react';
import { api } from '../../lib/api';
import { PaginatedResponse, SubscriptionPlan } from '../../types';
import { EmptyState, LoadingSpinner } from '../../components/ui/Components';

export const PricingPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['public-plans-page'],
    queryFn: async () => (await api.get<PaginatedResponse<SubscriptionPlan>>('/plans/')).data.results,
  });

  const plans = data || [];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-12 space-y-8">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-[#0F3D2E]">Monthly Plan / মাসিক প্ল্যান</p>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717] mt-1">
          Monthly subscription plans
        </h1>
        <p className="text-base text-[#525252] mt-2">
          No battery deposits. Pay via bKash, Nagad, or cash and swap at any compatible station.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading plans..." />
      ) : plans.length === 0 ? (
        <EmptyState
          title="No subscription plans published"
          description="Admins can publish monthly subscription plans from the Operations Console."
          action={
            <Link to="/contact" className="h-10 px-4 inline-flex items-center rounded-lg bg-[#0F3D2E] text-white text-sm font-medium">
              Contact Energy BD
            </Link>
          }
        />
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-xl p-6 border flex flex-col justify-between ${
                plan.is_popular ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]' : 'bg-white border-[#171717]/10'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">{plan.name}</h3>
                  {plan.is_popular && <span className="text-xs font-medium text-[#A3E635]">Popular</span>}
                </div>
                <p className={`text-sm mt-1.5 ${plan.is_popular ? 'text-white/75' : 'text-[#525252]'}`}>
                  {plan.description}
                </p>
                <div className="my-6">
                  <span className="text-3xl font-medium tabular-nums">৳{Number(plan.price_bdt).toLocaleString()}</span>
                  <span className={`text-xs ${plan.is_popular ? 'text-white/70' : 'text-[#737373]'}`}> / {plan.duration_days} days</span>
                </div>
                <ul className="space-y-2.5 text-sm mb-8">
                  {(plan.features || []).map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check className={`w-4 h-4 shrink-0 mt-0.5 ${plan.is_popular ? 'text-[#A3E635]' : 'text-[#0F3D2E]'}`} strokeWidth={1.5} />
                      <span className={plan.is_popular ? 'text-white/90' : 'text-[#525252]'}>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/register"
                className={`w-full text-center min-h-[44px] inline-flex items-center justify-center rounded-lg font-medium text-sm transition-colors duration-150 ${
                  plan.is_popular ? 'bg-[#A3E635] text-[#0F3D2E]' : 'bg-[#171717] text-white'
                }`}
              >
                Subscribe
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
