import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, CreditCard, MapPin, Repeat, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const HomeBenefitsAndSteps: React.FC = () => {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';

  const steps = [
    {
      step: '01',
      to: '/register',
      title: isBn ? 'নিবন্ধন ও কার্ড যাচাই' : 'Register and verify',
      desc: isBn
        ? 'অনলাইনে নিবন্ধন করুন; এডমিন যাচাইয়ের পর মেম্বারশিপ কার্ড পাবেন।'
        : 'Register online; an admin verifies your account and activates your card.',
      icon: CreditCard,
    },
    {
      step: '02',
      to: '/stations',
      title: isBn ? 'কাছের স্টেশনে আসুন' : 'Visit nearest hub',
      desc: isBn
        ? 'পোর্টালে স্টেশনের ব্যাটারি সংখ্যা দেখে যেকোনো সক্রিয় হাবে চলে আসুন।'
        : 'Check station battery stock and ride to any active Energy BD hub.',
      icon: MapPin,
    },
    {
      step: '03',
      to: '/how-it-works',
      title: isBn ? '২ মিনিটে ব্যাটারি বদল' : 'Swap in 2 minutes',
      desc: isBn
        ? 'খালি ব্যাটারি জমা দিয়ে সাথে সাথে চার্জড ব্যাটারি নিয়ে আয় শুরু করুন।'
        : 'Return your empty pack and collect a charged compatible battery fast.',
      icon: Repeat,
    },
  ];

  return (
    <>
      <section className="py-12 bg-white border-b border-[#171717]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-2.5">
            <p className="text-sm font-medium text-[#0F3D2E]">
              {isBn ? 'সহজ তুলনা' : 'Battery as a service'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717] text-balance">
              {isBn ? 'ইজিবাইক ও ইভির জন্য শেয়ার্ড ব্যাটারি' : 'Shared power for Easybike fleets'}
            </h2>
            <p className="text-sm text-[#404040] leading-relaxed">
              {isBn
                ? 'ব্যাটারি না কিনে নির্ধারিত মাসিক ফিতে স্টেশন থেকে চার্জড ব্যাটারি ব্যবহার করুন।'
                : 'Standardized LiFePO4 packs, staffed hubs, and fixed monthly BDT billing with zero ownership cost.'}
            </p>
          </div>
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#FAFAFA] border border-[#171717]/12 p-5 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#404040]">
                {isBn ? 'গ্যারেজ চার্জিং (নিজের ব্যাটারি)' : 'Garage charging'}
              </p>
              <ul className="space-y-2 text-sm text-[#262626]">
                <li className="flex items-center gap-2">
                  <X className="w-4 h-4 text-[#B91C1C] shrink-0" strokeWidth={1.75} />
                  {isBn ? 'ব্যাটারি কেনার বড় খরচ' : 'High upfront battery purchase'}
                </li>
                <li className="flex items-center gap-2">
                  <X className="w-4 h-4 text-[#B91C1C] shrink-0" strokeWidth={1.75} />
                  {isBn ? 'রাতভর ৬–৮ ঘণ্টা চার্জ অপেক্ষা' : '6–8 hour overnight wait'}
                </li>
                <li className="flex items-center gap-2">
                  <X className="w-4 h-4 text-[#B91C1C] shrink-0" strokeWidth={1.75} />
                  {isBn ? 'নষ্ট হলে সম্পূর্ণ নিজের ঝুঁকি' : 'Full replacement risk on driver'}
                </li>
              </ul>
            </div>
            <div className="rounded-xl bg-[#0F3D2E] text-white border border-[#08241B] p-5 space-y-2.5 dark-surface">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#D9F99D]">
                {isBn ? 'Energy BD ব্যাটারি শেয়ারিং' : 'Energy BD sharing'}
              </p>
              <ul className="space-y-2 text-sm text-white">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.75} />
                  {isBn ? 'ব্যাটারি কেনার খরচ শূন্য' : 'Zero battery purchase cost'}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.75} />
                  {isBn ? '২ মিনিটে স্টেশনে ব্যাটারি বদল' : 'Under 2-minute station swap'}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.75} />
                  {isBn ? 'bKash ও Nagad-এ সহজ পেমেন্ট' : 'Easy bKash / Nagad billing'}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-sm font-medium text-[#0F3D2E]">
              {isBn ? 'সহজ ৩ ধাপ' : 'How it works'}
            </p>
            <h2 className="text-3xl font-medium tracking-tight text-[#171717] text-balance">
              {isBn ? 'নিবন্ধন থেকে ব্যাটারি বদল' : 'Three steps from signup to swap'}
            </h2>
            <p className="text-sm text-[#404040] leading-relaxed">
              {isBn
                ? 'সব ব্যাটারির রক্ষণাবেক্ষণ করে Energy BD; চালক শুধু কার্ড ও মাসিক প্ল্যান ব্যবহার করেন।'
                : 'Energy BD maintains every pack, so drivers only manage their card and monthly plan.'}
            </p>
            <Link
              to="/how-it-works"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline"
            >
              {isBn ? 'সম্পূর্ণ গাইড দেখুন' : 'Full step guide'} <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>
          <div className="lg:col-span-7 space-y-3">
            {steps.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.step}
                  to={item.to}
                  className="bg-white rounded-xl border border-[#171717]/12 hover:border-[#0F3D2E] px-5 py-4 flex items-center gap-4 transition-colors"
                >
                  <span className="font-mono text-sm font-medium text-[#0F3D2E] w-7 shrink-0">{item.step}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-medium text-[#171717] text-balance">{item.title}</h3>
                    <p className="text-sm text-[#404040] mt-0.5">{item.desc}</p>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-[#F4F4F5] flex items-center justify-center text-[#262626] shrink-0">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
