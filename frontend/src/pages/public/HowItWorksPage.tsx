import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BatteryCharging, ChevronDown, CreditCard, MapPin, Repeat, Zap } from 'lucide-react';

const FLOW_STEPS = [
  {
    num: '01',
    title: 'Register & Verify',
    short: 'মেম্বারশিপ কার্ড পান · Receive card',
    badge: 'STEP 01',
    visualTitle: 'Membership issued',
    visualSub: 'Verified by Energy BD admin',
    leftLabel: 'Account',
    leftVal: 'Verified',
    rightLabel: 'Card status',
    rightVal: 'ACTIVE',
    icon: CreditCard,
  },
  {
    num: '02',
    title: 'Subscribe',
    short: 'মাসিক প্ল্যান · Monthly BDT plan',
    badge: 'STEP 02',
    visualTitle: 'Plan active',
    visualSub: 'bKash · Nagad · Card · Cash',
    leftLabel: 'Duration',
    leftVal: '30 days',
    rightLabel: 'Battery spec',
    rightVal: '48V / 60V / 72V',
    icon: Zap,
  },
  {
    num: '03',
    title: 'Arrive at Station',
    short: 'কাছের স্টেশন · Nearest hub',
    badge: 'STEP 03',
    visualTitle: 'Swapping hub',
    visualSub: 'Check available batteries before riding',
    leftLabel: 'Charged packs',
    leftVal: 'Ready',
    rightLabel: 'Status',
    rightVal: 'OPEN',
    icon: MapPin,
  },
  {
    num: '04',
    title: 'Swap Battery',
    short: 'ব্যাটারি বদল · Under 2 minutes',
    badge: 'STEP 04',
    visualTitle: 'Station exchange',
    visualSub: 'Fast hand-over with trained operator',
    leftLabel: 'Returned',
    leftVal: 'Empty pack',
    rightLabel: 'Issued',
    rightVal: 'Charged pack',
    icon: Repeat,
  },
  {
    num: '05',
    title: 'Recharge & Reuse',
    short: 'Energy BD নিরাপদ চার্জিং করে',
    badge: 'STEP 05',
    visualTitle: 'Back in station stock',
    visualSub: 'Inspected & recharged by Energy BD',
    leftLabel: 'Status',
    leftVal: 'AT STATION',
    rightLabel: 'Ownership',
    rightVal: 'Energy BD',
    icon: BatteryCharging,
  },
];

const DRIVER_FAQS = [
  {
    q: 'ব্যাটারি বদল করতে কত সময় লাগে? / How long does one swap take?',
    a: 'মাত্র ২ মিনিটের কম সময় লাগে। স্টেশনে এসে মেম্বারশিপ কার্ড দেখালেই অপারেটর খালি ব্যাটারি নিয়ে ফুল চার্জড ব্যাটারি দেবেন।',
  },
  {
    q: 'আমাকে কি ব্যাটারি কিনতে হবে? / Do I need to buy a battery?',
    a: 'না। সব ব্যাটারি Energy BD-র মালিকানায় থাকে। আপনি শুধু মাসিক সাবস্ক্রিপশন ফি দিয়ে ব্যাটারি ব্যবহার করবেন।',
  },
  {
    q: 'মাসিক প্ল্যান কীভাবে পেমেন্ট করবো? / How do I pay in BDT?',
    a: 'bKash, Nagad, কার্ড বা স্টেশনে নগদ টাকায় সহজেই আপনার মাসিক প্ল্যান চালু ও রিনিউ করা যায়।',
  },
  {
    q: 'নতুন একাউন্ট করলে কার্ড পেতে কতক্ষণ লাগে? / When do I get my membership card?',
    a: 'রেজিস্ট্রেশন করার পর Energy BD এডমিন আপনার তথ্য যাচাই করে মেম্বারশিপ কার্ড অ্যাক্টিভ করে দেবেন।',
  },
  {
    q: 'গ্যারেজে চার্জ করার চেয়ে সুবিধা কী? / Why switch from garage charging?',
    a: 'গ্যারেজে সারারাত ৬-৮ ঘণ্টা চার্জের অপেক্ষা ও ব্যাটারি নষ্ট হওয়ার ঝুঁকি থাকে। Energy BD-তে ২ মিনিটে বদল করে সারাদিন চালানো যায়।',
  },
];

export const HowItWorksPage: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const current = FLOW_STEPS[activeStep];
  const CurrentIcon = current.icon;

  return (
    <div className="bg-[#FAFAFA]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-8 pb-12 space-y-12">
        <div>
          <p className="text-sm font-medium text-[#0F3D2E]">Battery Swap / ব্যাটারি বদল</p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#171717] mt-1">
            How Energy BD battery swap works
          </h1>
          <p className="text-base text-[#404040] mt-2">
            Tap any step below to see how drivers swap batteries in under 2 minutes.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-2.5">
            {FLOW_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isSelected = idx === activeStep;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border flex items-center gap-4 min-h-[60px] transition-colors ${
                    isSelected
                      ? 'bg-white border-[#0F3D2E] shadow-xs'
                      : 'bg-white/60 border-[#171717]/10 hover:bg-white'
                  }`}
                >
                  <span className={`font-mono text-xs w-6 font-medium ${isSelected ? 'text-[#0F3D2E]' : 'text-[#404040]'}`}>
                    {step.num}
                  </span>
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-[#0F3D2E] text-[#A3E635]' : 'bg-[#F4F4F5] text-[#262626]'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-[#171717]">{step.title}</p>
                    <p className="text-xs text-[#404040] truncate">{step.short}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl bg-[#0F3D2E] text-white p-6 space-y-5 border border-[#08241B]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-white/15 text-[#A3E635] flex items-center justify-center">
                    <CurrentIcon className="w-[18px] h-[18px]" strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-xs text-[#E5E5E5]">Step {current.num}</p>
                    <h2 className="text-base font-medium text-white">{current.visualTitle}</h2>
                  </div>
                </div>
                <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-white/15 text-[#D9F99D]">{current.badge}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-white/10 border border-white/15 p-3.5">
                  <p className="text-xs text-[#E5E5E5]">{current.leftLabel}</p>
                  <p className="font-mono text-sm font-medium text-white mt-0.5">{current.leftVal}</p>
                </div>
                <div className="rounded-lg bg-white/10 border border-white/15 p-3.5">
                  <p className="text-xs text-[#E5E5E5]">{current.rightLabel}</p>
                  <p className="font-mono text-sm font-medium text-[#D9F99D] mt-0.5">{current.rightVal}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/15 text-xs text-[#E5E5E5]">
                <span>{current.visualSub}</span>
                <span className="font-mono">Step {activeStep + 1} / {FLOW_STEPS.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Driver FAQ Section (Bangla + English) */}
        <section className="max-w-3xl mx-auto pt-4">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#171717] mb-6">
            সাধারণ প্রশ্ন ও উত্তর / Driver FAQ
          </h2>
          <div className="divide-y divide-[#171717]/12 border-y border-[#171717]/12 bg-white rounded-xl px-5">
            {DRIVER_FAQS.map((item, idx) => (
              <div key={idx} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full text-left flex items-center justify-between gap-3 text-base font-medium text-[#171717] min-h-[44px]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#404040] shrink-0 transition-transform duration-150 ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.75}
                  />
                </button>
                {openFaq === idx && <p className="mt-2 text-sm text-[#404040] leading-relaxed">{item.a}</p>}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom CTA Band matching Homepage */}
      <section className="py-12 bg-[#0F3D2E] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              আজই শুরু করুন · Ready to swap batteries?
            </h2>
            <p className="text-sm text-[#E5E5E5]">
              Register online, get verified by our Dhaka team, and swap at any active Energy BD hub.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/register"
              className="min-h-[44px] px-6 inline-flex items-center justify-center rounded-lg bg-[#A3E635] text-[#0F3D2E] font-medium text-sm hover:bg-[#84CC16]"
            >
              Register kore shuru korun
            </Link>
            <Link
              to="/stations"
              className="min-h-[44px] px-6 inline-flex items-center justify-center rounded-lg border border-white/25 text-white font-medium text-sm hover:bg-white/10"
            >
              স্টেশন খুঁজুন / Find a station
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
