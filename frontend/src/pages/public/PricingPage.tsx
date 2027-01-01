import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Check } from 'lucide-react';
import { api } from '../../lib/api';
import { formatSwapQuota, getHonestPlanCopy } from '../../lib/planCopy';
import { useLanguage } from '../../context/LanguageContext';
import { PaginatedResponse, Station, SubscriptionPlan } from '../../types';
import { EmptyState, LoadingSpinner } from '../../components/ui/Components';

export const PricingPage: React.FC = () => {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['public-plans-page'],
    queryFn: async () => (await api.get<PaginatedResponse<SubscriptionPlan>>('/plans/')).data.results,
  });

  const { data: stationsData } = useQuery({
    queryKey: ['public-stations'],
    queryFn: async () => (await api.get<PaginatedResponse<Station>>('/stations/')).data.results,
  });

  const plans = data || [];
  const hasActiveStations = (stationsData || []).some((s) => s.status === 'ACTIVE');

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-12 space-y-8">
      <div className="max-w-2xl space-y-2.5">
        <p className="text-sm font-medium text-[#0F3D2E]">
          {isBn ? 'মাসিক প্ল্যান' : 'Monthly plans'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#171717]">
          {isBn ? 'স্বচ্ছ মাসিক মূল্য (টাকায়)' : 'Monthly subscription plans'}
        </h1>
        <p className="text-base text-[#262626] text-pretty">
          {isBn
            ? 'ব্যাটারি না কিনেই মাসিক প্ল্যানে চলুন — গ্যারেজে চার্জ দিতে রাতভর অপেক্ষা, এখানে মাত্র ২ মিনিটে ব্যাটারি\u00A0বদল।'
            : 'Subscribe monthly with no battery purchase — garage charge takes all night; swapping takes 2 minutes.'}
        </p>
        <p className="text-sm text-[#404040]">
          {isBn
            ? 'bKash, Nagad বা স্টেশনে নগদ পেমেন্ট করুন।'
            : 'Pay in BDT via bKash, Nagad, or cash at authorized hubs.'}
          {!hasActiveStations && (
            <span className="ml-2 font-medium text-[#0F3D2E]">
              {isBn ? '· ঢাকায় শিগগিরই আসছে' : '· Launching soon in Dhaka'}
            </span>
          )}
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner label={isBn ? 'প্ল্যান লোড হচ্ছে...' : 'Loading plans...'} />
      ) : isError ? (
        <EmptyState
          compact
          headingAs="h2"
          title={isBn ? 'প্ল্যান লোড করা যায়নি' : 'Could not load subscription plans'}
          description={isBn ? 'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।' : 'Please check your connection and try again.'}
          action={
            <button
              type="button"
              onClick={() => refetch()}
              className="min-h-[44px] px-5 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
            >
              {isBn ? 'আবার চেষ্টা করুন' : 'Retry'}
            </button>
          }
        />
      ) : plans.length === 0 ? (
        <EmptyState
          compact
          headingAs="h2"
          title={isBn ? 'এখনো কোনো প্ল্যান প্রকাশিত হয়নি' : 'No subscription plans published'}
          description={isBn ? 'সাহায্যের জন্য আমাদের সাথে যোগাযোগ করুন।' : 'Check back soon or contact support.'}
          action={
            <Link to="/contact" className="min-h-[44px] px-4 inline-flex items-center rounded-lg bg-[#0F3D2E] text-white text-sm font-medium">
              {isBn ? 'যোগাযোগ করুন' : 'Contact Energy BD'}
            </Link>
          }
        />
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const info = getHonestPlanCopy(plan, isBn, hasActiveStations);
            const isHighlighted = plan.slug === 'easybike-pro';
            return (
              <div
                key={plan.id}
                className={`rounded-xl p-6 border flex flex-col justify-between ${
                  isHighlighted ? 'bg-[#0F3D2E] text-white border-[#0F3D2E] dark-surface' : 'bg-white text-[#171717] border-[#171717]/15'
                }`}
              >
                <div>
                  <h2 className="text-lg font-medium">{plan.name}</h2>
                  <p className={`text-sm mt-1.5 text-pretty ${isHighlighted ? 'text-[#E5E5E5]' : 'text-[#404040]'}`}>
                    {info.desc}
                  </p>
                  <div className="my-5">
                    <span className="text-3xl font-semibold tabular-nums">
                      ৳{Number(plan.price_bdt).toLocaleString('en-BD')}
                    </span>
                    <span className={`text-xs ${isHighlighted ? 'text-[#E5E5E5]' : 'text-[#404040]'}`}>
                      {' '}/ {plan.duration_days} {isBn ? 'দিন' : 'days'}
                    </span>
                    <p className={`text-xs mt-1 font-mono ${isHighlighted ? 'text-[#D9F99D]' : 'text-[#0F3D2E]'}`}>
                      {formatSwapQuota(plan.swap_limit, isBn)}
                      {info.voltages ? ` · ${info.voltages}` : ''}
                    </p>
                  </div>
                  <ul className="space-y-2.5 text-sm mb-8">
                    {info.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className={`w-4 h-4 shrink-0 mt-0.5 ${isHighlighted ? 'text-[#A3E635]' : 'text-[#0F3D2E]'}`} strokeWidth={1.75} />
                        <span className={isHighlighted ? 'text-white' : 'text-[#262626]'}>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <Link
                    to={`/register?plan=${encodeURIComponent(plan.slug)}`}
                    className={`w-full text-center min-h-[44px] inline-flex items-center justify-center rounded-lg font-medium text-sm transition-colors duration-150 ${
                      isHighlighted ? 'bg-[#A3E635] text-[#0F3D2E] hover:bg-[#84CC16] lime-cta' : 'bg-[#171717] text-white hover:bg-[#2E2E2E]'
                    }`}
                  >
                    {isBn ? 'নিবন্ধন করুন' : 'Register'}
                  </Link>
                  <p className={`text-xs text-center ${isHighlighted ? 'text-[#E5E5E5]' : 'text-[#404040]'}`}>
                    {isBn ? 'এডমিন যাচাই শেষে কার্ড সক্রিয় হবে' : 'Activates after admin verification'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
