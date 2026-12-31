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
    <section className="py-12 bg-white border-y border-[#171717]/8">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#0F3D2E]">Nearest Station / কাছের স্টেশন</p>
            <h2 className="text-3xl font-medium tracking-tight text-[#171717] mt-1">Swapping hubs across Bangladesh</h2>
          </div>
          <Link to="/stations" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline">
            Station khujun <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>
        {loadingStations ? (
          <LoadingSpinner label="Loading stations..." />
        ) : stations.length === 0 ? (
          <EmptyState
            title="No active stations published yet"
            description="Stations added by operations admins will appear here with live battery availability."
            action={
              <Link to="/contact" className="h-10 px-4 inline-flex items-center rounded-lg bg-[#0F3D2E] text-white text-sm font-medium">
                Contact Energy BD
              </Link>
            }
          />
        ) : (
          <StationMap stations={stations} height="360px" />
        )}
      </div>
    </section>

    {/* Monthly Subscription Plans */}
    <section className="py-12 max-w-[1280px] mx-auto px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-sm font-medium text-[#0F3D2E]">Monthly Plan / মাসিক প্ল্যান</p>
          <h2 className="text-3xl font-medium tracking-tight text-[#171717] mt-1">Transparent pricing in BDT</h2>
        </div>
        <Link to="/pricing" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline">
          Plan dekhun <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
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
                plan.is_popular ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]' : 'bg-white text-[#171717] border-[#171717]/10'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">{plan.name}</h3>
                  {plan.is_popular && <span className="text-xs font-medium text-[#A3E635]">Popular</span>}
                </div>
                <p className={`text-sm mt-1.5 ${plan.is_popular ? 'text-white/75' : 'text-[#525252]'}`}>{plan.description}</p>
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
                  plan.is_popular ? 'bg-[#A3E635] text-[#0F3D2E] hover:bg-[#84CC16]' : 'bg-[#171717] text-white hover:bg-[#2E2E2E]'
                }`}
              >
                Choose {plan.name}
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>

    {/* FAQ */}
    <section className="py-12 max-w-3xl mx-auto px-4 sm:px-6">
      <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717] mb-6">Frequently asked questions</h2>
      <div className="divide-y divide-[#171717]/8 border-y border-[#171717]/8">
        {FAQS.map((item, idx) => (
          <div key={idx} className="py-4">
            <button
              type="button"
              onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
              className="w-full text-left flex items-center justify-between text-base font-medium text-[#171717] min-h-[40px]"
            >
              <span>{item.q}</span>
              <ChevronDown className={`w-4 h-4 text-[#737373] shrink-0 transition-transform duration-150 ${openFaq === idx ? 'rotate-180' : ''}`} strokeWidth={1.5} />
            </button>
            {openFaq === idx && <p className="mt-2 text-sm text-[#525252] leading-relaxed">{item.a}</p>}
          </div>
        ))}
      </div>
    </section>

    {/* Bottom CTA */}
    <section className="py-12 bg-[#0F3D2E] text-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight">Ready to start Battery Swap / ব্যাটারি বদল?</h2>
          <p className="text-sm text-white/75">Register online, get verified by admin, and swap at any Energy BD station.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/register" className="min-h-[44px] px-6 inline-flex items-center justify-center rounded-lg bg-[#A3E635] text-[#0F3D2E] font-medium text-sm hover:bg-[#84CC16]">
            Get membership
          </Link>
          <Link to="/stations" className="min-h-[44px] px-6 inline-flex items-center justify-center rounded-lg border border-white/20 text-white font-medium text-sm hover:bg-white/10">
            <BatteryCharging className="w-4 h-4 mr-2" strokeWidth={1.5} /> Station khujun
          </Link>
        </div>
      </div>
    </section>
  </>
);
