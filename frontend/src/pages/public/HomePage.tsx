import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  Leaf,
  MapPin,
  Repeat,
  Shield,
  Zap,
} from 'lucide-react';
import { api } from '../../lib/api';
import { Station, SubscriptionPlan } from '../../types';
import { StationMap } from '../../components/StationMap';

const faqs = [
  {
    q: 'Do I have to buy a battery to use Energy BD?',
    a: 'No. Energy BD owns and maintains 100% of the batteries. You only register for a membership card and subscribe to a monthly service plan.',
  },
  {
    q: 'How fast is a battery swap at an Energy BD station?',
    a: 'Under 2 minutes. Hand over your depleted battery to the station operator, present your Energy BD membership card, and receive a fully charged compatible battery.',
  },
  {
    q: 'What vehicles are supported?',
    a: 'We support electric three-wheelers (Easybikes), e-rickshaws, delivery e-bikes/scooters, and commercial cargo EVs with 48V, 60V, and 72V LiFePO4 battery packs.',
  },
  {
    q: 'What happens if a battery degrades over time?',
    a: 'Since Energy BD owns all batteries, you never pay for battery degradation or replacement. We handle all maintenance and cell lifecycle management.',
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
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#0F3D2E] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(163,230,53,0.18),_transparent_55%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#A3E635] text-xs font-bold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5" /> Zero Battery Ownership Cost
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-display leading-[1.1] tracking-tight">
              Swap Batteries in <span className="text-[#A3E635]">Minutes</span>, Drive All Day Across Bangladesh.
            </h1>
            <p className="text-lg text-emerald-100/85 max-w-xl leading-relaxed">
              Energy BD owns and maintains high-performance LiFePO4 batteries so you never have to buy one. Subscribe to a plan, get your membership card, and swap at any Energy BD station.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#A3E635] text-[#0F3D2E] font-bold text-sm hover:bg-[#84CC16] transition-colors shadow-lg shadow-black/20"
              >
                Get Your Membership <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/stations"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 text-white font-semibold text-sm border border-white/20 hover:bg-white/20 transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#A3E635]" /> Find a Station
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-2">
              <p className="text-3xl font-extrabold font-display text-[#A3E635]">&lt; 2 Min</p>
              <p className="text-sm font-semibold">Average Swap Time</p>
              <p className="text-xs text-emerald-100/75">Instant turnaround vs 6-8 hours of traditional charging.</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-2">
              <p className="text-3xl font-extrabold font-display text-[#A3E635]">0 BDT</p>
              <p className="text-sm font-semibold">Battery Purchase Cost</p>
              <p className="text-xs text-emerald-100/75">Energy BD owns and maintains every battery pack.</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-2">
              <p className="text-3xl font-extrabold font-display text-[#A3E635]">3,000+</p>
              <p className="text-sm font-semibold">LiFePO4 Cycle Life</p>
              <p className="text-xs text-emerald-100/75">Safe, thermally stable, high-torque lithium packs.</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-2">
              <p className="text-3xl font-extrabold font-display text-[#A3E635]">{stations.length || 6}+</p>
              <p className="text-sm font-semibold">Swapping Hubs</p>
              <p className="text-xs text-emerald-100/75">Operating across Dhaka, Chattogram &amp; Sylhet.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Introduction to Energy BD */}
      <section className="py-16 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#65A30D]">Who We Are</p>
          <h2 className="text-3xl font-extrabold font-display text-[#111827] mt-2">
            Powering Bangladesh&apos;s Electric Mobility Revolution
          </h2>
          <p className="text-slate-600 mt-4 leading-relaxed">
            Electric three-wheelers and delivery fleets are the backbone of urban transport in Bangladesh. Energy BD eliminates the single largest barrier to EV adoption—expensive lead-acid and lithium battery replacements—through a clean, subscription-based Battery-as-a-Service (BaaS) network.
          </p>
        </div>
      </section>

      {/* 3. How Battery Swapping Works (3 Steps) */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#65A30D]">Simple Process</p>
          <h2 className="text-3xl font-extrabold font-display text-[#111827] mt-2">
            How Battery Swapping Works
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              step: '01',
              title: 'Register & Subscribe',
              desc: 'Create your Energy BD account, receive your official membership card, and choose a monthly service plan.',
              icon: CreditCard,
            },
            {
              step: '02',
              title: 'Visit Any Station',
              desc: 'When your battery runs low, ride into any Energy BD swapping hub across Dhaka, Chattogram, or Sylhet.',
              icon: MapPin,
            },
            {
              step: '03',
              title: 'Swap & Go',
              desc: 'Return your depleted battery and receive a fully charged compatible pack in under two minutes.',
              icon: Repeat,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="bg-white rounded-2xl p-8 border border-slate-200/80 shadow-xs relative">
                <span className="text-5xl font-extrabold font-display text-slate-100 absolute top-5 right-6">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-xl bg-[#E6F4EF] text-[#0F3D2E] flex items-center justify-center mb-5">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#111827]">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Battery-Sharing Benefits */}
      <section className="py-20 bg-[#111827] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[#A3E635]">Benefits</p>
            <h2 className="text-3xl font-extrabold font-display mt-2">Why Drivers &amp; Fleets Share with Energy BD</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Clock, title: 'Zero Charging Downtime', desc: 'Spend time earning on the road instead of waiting hours at a wall socket.' },
              { icon: Shield, title: 'No Maintenance Risk', desc: 'Energy BD handles all battery servicing, balancing, and end-of-life replacement.' },
              { icon: BatteryCharging, title: 'Consistent Range', desc: 'Every swapped pack is inspected and charged to peak readiness.' },
              { icon: Leaf, title: 'Clean & Sustainable', desc: 'Long-life LiFePO4 chemistry replaces toxic lead-acid batteries.' },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-3">
                  <Icon className="w-7 h-7 text-[#A3E635]" />
                  <h3 className="font-bold text-lg">{b.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Battery Technology Overview */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-5">
          <p className="text-xs font-bold uppercase tracking-widest text-[#65A30D]">Battery Technology</p>
          <h2 className="text-3xl font-extrabold font-display text-[#111827]">
            Engineered with Safe LiFePO4 Chemistry
          </h2>
          <p className="text-slate-600 leading-relaxed">
            Our standardized 48V, 60V, and 72V Lithium Iron Phosphate (LiFePO4) battery packs are built for Bangladesh&apos;s climate and road conditions—offering superior thermal stability, lightweight ergonomics, and up to 3,500 charge cycles.
          </p>
          <ul className="space-y-2.5 text-sm text-slate-700">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#0F3D2E]" /> 48V 30Ah, 60V 45Ah, and 72V 60Ah standardized packs</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#0F3D2E]" /> Rugged weather-resistant casing for monsoon durability</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#0F3D2E]" /> Strict compatibility verification during every station swap</li>
          </ul>
          <Link
            to="/technology"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0F3D2E] hover:underline pt-2"
          >
            Explore Battery Specifications <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="bg-[#0F3D2E] text-white rounded-3xl p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-white/15 pb-4">
            <span className="font-display font-bold text-lg">Standardized Pack Lineup</span>
            <span className="px-3 py-1 rounded-full bg-[#A3E635] text-[#0F3D2E] text-xs font-bold">LiFePO4</span>
          </div>
          <div className="space-y-4">
            {[
              { name: 'EBD-LFP-48V30', spec: '48V • 30Ah • 1.44 kWh', use: 'E-Bikes & Delivery Scooters' },
              { name: 'EBD-LFP-60V45', spec: '60V • 45Ah • 2.70 kWh', use: 'Easybikes & E-Rickshaws' },
              { name: 'EBD-LFP-72V60', spec: '72V • 60Ah • 4.32 kWh', use: 'Commercial Cargo EVs' },
            ].map((m) => (
              <div key={m.name} className="p-4 rounded-xl bg-white/10 flex items-center justify-between">
                <div>
                  <p className="font-bold text-[#A3E635]">{m.name}</p>
                  <p className="text-xs text-emerald-100/80">{m.use}</p>
                </div>
                <span className="text-xs font-semibold bg-black/25 px-3 py-1.5 rounded-lg">{m.spec}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Station Network Overview */}
      <section className="py-20 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#65A30D]">Network</p>
              <h2 className="text-3xl font-extrabold font-display text-[#111827] mt-1">
                Our Swapping Stations Across Bangladesh
              </h2>
            </div>
            <Link to="/stations" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F3D2E] hover:underline">
              View All Stations <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <StationMap stations={stations} height="380px" />
        </div>
      </section>

      {/* 7. Subscription Plans */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#65A30D]">Pricing</p>
          <h2 className="text-3xl font-extrabold font-display text-[#111827] mt-2">
            Flexible Monthly Subscription Plans
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl p-8 border flex flex-col justify-between ${
                plan.is_popular
                  ? 'bg-[#0F3D2E] text-white border-[#0F3D2E] shadow-xl'
                  : 'bg-white text-[#111827] border-slate-200'
              }`}
            >
              <div>
                {plan.is_popular && (
                  <span className="inline-block px-3 py-1 rounded-full bg-[#A3E635] text-[#0F3D2E] text-xs font-bold mb-4">
                    Most Popular
                  </span>
                )}
                <h3 className="text-xl font-bold font-display">{plan.name}</h3>
                <p className={`text-sm mt-1 ${plan.is_popular ? 'text-emerald-100/80' : 'text-slate-500'}`}>
                  {plan.description}
                </p>
                <div className="my-6">
                  <span className="text-4xl font-extrabold font-display">
                    ৳{Number(plan.price_bdt).toLocaleString()}
                  </span>
                  <span className={`text-sm ${plan.is_popular ? 'text-emerald-100/75' : 'text-slate-500'}`}>
                    {' '}/ {plan.duration_days} days
                  </span>
                </div>
                <ul className="space-y-2.5 text-sm mb-8">
                  {(plan.features || []).map((f, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${plan.is_popular ? 'text-[#A3E635]' : 'text-[#0F3D2E]'}`} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/register"
                className={`w-full text-center py-3 rounded-xl font-bold text-sm transition-colors ${
                  plan.is_popular
                    ? 'bg-[#A3E635] text-[#0F3D2E] hover:bg-[#84CC16]'
                    : 'bg-[#0F3D2E] text-white hover:bg-[#165B44]'
                }`}
              >
                Choose {plan.name}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Why Choose Energy BD */}
      <section className="py-16 bg-[#E6F4EF] border-y border-emerald-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8 text-center">
          <div>
            <p className="text-3xl font-extrabold font-display text-[#0F3D2E]">100%</p>
            <p className="text-sm font-semibold text-slate-700 mt-1">Company-Owned Battery Fleet</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold font-display text-[#0F3D2E]">bKash &amp; Nagad</p>
            <p className="text-sm font-semibold text-slate-700 mt-1">Local Digital Payment Support</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold font-display text-[#0F3D2E]">Dedicated Support</p>
            <p className="text-sm font-semibold text-slate-700 mt-1">Trained Operators at Every Hub</p>
          </div>
        </div>
      </section>

      {/* 9. FAQ */}
      <section className="py-20 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-extrabold font-display text-center text-[#111827] mb-10">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {faqs.map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between font-semibold text-[#111827]"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-4 text-sm text-slate-600 leading-relaxed">{item.a}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 10. Contact & Registration CTA */}
      <section className="py-16 bg-[#0F3D2E] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display">
            Ready to Switch to Effortless Battery Swapping?
          </h2>
          <p className="text-emerald-100/85 max-w-2xl mx-auto">
            Register online in minutes, pick a subscription plan, and visit your nearest Energy BD station to collect your membership card.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="px-7 py-3.5 rounded-xl bg-[#A3E635] text-[#0F3D2E] font-bold text-sm hover:bg-[#84CC16]"
            >
              Register Now
            </Link>
            <Link
              to="/contact"
              className="px-7 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white font-semibold text-sm hover:bg-white/20"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
