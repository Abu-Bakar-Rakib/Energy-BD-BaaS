import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BatteryCharging, Check, ChevronDown } from 'lucide-react';
import { Station, SubscriptionPlan } from '../../types';
import { StationMap } from '../../components/StationMap';
import { EmptyState, LoadingSpinner } from '../../components/ui/Components';

const FAQS = [
  {
    q: 'Do I have to buy a battery to use Energy BD?',
    a: 'No. Energy BD owns and maintains every battery. You register for a membership card and pay a monthly subscription in BDT.',
  },
  {
    q: 'How fast is a Battery Swap / ব্যাটারি বদল?',
    a: 'Under 2 minutes. Hand over your depleted battery to the station operator, show your membership card, and take a charged battery.',
  },
  {
    q: 'Which vehicles are supported?',
    a: 'Easybikes (electric three-wheelers), e-rickshaws, delivery scooters, and cargo EVs using 48V, 60V, and 72V LiFePO4 packs.',
  },
  {
    q: 'How can I pay for my Monthly Plan / মাসিক প্ল্যান?',
    a: 'You can pay via bKash, Nagad, card, or cash at any authorized Energy BD station.',
  },
];

interface HomeNetworkSectionsProps {
  stations: Station[];
  plans: SubscriptionPlan[];
  loadingStations: boolean;
  loadingPlans: boolean;
  openFaq: number | null;
  setOpenFaq: React.Dispatch<React.SetStateAction<number | null>>;
}

export const HomeNetworkSections: React.FC<HomeNetworkSectionsProps> = ({
  stations,
  plans,
  loadingStations,
  loadingPlans,
  openFaq,
  setOpenFaq,
}) => (
  <>
    {/* Nearest Station Network Map */}
    <section className="py-12 bg-white border-y border-[#171717]/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#0F3D2E]">Nearest Station / কাছের স্টেশন</p>
            <h2 className="text-3xl font-medium tracking-tight text-[#171717] mt-1">Swapping hubs across Bangladesh</h2>
          </div>
          <Link to="/stations" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline">
            স্টেশন খুঁজুন / Find a station <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>
        {loadingStations ? (
          <LoadingSpinner label="Loading stations..." />
        ) : stations.length === 0 ? (
          <EmptyState
            title="এখনো এই এলাকায় স্টেশন নাই — শীঘ্রই আসছে"
            description="No swapping stations are active in this area yet. View our monthly BDT plans or register early for updates."
            action={
              <>
                <Link to="/pricing" className="h-10 px-4 inline-flex items-center rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]">
                  প্ল্যান দেখুন / See plans
                </Link>
                <Link to="/register" className="h-10 px-4 inline-flex items-center rounded-lg border border-[#171717]/20 bg-white text-[#171717] text-sm font-medium hover:bg-[#F4F4F5]">
                  Register
                </Link>
              </>
            }
          />
        ) : (
          <StationMap stations={stations} height="360px" />
        )}
      </div>
    </section>

    {/* Monthly Subscription Plans */}
    <section className="py-12 max-w-[1280px] mx-auto px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-[#0F3D2E]">Monthly Plan / মাসিক প্ল্যান</p>
          <h2 className="text-3xl font-medium tracking-tight text-[#171717]">Transparent pricing in BDT</h2>
          <p className="text-sm font-medium text-[#262626]">
            গ্যারেজে চার্জ দিতে রাতভর অপেক্ষা, এখানে মাত্র ২ মিনিটে ব্যাটারি বদল। (Garage charge takes all night; here swap takes 2 minutes.)
          </p>
        </div>
        <Link to="/pricing" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline shrink-0">
          প্ল্যান দেখুন / See plans <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
        </Link>
      </div>
      {loadingPlans ? (
        <LoadingSpinner label="Loading plans..." />
      ) : plans.length === 0 ? (
        <EmptyState title="No subscription plans published yet" description="Check back soon or contact support." />
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-xl p-6 border flex flex-col justify-between ${
                plan.is_popular ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]' : 'bg-white text-[#171717] border-[#171717]/15'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">{plan.name}</h3>
                  {plan.is_popular && <span className="text-xs font-medium text-[#D9F99D]">Popular</span>}
                </div>
                <p className={`text-sm mt-1.5 ${plan.is_popular ? 'text-[#E5E5E5]' : 'text-[#404040]'}`}>{plan.description}</p>
                <div className="my-6">
                  <span className="text-3xl font-medium tabular-nums">৳{Number(plan.price_bdt).toLocaleString()}</span>
                  <span className={`text-xs ${plan.is_popular ? 'text-[#E5E5E5]' : 'text-[#404040]'}`}> / {plan.duration_days} days</span>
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
                to="/register"
                className={`w-full text-center min-h-[44px] inline-flex items-center justify-center rounded-lg font-medium text-sm transition-colors duration-150 ${
                  plan.is_popular ? 'bg-[#A3E635] text-[#0F3D2E] hover:bg-[#84CC16]' : 'bg-[#171717] text-white hover:bg-[#2E2E2E]'
                }`}
              >
                Register kore shuru korun
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>

    {/* FAQ */}
    <section className="py-12 max-w-3xl mx-auto px-4 sm:px-6">
      <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717] mb-6">Frequently asked questions</h2>
      <div className="divide-y divide-[#171717]/12 border-y border-[#171717]/12">
        {FAQS.map((item, idx) => (
          <div key={idx} className="py-4">
            <button
              type="button"
              onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
              className="w-full text-left flex items-center justify-between text-base font-medium text-[#171717] min-h-[40px]"
            >
              <span>{item.q}</span>
              <ChevronDown className={`w-4 h-4 text-[#404040] shrink-0 transition-transform duration-150 ${openFaq === idx ? 'rotate-180' : ''}`} strokeWidth={1.75} />
            </button>
            {openFaq === idx && <p className="mt-2 text-sm text-[#404040] leading-relaxed">{item.a}</p>}
          </div>
        ))}
      </div>
    </section>

    {/* Bottom CTA */}
    <section className="py-12 bg-[#0F3D2E] text-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight">Ready to start Battery Swap / ব্যাটারি বদল?</h2>
          <p className="text-sm text-[#E5E5E5]">Register online, get verified by admin, and swap at any Energy BD station.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/register" className="min-h-[44px] px-6 inline-flex items-center justify-center rounded-lg bg-[#A3E635] text-[#0F3D2E] font-medium text-sm hover:bg-[#84CC16]">
            Register kore shuru korun
          </Link>
          <Link to="/stations" className="min-h-[44px] px-6 inline-flex items-center justify-center rounded-lg border border-white/25 text-white font-medium text-sm hover:bg-white/10">
            <BatteryCharging className="w-4 h-4 mr-2" strokeWidth={1.75} /> স্টেশন খুঁজুন
          </Link>
        </div>
      </div>
    </section>
  </>
);
