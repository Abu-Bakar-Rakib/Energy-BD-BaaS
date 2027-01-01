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
    refetch: refetchStations,
  } = useQuery({
    queryKey: ['public-stations'],
    queryFn: async () => (await api.get<PaginatedResponse<Station>>('/stations/')).data.results,
  });

  const {
    data: plansData,
    isLoading: loadingPlans,
    isError: plansError,
    refetch: refetchPlans,
  } = useQuery({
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
            <h1
              lang="bn"
              className="text-3xl sm:text-5xl lg:text-[48px] font-semibold leading-[1.28] tracking-[-0.015em] text-[#171717] text-balance"
            >
              ২ মিনিটে ব্যাটারি বদল,{' '}
              <span className="text-[#0F3D2E]">সারাদিন আয়</span>
            </h1>

            <p className="text-base sm:text-lg text-[#262626] max-w-[36rem] leading-[1.65]">
              <span lang="bn">ব্যাটারি না কিনেই মাসিক প্ল্যানে চলুন।</span>{' '}
              Swap batteries in minutes and keep earning all day with monthly BDT plans.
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

            {/* Reserved status height prevents layout shift while /stations resolves */}
            <div className="pt-4 border-t border-[#171717]/10 max-w-md min-h-[64px] flex items-center">
              {loadingStations ? (
                <div className="h-5 w-56 rounded bg-[#171717]/8 animate-pulse" aria-label="Checking station status" />
              ) : !stationsError && activeStations.length > 0 ? (
                <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-0 sm:divide-x sm:divide-[#171717]/15">
                  <div className="sm:pr-3">
                    <p className="text-base sm:text-xl font-semibold tabular-nums text-[#171717]">
                      {activeStations.length} stations
                    </p>
                    <p className="text-xs text-[#404040] mt-0.5">সক্রিয় হাব / Active</p>
                  </div>
                  <div className="sm:px-3">
                    <p className="text-base sm:text-xl font-semibold text-[#171717]">2 min</p>
                    <p className="text-xs text-[#404040] mt-0.5">ব্যাটারি বদল / Swap</p>
                  </div>
                  <div className="col-span-2 sm:col-span-1 sm:pl-3">
                    <p className="text-base sm:text-lg font-semibold text-[#171717]">bKash / Nagad</p>
                    <p className="text-xs text-[#404040] mt-0.5">মাসিক পেমেন্ট / BDT</p>
                  </div>
                </div>
              ) : (
                <p lang="bn" className="text-sm font-medium text-[#0F3D2E]">
                  ঢাকায় চালু হচ্ছে শীঘ্রই · Launching soon in Dhaka
                </p>
              )}
            </div>
          </div>

          {/* Flat Single-Surface Card Preview (eliminates nested rounded boxes) */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[#171717]/12 bg-white overflow-hidden">
              <div className="bg-[#0F3D2E] text-white p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-white">
                    Membership Card / মেম্বারশিপ কার্ড
                  </span>
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-white/15 text-[#D9F99D]">
                    Admin Verified
                  </span>
                </div>
                <p className="text-lg sm:text-xl font-medium text-white">
                  কোম্পানির নিজস্ব LiFePO4 ব্যাটারি · Company-owned packs
                </p>
                <div className="flex items-center justify-between text-xs text-[#E5E5E5] pt-3 border-t border-white/15">
                  <span>Monthly BDT subscription</span>
                  <span className="font-mono">48V · 60V · 72V</span>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-3 border-t border-[#171717]/10">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#171717]">Battery Swap / ব্যাটারি বদল</span>
                  <span className="font-mono text-[#404040]">স্টেশন প্রক্রিয়া · Station exchange</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-11 items-center gap-3 pt-1 text-sm">
                  <div className="sm:col-span-5 border-l-2 border-[#171717]/20 pl-3 py-1">
                    <p className="text-xs text-[#404040]">ধাপ ১ / Step 1</p>
                    <p className="font-medium text-[#171717]">খালি ব্যাটারি দিন · Return pack</p>
                  </div>
                  <div className="sm:col-span-1 flex justify-center text-[#404040]">
                    <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0" strokeWidth={1.75} />
                  </div>
                  <div className="sm:col-span-5 border-l-2 border-[#0F3D2E] pl-3 py-1">
                    <p className="text-xs text-[#404040]">ধাপ ২ / Step 2</p>
                    <p className="font-medium text-[#0F3D2E]">চার্জড ব্যাটারি নিন · Take charged</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Garage Charging vs Energy BD Sharing */}
      <section className="py-12 bg-white border-b border-[#171717]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-2.5">
            <p className="text-sm font-medium text-[#0F3D2E]">সহজ তুলনা · Why Energy BD</p>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717] text-balance">
              ইজিবাইক ও ইভির জন্য শেয়ার্ড ব্যাটারি
            </h2>
            <p className="text-sm text-[#404040] leading-relaxed">
              Standardized LiFePO4 packs, staffed hubs, and predictable monthly plans in BDT without battery purchase costs.
            </p>
          </div>
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#FAFAFA] border border-[#171717]/12 p-5 space-y-2.5">
              <p className="font-mono text-xs font-medium text-[#404040]">গ্যারেজ চার্জিং · Garage charging</p>
              <ul className="space-y-2 text-sm text-[#262626]">
                <li>ব্যাটারি কেনার বড় খরচ · High upfront cost</li>
                <li>সারারাত ৬–৮ ঘণ্টা চার্জে অপেক্ষা · Overnight wait</li>
                <li>নষ্ট হলে নিজের ঝুঁকি · Full replacement risk</li>
              </ul>
            </div>
            <div className="rounded-xl bg-[#0F3D2E] text-white border border-[#08241B] p-5 space-y-2.5">
              <p className="font-mono text-xs font-medium text-[#D9F99D]">Energy BD শেয়ারিং · Swapping</p>
              <ul className="space-y-2 text-sm text-white">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.75} /> ব্যাটারি কেনার খরচ শূন্য · Zero deposit</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.75} /> ২ মিনিটে ব্যাটারি বদল · Instant swap</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.75} /> bKash / Nagad মাসিক পেমেন্ট</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How Battery Swap Works (3 Steps) */}
      <section className="py-12 max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-sm font-medium text-[#0F3D2E]">ব্যাটারি বদল · 3 easy steps</p>
            <h2 className="text-3xl font-medium tracking-tight text-[#171717] text-balance">
              নিবন্ধন থেকে ব্যাটারি বদলের ৩ ধাপ
            </h2>
            <p className="text-sm text-[#404040] leading-relaxed">
              Energy BD owns every pack, so drivers only manage their Membership Card and monthly subscription.
            </p>
            <Link
              to="/how-it-works"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline"
            >
              বিস্তারিত দেখুন / Full step guide <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>
          <div className="lg:col-span-7 space-y-3">
            {[
              { step: '01', title: 'নিবন্ধন ও যাচাই · Register & verify', desc: 'অনলাইনে নিবন্ধন করুন। এডমিন যাচাই করলে কার্ড অ্যাক্টিভ হবে।', icon: CreditCard },
              { step: '02', title: 'কাছের স্টেশন · Nearest station', desc: 'স্টেশনে ব্যাটারি সংখ্যা দেখুন ও যেকোনো সক্রিয় হাবে আসুন। Check station stock.', icon: MapPin },
              { step: '03', title: 'ব্যাটারি বদল · Swap in 2 minutes', desc: 'খালি ব্যাটারি জমা দিয়ে সাথে সাথে চার্জড ব্যাটারি নিয়ে বের হয়ে যান।', icon: Repeat },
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
        stationsError={stationsError}
        plansError={plansError}
        onRetryStations={() => refetchStations()}
        onRetryPlans={() => refetchPlans()}
        openFaq={openFaq}
        setOpenFaq={setOpenFaq}
      />
    </div>
  );
};
