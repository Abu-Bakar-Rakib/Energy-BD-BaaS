import React, { useState } from 'react';
import { BatteryCharging, CreditCard, MapPin, Repeat, Zap } from 'lucide-react';

const FLOW_STEPS = [
  {
    num: '01',
    title: 'Register',
    short: 'Receive Membership Card / কার্ড পান',
    badge: 'EBD-CARD-100001',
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
    short: 'Monthly Plan / মাসিক প্ল্যান',
    badge: 'Easybike Pro',
    visualTitle: 'Plan active',
    visualSub: 'bKash · Nagad · Card · Cash',
    leftLabel: 'Duration',
    leftVal: '30 days',
    rightLabel: 'Battery spec',
    rightVal: '60V 45Ah',
    icon: Zap,
  },
  {
    num: '03',
    title: 'Arrive',
    short: 'Nearest Station / কাছের স্টেশন',
    badge: 'EBD-DHK-01',
    visualTitle: 'Swapping hub',
    visualSub: '05:30 AM – 11:30 PM',
    leftLabel: 'Charged packs',
    leftVal: 'Ready',
    rightLabel: 'Status',
    rightVal: 'OPEN',
    icon: MapPin,
  },
  {
    num: '04',
    title: 'Swap',
    short: 'Battery Swap / ব্যাটারি বদল',
    badge: 'SWP-8492A',
    visualTitle: 'Station exchange',
    visualSub: 'Under 2 minutes turnaround',
    leftLabel: 'Returned',
    leftVal: 'EBD-BAT-004',
    rightLabel: 'Issued',
    rightVal: 'EBD-BAT-012',
    icon: Repeat,
  },
  {
    num: '05',
    title: 'Recharge',
    short: 'Next cycle at station',
    badge: 'EBD-BAT-004',
    visualTitle: 'Back in station stock',
    visualSub: 'Inspected & recharged by Energy BD',
    leftLabel: 'Status',
    leftVal: 'AT STATION',
    rightLabel: 'Ownership',
    rightVal: 'Energy BD',
    icon: BatteryCharging,
  },
];

export const HowItWorksPage: React.FC = () => {
  const [activeStep, setActiveStep] = useState(3);
  const current = FLOW_STEPS[activeStep];
  const CurrentIcon = current.icon;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-12 space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717]">
          How Battery Swap / ব্যাটারি বদল works
        </h1>
        <p className="text-base text-[#525252] mt-1.5">
          Tap any step below to see how drivers swap batteries in under 2 minutes.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-2">
          {FLOW_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isSelected = idx === activeStep;
            return (
              <button
                key={step.num}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`w-full text-left px-4 py-3.5 rounded-xl border flex items-center gap-4 min-h-[56px] transition-colors duration-150 ${
                  isSelected
                    ? 'bg-white border-[#0F3D2E] shadow-[0_2px_8px_rgba(15,61,46,0.08)]'
                    : 'bg-transparent border-transparent hover:bg-white/70 hover:border-[#171717]/8'
                }`}
              >
                <span className={`font-mono text-xs w-6 ${isSelected ? 'text-[#0F3D2E] font-medium' : 'text-[#737373]'}`}>
                  {step.num}
                </span>
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-[#0F3D2E] text-[#A3E635]' : 'bg-[#F4F4F5] text-[#525252]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-[#171717]">{step.title}</p>
                  <p className="text-xs text-[#737373] truncate">{step.short}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-xl bg-[#0F3D2E] text-white p-6 space-y-5 border border-[#08241B]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/10 text-[#A3E635] flex items-center justify-center">
                  <CurrentIcon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-xs text-white/70">Step {current.num}</p>
                  <h3 className="text-base font-medium text-white">{current.visualTitle}</h3>
                </div>
              </div>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/10 text-[#A3E635]">{current.badge}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-white/8 border border-white/10 p-3.5">
                <p className="text-xs text-white/65">{current.leftLabel}</p>
                <p className="font-mono text-sm font-medium text-white mt-0.5">{current.leftVal}</p>
              </div>
              <div className="rounded-lg bg-white/8 border border-white/10 p-3.5">
                <p className="text-xs text-white/65">{current.rightLabel}</p>
                <p className="font-mono text-sm font-medium text-[#A3E635] mt-0.5">{current.rightVal}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs text-white/75">
              <span>{current.visualSub}</span>
              <span className="font-mono">Step {activeStep + 1} / {FLOW_STEPS.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
