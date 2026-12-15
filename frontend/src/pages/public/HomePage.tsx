import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BatteryCharging,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  Leaf,
  MapPin,
  Repeat,
  Shield,
} from 'lucide-react';
import { api } from '../../lib/api';
import { Station, SubscriptionPlan } from '../../types';
import { StationMap } from '../../components/StationMap';

const faqs = [
  {
    q: 'Do I have to buy a battery to use Energy BD?',
    a: 'No. Energy BD owns and maintains every battery in the network. You register for a membership card and subscribe to a monthly service plan.',
  },
  {
    q: 'How fast is a battery swap at an Energy BD station?',
    a: 'Under 2 minutes. Hand over your depleted battery to the station operator, present your membership card, and receive a charged compatible battery.',
  },
  {
    q: 'What vehicles are supported?',
    a: 'Electric three-wheelers (Easybikes), e-rickshaws, delivery scooters, and commercial cargo EVs using 48V, 60V, and 72V LiFePO4 battery packs.',
  },
  {
    q: 'What happens if a battery degrades over time?',
    a: 'Energy BD handles all cell maintenance, balancing, and end-of-life replacement at no additional cost to subscribers.',
  },
];

export const HomePage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { data: stationsData } = useQuery({
    queryKey: ['public-stations'],
    queryFn: async () => (await api.get('/stations/')).data.results as Station[],
  });

  const { data: plansData } = useQuery({
    queryKey: ['public-plans'],
    queryFn: async () => (await api.get('/plans/')).data.results as SubscriptionPlan[],
  });

  const stations = stationsData || [];
  const plans = plansData || [];

  return (
    <div>
      {/* 1. Hero Section — Asymmetric split with tactile Membership Card & Swap Ledger moment */}
      <section className="border-b border-[#171717]/8 bg-[#FAFAFA] overflow-x-hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-12 lg:pt-8 lg:pb-14 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-medium leading-[1.06] tracking-[-0.025em] text-[#171717]">
              Battery swapping for{' '}
              <span className="text-[#0F3D2E]">Bangladesh electric fleets</span>
            </h1>

            <p className="text-base sm:text-lg text-[#525252] max-w-[35rem] leading-[1.6]">
              Energy BD owns and maintains standardized LiFePO4 batteries so drivers never pay upfront battery costs. Subscribe to a plan and swap depleted packs in under two minutes.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/register"
                className="h-11 px-6 inline-flex items-center gap-2 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_6px_rgba(15,61,46,0.18)] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
              >
                Get membership <ArrowRight className="w-4 h-4 text-[#A3E635]" strokeWidth={1.5} />
              </Link>
              <Link
                to="/stations"
                className="h-11 px-5 inline-flex items-center gap-2 rounded-lg bg-white border border-[#171717]/12 text-[#171717] text-sm font-medium hover:bg-[#F4F4F5] shadow-[0_1px_2px_rgba(0,0,0,0.04)] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
              >
                <MapPin className="w-4 h-4 text-[#525252]" strokeWidth={1.5} /> Find a station
              </Link>
            </div>

            <div className="pt-5 grid grid-cols-3 divide-x divide-[#171717]/10 border-t border-[#171717]/8 max-w-md">
              <div className="pr-3 sm:pr-4">
                <p className="text-lg sm:text-xl font-medium tabular-nums text-[#171717]">2 min</p>
                <p className="text-[11px] sm:text-xs text-[#737373] mt-0.5">Average swap</p>
              </div>
              <div className="px-3 sm:px-4">
                <p className="text-lg sm:text-xl font-medium tabular-nums text-[#171717]">0 BDT</p>
                <p className="text-[11px] sm:text-xs text-[#737373] mt-0.5">Battery deposit</p>
              </div>
              <div className="pl-3 sm:pl-4">
                <p className="text-lg sm:text-xl font-medium tabular-nums text-[#171717]">{stations.length || 6} hubs</p>
                <p className="text-[11px] sm:text-xs text-[#737373] mt-0.5">Dhaka, Ctg, Sylhet</p>
              </div>
            </div>
          </div>

          {/* Product Moment: Tactile Membership Card + Station Swap Ledger */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-[#F4F4F5]/70 border border-[#171717]/8 p-3">
              <div className="bg-white rounded-xl border border-[#171717]/10 p-5 shadow-[0_12px_32px_rgba(0,0,0,0.06)] space-y-4">
                {/* Physical Membership Card */}
                <div className="rounded-xl bg-gradient-to-b from-[#0F3D2E] to-[#08241B] text-white p-6 space-y-5 border border-[#08241B] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#A3E635]" />
                      <span className="text-xs font-medium text-white/85">Energy BD Membership</span>
                    </div>
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/10 text-[#A3E635]">
                      Active
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-lg sm:text-2xl tracking-wider text-white tabular-nums truncate">
                      EBD-CARD-100001
                    </p>
                    {/* Tactile Card Chip */}
                    <div className="w-9 h-7 rounded-md border border-[#A3E635]/40 bg-[#A3E635]/15 grid grid-cols-2 gap-px p-1 shrink-0">
                      <span className="border border-[#A3E635]/35 rounded-[1px]" />
                      <span className="border border-[#A3E635]/35 rounded-[1px]" />
                      <span className="border border-[#A3E635]/35 rounded-[1px]" />
                      <span className="border border-[#A3E635]/35 rounded-[1px]" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-white/75 pt-3 border-t border-white/10">
                    <span>Plan: <strong className="font-medium text-white">Easybike Pro</strong></span>
                    <span className="font-mono">60V 45Ah LiFePO4</span>
                  </div>
                </div>

                {/* Station Swap Ledger Preview */}
                <div className="rounded-xl bg-[#FAFAFA] border border-[#171717]/8 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#171717]">Station swap record</span>
                    <span className="font-mono text-[#737373]">EBD-DHK-01 · Motijheel</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-11 items-center gap-2 text-xs">
                    <div className="sm:col-span-5 bg-white rounded-lg p-3 border border-[#171717]/8">
                      <p className="text-[#737373]">Returned pack</p>
                      <p className="font-mono font-medium text-[#171717] mt-1">EBD-BAT-004</p>
                    </div>
                    <div className="sm:col-span-1 flex justify-center text-[#737373]">
                      <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0" strokeWidth={1.5} />
                    </div>
                    <div className="sm:col-span-5 bg-white rounded-lg p-3 border border-[#0F3D2E]/30">
                      <p className="text-[#737373]">Issued charged pack</p>
                      <p className="font-mono font-medium text-[#0F3D2E] mt-1">EBD-BAT-012</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#171717]/6 text-[11px] text-[#737373]">
                    <span className="inline-flex items-center gap-1.5 text-[#166534] font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" /> Compatibility verified
                    </span>
                    <span className="font-mono tabular-nums">Turnaround: 1m 42s</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Introduction */}
      <section className="py-12 bg-white border-b border-[#171717]/8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-2.5">
            <p className="text-sm font-medium text-[#0F3D2E]">Battery as a service</p>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717]">
              Shared power for urban transit
            </h2>
            <p className="text-sm text-[#525252] leading-relaxed">
              Standardized LiFePO4 packs, staffed hubs, and predictable monthly plans—without buying a battery.
            </p>
          </div>
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#FAFAFA] border border-[#171717]/8 p-5 space-y-2.5">
              <p className="font-mono text-xs text-[#737373]">Traditional ownership</p>
              <ul className="space-y-2 text-sm text-[#525252]">
                <li>Upfront battery purchase cost</li>
                <li>6–8 hours daily charging downtime</li>
                <li>Full replacement &amp; degradation risk</li>
              </ul>
            </div>
            <div className="rounded-xl bg-[#0F3D2E] text-white border border-[#08241B] p-5 space-y-2.5">
              <p className="font-mono text-xs text-[#A3E635]">Energy BD sharing</p>
              <ul className="space-y-2 text-sm text-white/90">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.5} /> Zero battery purchase cost
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.5} /> Under 2-minute station swap
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#A3E635] shrink-0" strokeWidth={1.5} /> Company-managed maintenance
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How Battery Swapping Works (3 Steps) */}
      <section className="py-12 max-w-[1280px] mx-auto px-6">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-sm font-medium text-[#0F3D2E]">Process</p>
              <h2 className="text-3xl font-medium tracking-tight text-[#171717] mt-1">
                Three steps from signup to swap
              </h2>
              <p className="text-sm text-[#525252] mt-2 leading-relaxed">
                Energy BD owns every battery pack, so you only manage your membership and monthly plan.
              </p>
            </div>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline"
            >
              Explore interactive flow <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {[
              {
                step: '01',
                title: 'Register and subscribe',
                desc: 'Get your Energy BD membership card and activate a monthly BDT plan.',
                icon: CreditCard,
              },
              {
                step: '02',
                title: 'Visit a swapping hub',
                desc: 'Ride to any active station in Dhaka, Chattogram, or Sylhet when low.',
                icon: MapPin,
              },
              {
                step: '03',
                title: 'Return and receive',
                desc: 'Hand over your depleted pack and receive a charged compatible battery in under two minutes.',
                icon: Repeat,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white rounded-xl border border-[#171717]/8 px-5 py-4 flex items-center gap-4"
                >
                  <span className="font-mono text-sm font-medium text-[#0F3D2E] w-7 shrink-0">
                    {item.step}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-medium text-[#171717]">{item.title}</h3>
                    <p className="text-sm text-[#525252] mt-0.5">{item.desc}</p>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-[#F4F4F5] border border-[#171717]/6 flex items-center justify-center text-[#525252] shrink-0">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Benefits */}
      <section className="py-14 bg-[#141415] text-[#EDEDED]">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="mb-12">
            <p className="text-sm font-medium text-[#A3E635]">Operations advantage</p>
            <h2 className="text-3xl font-medium tracking-tight mt-1">Built for daily commercial uptime</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Clock, title: 'Zero charging wait', desc: 'Swap in two minutes instead of parking for six hours at a wall outlet.' },
              { icon: Shield, title: 'No replacement risk', desc: 'Energy BD owns every pack and covers all cell servicing and replacement.' },
              { icon: BatteryCharging, title: 'Verified compatibility', desc: 'Station operators match every issued pack to your active subscription.' },
              { icon: Leaf, title: 'LiFePO4 longevity', desc: 'Clean lithium iron phosphate chemistry replaces short-lived lead-acid.' },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="bg-[#19191B] border border-white/8 rounded-xl p-6 space-y-3">
                  <Icon className="w-[18px] h-[18px] text-[#A1A1A6]" strokeWidth={1.5} />
                  <h3 className="font-medium text-base text-[#EDEDED]">{b.title}</h3>
                  <p className="text-sm text-[#85858B] leading-relaxed">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Battery Technology Overview */}
      <section className="py-14 max-w-[1280px] mx-auto px-6 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-sm font-medium text-[#0F3D2E]">Battery technology</p>
          <h2 className="text-3xl font-medium tracking-tight text-[#171717]">
            Standardized 48V, 60V, and 72V LiFePO4 packs
          </h2>
          <p className="text-base text-[#525252] leading-relaxed">
            Every pack is serialized, thermally stable for Bangladesh summers, and sealed for monsoon roads. Station operators verify pack model compatibility before every issue.
          </p>
          <div className="pt-2">
            <Link
              to="/technology"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline"
            >
              View battery specifications <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#171717]/8 divide-y divide-[#171717]/8">
          {[
            { name: 'EBD-LFP-48V30', spec: '48V · 30Ah · 1.44 kWh', use: 'Delivery scooters & e-bikes' },
            { name: 'EBD-LFP-60V45', spec: '60V · 45Ah · 2.70 kWh', use: 'Easybikes & e-rickshaws' },
            { name: 'EBD-LFP-72V60', spec: '72V · 60Ah · 4.32 kWh', use: 'Commercial cargo EVs' },
          ].map((m) => (
            <div key={m.name} className="p-5 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-sm font-medium text-[#171717]">{m.name}</p>
                <p className="text-xs text-[#737373] mt-0.5">{m.use}</p>
              </div>
              <span className="font-mono text-xs text-[#525252] bg-[#F4F4F5] px-2.5 py-1 rounded-md border border-[#171717]/8">
                {m.spec}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Station Network Overview */}
      <section className="py-12 bg-white border-y border-[#171717]/8">
        <div className="max-w-[1280px] mx-auto px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#0F3D2E]">Station network</p>
              <h2 className="text-3xl font-medium tracking-tight text-[#171717] mt-1">
                Swapping hubs across Bangladesh
              </h2>
            </div>
            <Link to="/stations" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline">
              All stations <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>
          <StationMap stations={stations} height="380px" />
        </div>
      </section>

      {/* 7. Subscription Plans */}
      <section className="py-14 max-w-[1280px] mx-auto px-6">
        <div className="mb-12">
          <p className="text-sm font-medium text-[#0F3D2E]">Pricing</p>
          <h2 className="text-3xl font-medium tracking-tight text-[#171717] mt-1">
            Monthly subscription plans in BDT
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-xl p-6 border flex flex-col justify-between ${
                plan.is_popular
                  ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                  : 'bg-white text-[#171717] border-[#171717]/8'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">{plan.name}</h3>
                  {plan.is_popular && (
                    <span className="text-xs font-medium text-[#A3E635]">Popular</span>
                  )}
                </div>
                <p className={`text-sm mt-1.5 ${plan.is_popular ? 'text-white/75' : 'text-[#525252]'}`}>
                  {plan.description}
                </p>
                <div className="my-6">
                  <span className="text-3xl font-medium tabular-nums">
                    ৳{Number(plan.price_bdt).toLocaleString()}
                  </span>
                  <span className={`text-xs ${plan.is_popular ? 'text-white/70' : 'text-[#737373]'}`}>
                    {' '}/ {plan.duration_days} days
                  </span>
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
                className={`w-full text-center h-10 inline-flex items-center justify-center rounded-lg font-medium text-sm transition-colors duration-150 ${
                  plan.is_popular
                    ? 'bg-[#A3E635] text-[#0F3D2E] hover:bg-[#84CC16]'
                    : 'bg-[#171717] text-white hover:bg-[#2E2E2E]'
                }`}
              >
                Choose {plan.name}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Why Choose Energy BD */}
      <section className="py-10 bg-white border-y border-[#171717]/8">
        <div className="max-w-[1280px] mx-auto px-6 grid md:grid-cols-3 gap-8">
          <div>
            <p className="text-2xl font-medium tabular-nums text-[#171717]">100% owned</p>
            <p className="text-sm text-[#525252] mt-1">Company-managed battery fleet</p>
          </div>
          <div>
            <p className="text-2xl font-medium text-[#171717]">bKash &amp; Nagad</p>
            <p className="text-sm text-[#525252] mt-1">Local digital payment support</p>
          </div>
          <div>
            <p className="text-2xl font-medium text-[#171717]">Station operators</p>
            <p className="text-sm text-[#525252] mt-1">Trained staff at every hub</p>
          </div>
        </div>
      </section>

      {/* 9. FAQ */}
      <section className="py-14 max-w-3xl mx-auto px-6">
        <h2 className="text-3xl font-medium tracking-tight text-[#171717] mb-8">
          Frequently asked questions
        </h2>
        <div className="divide-y divide-[#171717]/8 border-y border-[#171717]/8">
          {faqs.map((item, idx) => (
            <div key={idx} className="py-4">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full text-left flex items-center justify-between text-base font-medium text-[#171717]"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#737373] transition-transform duration-150 ${openFaq === idx ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>
              {openFaq === idx && (
                <p className="mt-2.5 text-sm text-[#525252] leading-relaxed">{item.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 10. Contact & Registration CTA */}
      <section className="py-12 bg-[#0F3D2E] text-white">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight">
              Start swapping at any Energy BD station
            </h2>
            <p className="text-sm text-white/75">
              Register online, pick a monthly plan, and collect your membership card at your nearest hub.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/register"
              className="h-11 px-6 inline-flex items-center rounded-lg bg-[#A3E635] text-[#0F3D2E] font-medium text-sm hover:bg-[#84CC16] transition-colors duration-150"
            >
              Register now
            </Link>
            <Link
              to="/contact"
              className="h-11 px-6 inline-flex items-center rounded-lg border border-white/20 text-white font-medium text-sm hover:bg-white/10 transition-colors duration-150"
            >
              Contact team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
