import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BatteryCharging, Check, ChevronDown, MapPin } from 'lucide-react';
import { Station, SubscriptionPlan } from '../../types';
import { StationMap } from '../../components/StationMap';
import { EmptyState, LoadingSpinner, StatusBadge } from '../../components/ui/Components';

const FAQS = [
  {
    q: 'আমাকে কি ব্যাটারি কিনতে হবে? / Do I have to buy a battery?',
    a: 'না। সব ব্যাটারি Energy BD-র মালিকানায় থাকে। আপনি শুধু মেম্বারশিপ কার্ড ও মাসিক প্ল্যান নিয়ে ব্যাটারি ব্যবহার করবেন। No upfront battery purchase needed.',
  },
  {
    q: 'ব্যাটারি বদল করতে কত সময় লাগে? / How fast is a battery swap?',
    a: '২ মিনিটের কম। স্টেশনে মেম্বারশিপ কার্ড দেখিয়ে খালি ব্যাটারি দিয়ে ফুল চার্জড ব্যাটারি নিন।',
  },
  {
    q: 'কোন গাড়িতে এটি ব্যবহার করা যায়? / Which vehicles are supported?',
    a: '48V, 60V ও 72V LiFePO4 প্যাকের ইজিবাইক, ই-রিকশা, ডেলিভারি স্কুটার এবং কার্গো ইভি।',
  },
  {
    q: 'মাসিক প্ল্যান কীভাবে পরিশোধ করবো? / How can I pay?',
    a: 'bKash, Nagad, কার্ড অথবা যেকোনো অনুমোদিত Energy BD স্টেশনে নগদ টাকায় পরিশোধ করা যায়।',
  },
];

interface HomeNetworkSectionsProps {
  stations: Station[];
  plans: SubscriptionPlan[];
  loadingStations: boolean;
  loadingPlans: boolean;
  stationsError: boolean;
  plansError: boolean;
  onRetryStations: () => void;
  onRetryPlans: () => void;
  openFaq: number | null;
  setOpenFaq: React.Dispatch<React.SetStateAction<number | null>>;
}

export const HomeNetworkSections: React.FC<HomeNetworkSectionsProps> = ({
  stations,
  plans,
  loadingStations,
  loadingPlans,
  stationsError,
  plansError,
  onRetryStations,
  onRetryPlans,
  openFaq,
  setOpenFaq,
}) => (
  <>
    {/* Nearest Station Network Map + Scannable Hub Cards */}
    <section className="py-12 bg-white border-y border-[#171717]/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#0F3D2E]">কাছের স্টেশন · Nearest Station</p>
            <h2 className="text-3xl font-medium tracking-tight text-[#171717] mt-1 text-balance">
              বাংলাদেশ জুড়ে সোয়্যাপিং হাব · Swapping hubs
            </h2>
          </div>
          <Link
            to="/stations"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline"
          >
            স্টেশন খুঁজুন / Find a station <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>

        {loadingStations ? (
          <LoadingSpinner label="Loading stations..." />
        ) : stationsError ? (
          <EmptyState
            title="স্টেশন তথ্য লোড করা যায়নি / Could not load stations"
            description="আপনার ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন। Check your connection and try again."
            action={
              <button
                type="button"
                onClick={onRetryStations}
                className="min-h-[44px] px-5 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
              >
                আবার চেষ্টা করুন / Retry
              </button>
            }
          />
        ) : stations.length === 0 ? (
          <EmptyState
            title="এখনো এই এলাকায় স্টেশন নাই — শীঘ্রই আসছে"
            description="No swapping stations are active in this area yet. Check our monthly plans or register early for launch updates."
            action={
              <>
                <Link to="/pricing" className="min-h-[44px] px-4 inline-flex items-center rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]">
                  প্ল্যান দেখুন / See plans
                </Link>
                <Link to="/register" className="min-h-[44px] px-4 inline-flex items-center rounded-lg border border-[#171717]/20 bg-white text-[#171717] text-sm font-medium hover:bg-[#F4F4F5]">
                  নিবন্ধন করুন / Register
                </Link>
              </>
            }
          />
        ) : (
          <div className="space-y-5">
            <StationMap stations={stations} height="340px" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {stations.slice(0, 3).map((st) => (
                <div key={st.id} className="rounded-xl p-4 border border-[#171717]/12 bg-[#FAFAFA] space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-sm font-medium text-[#171717]">
                      <MapPin className="w-4 h-4 text-[#0F3D2E] shrink-0" strokeWidth={1.75} />
                      <span>{st.name}</span>
                    </div>
                    <StatusBadge status={st.status} />
                  </div>
                  <p className="text-xs text-[#404040]">{st.area ? `${st.area}, ` : ''}{st.city}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#171717]/10 text-xs">
                    <span className="text-[#404040]">{st.operating_hours}</span>
                    <span className="font-mono font-medium text-[#0F3D2E]">
                      {st.available_batteries_count} packs ready
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>

    {/* Monthly Subscription Plans */}
    <section className="py-12 max-w-[1280px] mx-auto px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[#0F3D2E]">মাসিক প্ল্যান · Monthly plans</p>
          <h2 className="text-3xl font-medium tracking-tight text-[#171717] text-balance">
            স্বচ্ছ মাসিক মূল্য (BDT) · Transparent pricing
          </h2>
          <p className="text-sm font-medium text-[#262626]">
            গ্যারেজে চার্জ দিতে রাতভর অপেক্ষা, এখানে মাত্র ২ মিনিটে ব্যাটারি বদল। Garage charge takes all night; swapping takes 2 minutes.
          </p>
        </div>
        <Link
          to="/pricing"
          className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline shrink-0"
        >
          প্ল্যান দেখুন / See plans <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
        </Link>
      </div>

      {loadingPlans ? (
        <LoadingSpinner label="Loading plans..." />
      ) : plansError ? (
        <EmptyState
          title="প্ল্যান লোড করা যায়নি / Could not load plans"
          description="সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
          action={
            <button
              type="button"
              onClick={onRetryPlans}
              className="min-h-[44px] px-5 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
            >
              আবার চেষ্টা করুন / Retry
            </button>
          }
        />
      ) : plans.length === 0 ? (
        <EmptyState title="No subscription plans published yet" description="Check back soon or contact support." />
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const voltages = (plan.compatible_models_detail || []).map((m) => `${Number(m.voltage)}V`).join(' / ');
            return (
              <div
                key={plan.id}
                className={`rounded-xl p-6 border flex flex-col justify-between ${
                  plan.is_popular ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]' : 'bg-white text-[#171717] border-[#171717]/15'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-medium">{plan.name}</h3>
                    {plan.is_popular && (
                      <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-white/15 text-[#D9F99D]">Popular</span>
                    )}
                  </div>
                  <p className={`text-sm mt-1.5 ${plan.is_popular ? 'text-[#E5E5E5]' : 'text-[#404040]'}`}>
                    {plan.description}
                  </p>
                  <div className="my-5">
                    <span className="text-3xl font-medium tabular-nums">৳{Number(plan.price_bdt).toLocaleString()}</span>
                    <span className={`text-xs ${plan.is_popular ? 'text-[#E5E5E5]' : 'text-[#404040]'}`}>
                      {' '}/ {plan.duration_days} days
                    </span>
                    <p className={`text-xs mt-1 font-mono ${plan.is_popular ? 'text-[#D9F99D]' : 'text-[#0F3D2E]'}`}>
                      {plan.swap_limit ? `${plan.swap_limit} swaps/cycle` : 'Unlimited swaps'}
                      {voltages ? ` · ${voltages}` : ''}
                    </p>
                  </div>
                  <ul className="space-y-2.5 text-sm mb-8">
                    {(plan.features || []).map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className={`w-4 h-4 shrink-0 mt-0.5 ${plan.is_popular ? 'text-[#A3E635]' : 'text-[#0F3D2E]'}`} strokeWidth={1.75} />
                        <span className={plan.is_popular ? 'text-white' : 'text-[#262626]'}>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={`/register?plan=${encodeURIComponent(plan.slug)}`}
                  className={`w-full text-center min-h-[44px] inline-flex items-center justify-center rounded-lg font-medium text-sm transition-colors duration-150 ${
                    plan.is_popular ? 'bg-[#A3E635] text-[#0F3D2E] hover:bg-[#84CC16]' : 'bg-[#171717] text-white hover:bg-[#2E2E2E]'
                  }`}
                >
                  নিবন্ধন করুন / Register
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </section>

    {/* FAQ */}
    <section className="py-12 max-w-3xl mx-auto px-4 sm:px-6">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717] text-balance">
          সচরাচর প্রশ্ন / Frequently asked questions
        </h2>
        <Link to="/faq" className="min-h-[44px] inline-flex items-center text-sm font-medium text-[#0F3D2E] hover:underline shrink-0">
          সব প্রশ্ন / All FAQs
        </Link>
      </div>
      <div className="divide-y divide-[#171717]/12 border-y border-[#171717]/12">
        {FAQS.map((item, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div key={idx} className="py-3">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`home-faq-panel-${idx}`}
                onClick={() => setOpenFaq(isOpen ? null : idx)}
                className="w-full text-left flex items-center justify-between gap-3 text-base font-medium text-[#171717] min-h-[44px] py-1.5"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#404040] shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                  strokeWidth={1.75}
                />
              </button>
              {isOpen && (
                <p id={`home-faq-panel-${idx}`} className="mt-1.5 pb-2 text-sm text-[#404040] leading-relaxed">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>

    {/* Bottom CTA */}
    <section className="py-12 bg-[#0F3D2E] text-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-balance">
            আজই শুরু করুন · Ready for Battery Swap / ব্যাটারি বদল?
          </h2>
          <p className="text-sm text-[#E5E5E5]">
            Register online, get verified by admin, and swap at any active Energy BD station.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/register" className="min-h-[44px] px-6 inline-flex items-center justify-center rounded-lg bg-[#A3E635] text-[#0F3D2E] font-medium text-sm hover:bg-[#84CC16]">
            নিবন্ধন করুন / Register
          </Link>
          <Link to="/stations" className="min-h-[44px] px-6 inline-flex items-center justify-center rounded-lg border border-white/25 text-white font-medium text-sm hover:bg-white/10">
            <BatteryCharging className="w-4 h-4 mr-2" strokeWidth={1.75} /> স্টেশন খুঁজুন / Stations
          </Link>
        </div>
      </div>
    </section>
  </>
);
