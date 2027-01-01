import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, MapPin } from 'lucide-react';
import { api } from '../../lib/api';
import { useLanguage } from '../../context/LanguageContext';
import { PaginatedResponse, Station, SubscriptionPlan } from '../../types';
import { HomeBenefitsAndSteps } from './HomeBenefitsAndSteps';
import { HomeNetworkSections } from './HomeNetworkSections';

export const HomePage: React.FC = () => {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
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
  const hasActiveStations = activeStations.length > 0;

  return (
    <div className="bg-[#FAFAFA] text-[#171717]">
      <section className="border-b border-[#171717]/10 bg-[#FAFAFA] overflow-x-hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-10 lg:pt-8 lg:pb-12 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-3xl sm:text-5xl lg:text-[48px] font-semibold leading-[1.28] tracking-[-0.015em] text-[#171717] text-balance">
              {isBn ? (
                <>
                  ২ মিনিটে ব্যাটারি বদল,{' '}
                  <span className="text-[#0F3D2E]">সারাদিন আয়</span>
                </>
              ) : (
                <>
                  2-minute battery swap,{' '}
                  <span className="text-[#0F3D2E]">keep earning all day</span>
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-[#262626] max-w-[36rem] leading-[1.65]">
              {isBn
                ? 'ব্যাটারি না কিনেই মাসিক প্ল্যানে চলুন। স্টেশনে খালি ব্যাটারি দিয়ে সাথে সাথে চার্জড ব্যাটারি নিন।'
                : 'Subscribe monthly in BDT with zero battery purchase. Drop off empty packs at a hub and drive on.'}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
              {hasActiveStations ? (
                <Link
                  to="/stations"
                  className="min-h-[48px] px-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44] transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#A3E635]" strokeWidth={1.75} />
                  {isBn ? 'স্টেশন খুঁজুন' : 'Find a station'}
                </Link>
              ) : (
                <Link
                  to="/register"
                  className="min-h-[48px] px-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44] transition-colors"
                >
                  {isBn ? 'নিবন্ধন করুন' : 'Register now'}
                  <ArrowRight className="w-4 h-4 text-[#A3E635]" strokeWidth={1.75} />
                </Link>
              )}
              <Link
                to="/pricing"
                className="min-h-[48px] px-6 inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-[#171717]/20 text-[#171717] text-sm font-medium hover:bg-[#F4F4F5] transition-colors"
              >
                {isBn ? 'প্ল্যান দেখুন' : 'See plans'} <ArrowRight className="w-4 h-4 text-[#404040]" strokeWidth={1.75} />
              </Link>
            </div>

            <div className="pt-3 border-t border-[#171717]/10 max-w-md min-h-[44px] flex items-center">
              {loadingStations ? (
                <div role="status" className="flex items-center">
                  <div className="h-5 w-52 rounded bg-[#171717]/10 animate-pulse" aria-hidden="true" />
                  <span className="sr-only">Checking station status</span>
                </div>
              ) : stationsError ? (
                <div className="flex flex-wrap items-center gap-3 text-sm text-[#991B1B]">
                  <span>{isBn ? 'স্টেশন তথ্য লোড হয়নি।' : 'Could not check station status.'}</span>
                  <button
                    type="button"
                    onClick={() => refetchStations()}
                    className="min-h-[36px] px-3 rounded-md border border-[#DC2626]/30 bg-white text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2]"
                  >
                    {isBn ? 'আবার চেষ্টা করুন' : 'Retry'}
                  </button>
                </div>
              ) : hasActiveStations ? (
                <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-0 sm:divide-x sm:divide-[#171717]/15">
                  <div className="sm:pr-3">
                    <p className="text-base sm:text-xl font-semibold tabular-nums text-[#171717]">
                      {activeStations.length}
                    </p>
                    <p className="text-xs text-[#404040] mt-0.5">{isBn ? 'সক্রিয় স্টেশন' : 'Active hubs'}</p>
                  </div>
                  <div className="sm:px-3">
                    <p className="text-base sm:text-xl font-semibold text-[#171717]">2 min</p>
                    <p className="text-xs text-[#404040] mt-0.5">{isBn ? 'ব্যাটারি বদল' : 'Target swap'}</p>
                  </div>
                  <div className="col-span-2 sm:col-span-1 sm:pl-3">
                    <p className="text-base sm:text-lg font-semibold text-[#171717]">bKash / Nagad</p>
                    <p className="text-xs text-[#404040] mt-0.5">{isBn ? 'মাসিক পেমেন্ট' : 'Monthly BDT'}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm font-medium text-[#0F3D2E]">
                  {isBn
                    ? 'ঢাকায় চালু হচ্ছে শীঘ্রই — অগ্রিম নিবন্ধন খোলা আছে'
                    : 'Launching soon in Dhaka — early driver registration open'}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[#171717]/12 bg-white overflow-hidden">
              <div className="bg-[#0F3D2E] text-white p-5 sm:p-6 space-y-4 dark-surface">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-white">
                    {isBn ? 'নমুনা মেম্বারশিপ কার্ড' : 'Sample Membership Card'}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded bg-white/15 text-[#D9F99D] whitespace-nowrap shrink-0">
                    {isBn ? 'এডমিন যাচাইকৃত' : 'Verified drivers'}
                  </span>
                </div>
                <p className="text-lg sm:text-xl font-medium text-white">
                  {isBn ? 'কোম্পানির নিজস্ব LiFePO4 ব্যাটারি সুবিধা' : 'Company-owned LiFePO4 battery access'}
                </p>
                <div className="flex items-center justify-between text-xs text-[#E5E5E5] pt-3 border-t border-white/15">
                  <span>{isBn ? 'মাসিক BDT সাবস্ক্রিপশন' : 'Monthly BDT subscription'}</span>
                  <span className="font-mono">48V · 60V · 72V</span>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-3 border-t border-[#171717]/10">
                <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                  <span className="font-medium text-[#171717]">
                    {isBn ? 'ব্যাটারি বদল প্রক্রিয়া' : 'Station Swap Flow'}
                  </span>
                  <span className="text-[#404040]">
                    {isBn ? 'অনুমোদিত স্টেশনে' : 'At active Energy BD hubs'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-11 items-center gap-3 pt-1 text-sm">
                  <div className="sm:col-span-5 border-l-2 border-[#171717]/20 pl-3 py-1">
                    <p className="text-xs text-[#404040]">{isBn ? 'ধাপ ১' : 'Step 1'}</p>
                    <p className="font-medium text-[#171717]">
                      {isBn ? 'খালি ব্যাটারি জমা দিন' : 'Return empty pack'}
                    </p>
                  </div>
                  <div className="sm:col-span-1 flex justify-center text-[#404040]">
                    <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0" strokeWidth={1.75} />
                  </div>
                  <div className="sm:col-span-5 border-l-2 border-[#0F3D2E] pl-3 py-1">
                    <p className="text-xs text-[#404040]">{isBn ? 'ধাপ ২' : 'Step 2'}</p>
                    <p className="font-medium text-[#0F3D2E]">
                      {isBn ? 'চার্জড ব্যাটারি বুঝে নিন' : 'Collect charged pack'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <HomeBenefitsAndSteps />

      <HomeNetworkSections
        stations={activeStations}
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
