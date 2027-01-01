import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, CreditCard, MapPin, Repeat } from 'lucide-react';
import { api } from '../../lib/api';
import { PaginatedResponse, Station, SubscriptionPlan } from '../../types';
import { HomeNetworkSections } from './HomeNetworkSections';

export const HomePage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const {
    data: stationsData,
    isLoading: loadingStations,
    isError: stationsError,
  } = useQuery({
    queryKey: ['public-stations'],
    queryFn: async () => (await api.get<PaginatedResponse<Station>>('/stations/')).data.results,
  });

  const { data: plansData, isLoading: loadingPlans } = useQuery({
    queryKey: ['public-plans'],
    queryFn: async () => (await api.get<PaginatedResponse<SubscriptionPlan>>('/plans/')).data.results,
  });

  const stations = stationsData || [];
  const activeStations = stations.filter((s) => s.status === 'ACTIVE');
  const plans = plansData || [];

  return (
    <div className="bg-[#FAFAFA] text-[#171717]">
      {/* 1. Hero Section */}
      <section className="border-b border-[#171717]/10 bg-[#FAFAFA] overflow-x-hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-12 lg:pt-8 lg:pb-14 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-3xl sm:text-5xl lg:text-[48px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#171717]">
              ২ মিনিটে ব্যাটারি বদল,{' '}
              <span className="text-[#0F3D2E]">সারাদিন আয়</span>
            </h1>

            <p className="text-base sm:text-lg text-[#262626] max-w-[36rem] leading-[1.6]">
              Swap batteries in minutes. Keep earning all day. Subscribe to a monthly plan in BDT with zero battery purchase cost.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <Link
                to="/stations"
                className="min-h-[48px] px-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44] transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#A3E635]" strokeWidth={1.75} />
                স্টেশন খুঁজুন / Find a station
              </Link>
              <Link
                to="/pricing"
                className="min-h-[48px] px-6 inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-[#171717]/20 text-[#171717] text-sm font-medium hover:bg-[#F4F4F5] transition-colors"
              >
                প্ল্যান দেখুন / See plans <ArrowRight className="w-4 h-4 text-[#404040]" strokeWidth={1.75} />
              </Link>
            </div>

            {/* Honest Network Strip: never show 0 stats */}
            {!loadingStations && !stationsError && activeStations.length > 0 ? (
              <div className="pt-4 grid grid-cols-3 divide-x divide-[#171717]/15 border-t border-[#171717]/10 max-w-md">
                <div className="pr-3 sm:pr-4">
                  <p className="text-lg sm:text-xl font-semibold tabular-nums text-[#171717]">
                    {activeStations.length} stations
                  </p>
                  <p className="text-xs text-[#404040] mt-0.5">Active hubs</p>
                </div>
                <div className="px-3 sm:px-4">
                  <p className="text-lg sm:text-xl font-semibold text-[#171717]">2 min</p>
                  <p className="text-xs text-[#404040] mt-0.5">Battery swap</p>
                </div>
                <div className="pl-3 sm:pl-4">
                  <p className="text-lg sm:text-xl font-semibold text-[#171717]">bKash / Nagad</p>
                  <p className="text-xs text-[#404040] mt-0.5">Monthly plan</p>
                </div>
              </div>
            ) : !loadingStations ? (
              <div className="pt-4 border-t border-[#171717]/10 max-w-md">
                <p className="text-sm font-medium text-[#0F3D2E]">
                  ঢাকায় চালু হচ্ছে শীঘ্রই · Launching soon in Dhaka
                </p>
              </div>
            ) : null}
          </div>

          {/* Clean Workflow Preview Card (no fake live telemetry/charge percentages) */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-xl border border-[#171717]/12 p-4 sm:p-5 space-y-4">
              <div className="rounded-xl bg-[#0F3D2E] text-white p-5 sm:p-6 space-y-4 border border-[#08241B]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-white">
                    Membership Card / মেম্বারশিপ কার্ড
                  </span>
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-white/15 text-[#D9F99D]">
                    Verified Member
                  </span>
                </div>
                <p className="text-lg sm:text-xl font-medium text-white">
                  Company-owned LiFePO4 battery access
                </p>
                <div className="flex items-center justify-between text-xs text-[#E5E5E5] pt-3 border-t border-white/15">
                  <span>Monthly BDT subscription</span>
                  <span className="font-mono">48V · 60V · 72V</span>
                </div>
              </div>

              <div className="rounded-xl bg-[#FAFAFA] border border-[#171717]/10 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#171717]">Battery Swap / ব্যাটারি বদল</span>
                  <span className="font-mono text-[#404040]">At any active station</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-11 items-center gap-2 text-xs">
                  <div className="sm:col-span-5 bg-white rounded-lg p-3 border border-[#171717]/12">
                    <p className="text-[#404040]">Step 1</p>
                    <p className="font-medium text-[#171717] mt-1">Return depleted pack</p>
                  </div>
                  <div className="sm:col-span-1 flex justify-center text-[#404040]">
                    <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0" strokeWidth={1.75} />
                  </div>
                  <div className="sm:col-span-5 bg-white rounded-lg p-3 border border-[#0F3D2E]/35">
                    <p className="text-[#404040]">Step 2</p>
                    <p className="font-medium text-[#0F3D2E] mt-1">Collect charged pack</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Traditional Ownership vs Energy BD Sharing */}
      <section className="py-12 bg-white border-b border-[#171717]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-2.5">
            <p className="text-sm font-medium text-[#0F3D2E]">Battery as a service</p>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717]">
              Shared power for Easybike &amp; EV fleets
            </h2>
            <p className="text-sm text-[#404040] leading-relaxed">
              Standardized LiFePO4 packs, staffed hubs, and predictable monthly plans — without buying a battery.
            </p>
          </div>
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#FAFAFA] border border-[#171717]/12 p-5 space-y-2.5">
              <p className="font-mono text-xs font-medium text-[#404040]">Garage charging (নিজের ব্যাটারি)</p>
              <ul className="space-y-2 text-sm text-[#262626]">
                <li>High upfront battery purchase cost</li>
                <li>6–8 hours overnight garage charging wait</li>
                <li>Full battery damage &amp; replacement risk</li>
              </ul>
            </div>
            <div className="rounded-xl bg-[#0F3D2E] text-white border border-[#08241B] p-5 space-y-2.5">
              <p className="font-mono text-xs font-medium text-[#D9F99D]">Energy BD sharing</p>
              <ul className="space-y-2 text-sm text-white">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.75} /> Zero battery buying cost</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.75} /> Under 2-minute Battery Swap / ব্যাটারি বদল</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.75} /> bKash / Nagad পেমেন্ট support</li>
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
            <p className="text-sm text-[#404040] leading-relaxed">
              Energy BD owns every battery pack, so drivers only manage their Membership Card and Monthly Plan.
            </p>
            <Link to="/how-it-works" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline">
              See step-by-step guide <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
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
                <div key={item.step} className="bg-white rounded-xl border border-[#171717]/12 px-5 py-4 flex items-center gap-4">
                  <span className="font-mono text-sm font-medium text-[#0F3D2E] w-7 shrink-0">{item.step}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-medium text-[#171717]">{item.title}</h3>
                    <p className="text-sm text-[#404040] mt-0.5">{item.desc}</p>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-[#F4F4F5] flex items-center justify-center text-[#262626] shrink-0">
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
