import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, CreditCard, MapPin, Repeat } from 'lucide-react';
import { api } from '../../lib/api';
import { PaginatedResponse, Station, SubscriptionPlan } from '../../types';
import { HomeNetworkSections } from './HomeNetworkSections';

export const HomePage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { data: stationsData, isLoading: loadingStations } = useQuery({
    queryKey: ['public-stations'],
    queryFn: async () => (await api.get<PaginatedResponse<Station>>('/stations/')).data.results,
  });

  const { data: plansData, isLoading: loadingPlans } = useQuery({
    queryKey: ['public-plans'],
    queryFn: async () => (await api.get<PaginatedResponse<SubscriptionPlan>>('/plans/')).data.results,
  });

  const stations = stationsData || [];
  const plans = plansData || [];

  return (
    <div className="bg-[#FAFAFA] text-[#171717]">
      {/* 1. Hero Section */}
      <section className="border-b border-[#171717]/8 bg-[#FAFAFA] overflow-x-hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-12 lg:pt-8 lg:pb-14 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-medium leading-[1.08] tracking-[-0.025em] text-[#171717]">
              Easybike battery swap in 2 minutes —{' '}
              <span className="text-[#0F3D2E]">no battery purchase needed</span>
            </h1>

            <p className="text-base sm:text-lg text-[#525252] max-w-[35rem] leading-[1.6]">
              Subscribe to a monthly plan in BDT, swap empty batteries at any Energy BD hub, and keep driving all day.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <Link
                to="/stations"
                className="min-h-[48px] px-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44] transition-colors duration-150"
              >
                <MapPin className="w-4 h-4 text-[#A3E635]" strokeWidth={1.5} />
                Station khujun
              </Link>
              <Link
                to="/pricing"
                className="min-h-[48px] px-6 inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-[#171717]/12 text-[#171717] text-sm font-medium hover:bg-[#F4F4F5] transition-colors duration-150"
              >
                Plan dekhun <ArrowRight className="w-4 h-4 text-[#525252]" strokeWidth={1.5} />
              </Link>
            </div>

            <div className="pt-4 grid grid-cols-3 divide-x divide-[#171717]/10 border-t border-[#171717]/8 max-w-md">
              <div className="pr-3 sm:pr-4">
                <p className="text-lg sm:text-xl font-medium tabular-nums text-[#171717]">2 min</p>
                <p className="text-[11px] sm:text-xs text-[#737373] mt-0.5">Battery Swap</p>
              </div>
              <div className="px-3 sm:px-4">
                <p className="text-lg sm:text-xl font-medium tabular-nums text-[#171717]">0 BDT</p>
                <p className="text-[11px] sm:text-xs text-[#737373] mt-0.5">Battery deposit</p>
              </div>
              <div className="pl-3 sm:pl-4">
                <p className="text-lg sm:text-xl font-medium tabular-nums text-[#171717]">{stations.length} hubs</p>
                <p className="text-[11px] sm:text-xs text-[#737373] mt-0.5">Active network</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white rounded-xl border border-[#171717]/10 p-4 sm:p-5 space-y-4">
              <div className="rounded-xl bg-[#0F3D2E] text-white p-5 sm:p-6 space-y-5 border border-[#08241B]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#A3E635]" />
                    <span className="text-xs font-medium text-white/85">Membership Card / মেম্বারশিপ কার্ড</span>
                  </div>
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/10 text-[#A3E635]">Active</span>
                </div>
                <p className="font-mono text-lg sm:text-2xl tracking-wider text-white tabular-nums truncate">
                  EBD-CARD-100001
                </p>
                <div className="flex items-center justify-between text-xs text-white/75 pt-3 border-t border-white/10">
                  <span>Plan: Easybike Pro</span>
                  <span className="font-mono">60V 45Ah LiFePO4</span>
                </div>
              </div>

              <div className="rounded-xl bg-[#FAFAFA] border border-[#171717]/8 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#171717]">Battery Swap / ব্যাটারি বদল</span>
                  <span className="font-mono text-[#737373]">Station record</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-11 items-center gap-2 text-xs">
                  <div className="sm:col-span-5 bg-white rounded-lg p-3 border border-[#171717]/8">
                    <p className="text-[#737373]">Returned empty</p>
                    <p className="font-mono font-medium text-[#171717] mt-1">EBD-BAT-004</p>
                  </div>
                  <div className="sm:col-span-1 flex justify-center text-[#737373]">
                    <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0" strokeWidth={1.5} />
                  </div>
                  <div className="sm:col-span-5 bg-white rounded-lg p-3 border border-[#0F3D2E]/30">
                    <p className="text-[#737373]">Issued charged</p>
                    <p className="font-mono font-medium text-[#0F3D2E] mt-1">EBD-BAT-012</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Traditional Ownership vs Energy BD Sharing */}
      <section className="py-12 bg-white border-b border-[#171717]/8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-2.5">
            <p className="text-sm font-medium text-[#0F3D2E]">Battery as a service</p>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717]">
              Shared power for Easybike &amp; EV fleets
            </h2>
            <p className="text-sm text-[#525252] leading-relaxed">
              Standardized LiFePO4 packs, staffed hubs, and predictable monthly plans—without buying a battery.
            </p>
          </div>
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#FAFAFA] border border-[#171717]/8 p-5 space-y-2.5">
              <p className="font-mono text-xs text-[#737373]">Buying your own battery</p>
              <ul className="space-y-2 text-sm text-[#525252]">
                <li>High upfront battery purchase cost</li>
                <li>6–8 hours daily charging downtime</li>
                <li>Full battery damage &amp; replacement risk</li>
              </ul>
            </div>
            <div className="rounded-xl bg-[#0F3D2E] text-white border border-[#08241B] p-5 space-y-2.5">
              <p className="font-mono text-xs text-[#A3E635]">Energy BD sharing</p>
              <ul className="space-y-2 text-sm text-white/90">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.5} /> Zero battery buying cost</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.5} /> Under 2-minute Battery Swap / ব্যাটারি বদল</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.5} /> bKash / Nagad পেমেন্ট support</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How Battery Swap Works (3 Steps) */}
      <section className="py-12 max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-sm font-medium text-[#0F3D2E]">Battery Swap / ব্যাটারি বদল</p>
            <h2 className="text-3xl font-medium tracking-tight text-[#171717]">Three steps from signup to swap</h2>
            <p className="text-sm text-[#525252] leading-relaxed">
              Energy BD owns every battery pack, so drivers only manage their Membership Card and Monthly Plan.
            </p>
            <Link to="/how-it-works" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline">
              See step-by-step guide <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
          <div className="lg:col-span-7 space-y-3">
            {[
              { step: '01', title: 'Register & verify / নিবন্ধন', desc: 'Sign up online, get verified by admin, and receive your Membership Card.', icon: CreditCard },
              { step: '02', title: 'Nearest Station / কাছের স্টেশন', desc: 'Check live available batteries and ride to any Energy BD hub.', icon: MapPin },
              { step: '03', title: 'Battery Swap / ব্যাটারি বদল', desc: 'Return your empty pack and receive a charged battery in 2 minutes.', icon: Repeat },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="bg-white rounded-xl border border-[#171717]/10 px-5 py-4 flex items-center gap-4">
                  <span className="font-mono text-sm font-medium text-[#0F3D2E] w-7 shrink-0">{item.step}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-medium text-[#171717]">{item.title}</h3>
                    <p className="text-sm text-[#525252] mt-0.5">{item.desc}</p>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-[#F4F4F5] flex items-center justify-center text-[#525252] shrink-0">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <HomeNetworkSections
        stations={stations}
        plans={plans}
        loadingStations={loadingStations}
        loadingPlans={loadingPlans}
        openFaq={openFaq}
        setOpenFaq={setOpenFaq}
      />
    </div>
  );
};
