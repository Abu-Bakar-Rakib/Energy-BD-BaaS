import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BatteryCharging,
  CheckCircle2,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  Repeat,
  Search,
  Send,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { api } from '../../lib/api';
import { BatteryModel, Station, SubscriptionPlan } from '../../types';
import { LoadingSpinner, StatusBadge } from '../../components/ui/Components';
import { StationMap } from '../../components/StationMap';

export const AboutPage: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
    <div className="max-w-3xl space-y-4">
      <p className="text-xs font-bold uppercase tracking-widest text-[#65A30D]">About Energy BD</p>
      <h1 className="text-4xl font-extrabold font-display text-[#111827]">
        Building Bangladesh&apos;s Clean Energy Infrastructure
      </h1>
      <p className="text-lg text-slate-600 leading-relaxed">
        Energy BD is a battery-sharing and battery-swapping company dedicated to making electric mobility affordable, reliable, and sustainable across Bangladesh. By owning and managing every battery in our network, we remove upfront battery costs for drivers and fleet operators.
      </p>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      {[
        { title: 'Our Mission', desc: 'Eliminate charging downtime and battery ownership risk for every electric vehicle operator in Bangladesh.' },
        { title: 'Our Business Model', desc: 'Subscription-based Battery-as-a-Service (BaaS) backed by standardized LiFePO4 battery packs and trained station hubs.' },
        { title: 'Our Commitment', desc: 'Safe chemistry, transparent billing in BDT, and continuous preventive maintenance at every station.' },
      ].map((c) => (
        <div key={c.title} className="bg-white rounded-2xl p-8 border border-slate-200 space-y-3">
          <h3 className="text-xl font-bold text-[#0F3D2E]">{c.title}</h3>
          <p className="text-sm text-slate-600 leading-relaxed">{c.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

export const HowItWorksPage: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
    <div className="max-w-2xl">
      <p className="text-xs font-bold uppercase tracking-widest text-[#65A30D]">Step-by-Step</p>
      <h1 className="text-4xl font-extrabold font-display text-[#111827] mt-2">How Energy BD Works</h1>
      <p className="text-slate-600 mt-3">
        A straightforward 5-step lifecycle from registration to daily battery swaps.
      </p>
    </div>
    <div className="grid md:grid-cols-5 gap-4">
      {[
        { num: '1', title: 'Register', desc: 'Sign up online and receive your Energy BD membership card.', icon: CreditCard },
        { num: '2', title: 'Subscribe', desc: 'Pick a monthly plan tailored to your vehicle and route.', icon: Zap },
        { num: '3', title: 'Visit Station', desc: 'Ride to any active Energy BD swapping hub when low.', icon: MapPin },
        { num: '4', title: 'Swap Battery', desc: 'Return your depleted pack and receive a fully charged compatible pack.', icon: Repeat },
        { num: '5', title: 'Cycle Continues', desc: 'Returned batteries are inspected and recharged for the next driver.', icon: BatteryCharging },
      ].map((s) => {
        const Icon = s.icon;
        return (
          <div key={s.num} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#E6F4EF] text-[#0F3D2E] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-400">STEP {s.num}</span>
            </div>
            <h3 className="font-bold text-lg text-[#111827]">{s.title}</h3>
            <p className="text-sm text-slate-600">{s.desc}</p>
          </div>
        );
      })}
    </div>
  </div>
);

export const TechnologyPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['public-battery-models'],
    queryFn: async () => (await api.get('/battery-models/')).data.results as BatteryModel[],
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-[#65A30D]">Battery Engineering</p>
        <h1 className="text-4xl font-extrabold font-display text-[#111827] mt-2">
          Standardized LiFePO4 Battery Packs
        </h1>
        <p className="text-slate-600 mt-3">
          Every Energy BD battery is company-owned, serialized, and maintained under strict quality standards.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {(data || []).map((m) => (
            <div key={m.id} className="bg-white rounded-2xl p-7 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-[#E6F4EF] text-[#0F3D2E] text-xs font-bold">
                  {m.chemistry}
                </span>
                <span className="text-xs font-semibold text-slate-500">{m.cycle_life} cycles</span>
              </div>
              <h3 className="text-xl font-bold font-display text-[#111827]">{m.name}</h3>
              <p className="text-sm text-slate-600">{m.description}</p>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-sm">
                <div>
                  <p className="text-xs text-slate-400">Voltage</p>
                  <p className="font-bold text-[#111827]">{m.voltage} V</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Capacity</p>
                  <p className="font-bold text-[#111827]">{m.capacity_ah} Ah ({m.capacity_kwh} kWh)</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Weight</p>
                  <p className="font-bold text-[#111827]">{m.weight_kg} kg</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Vehicles</p>
                  <p className="font-semibold text-xs text-slate-700">{m.compatible_vehicles}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const StationsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const { data, isLoading } = useQuery({
    queryKey: ['public-stations-all'],
    queryFn: async () => (await api.get('/stations/')).data.results as Station[],
  });

  const stations = (data || []).filter((s) => {
    const matchCity = !city || s.city === city;
    const q = search.toLowerCase();
    const matchSearch = !q || s.name.toLowerCase().includes(q) || s.address.toLowerCase().includes(q) || s.area.toLowerCase().includes(q);
    return matchCity && matchSearch;
  });

  const cities = Array.from(new Set((data || []).map((s) => s.city)));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#65A30D]">Station Network</p>
          <h1 className="text-4xl font-extrabold font-display text-[#111827] mt-1">Our Swapping Stations</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search area or station..."
              className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
          </div>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="">All Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <>
          <StationMap stations={stations} height="420px" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stations.map((st) => (
              <div key={st.id} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-[#65A30D]">{st.code}</span>
                    <h3 className="text-lg font-bold text-[#111827]">{st.name}</h3>
                  </div>
                  <StatusBadge status={st.status} />
                </div>
                <p className="text-sm text-slate-600">{st.address}</p>
                <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
                  <p className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {st.operating_hours}</p>
                  <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {st.phone}</p>
                  <p className="font-semibold text-[#0F3D2E] pt-1">
                    Available Batteries: {st.available_batteries_count} / {st.capacity}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const PricingPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['public-plans-page'],
    queryFn: async () => (await api.get('/plans/')).data.results as SubscriptionPlan[],
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-widest text-[#65A30D]">Transparent BDT Pricing</p>
        <h1 className="text-4xl font-extrabold font-display text-[#111827] mt-2">
          Subscription Plans for Every Rider
        </h1>
        <p className="text-slate-600 mt-3">
          No hidden battery deposits. Pick a monthly plan and swap at any compatible station.
        </p>
      </div>
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid md:grid-cols-3 gap-8">
          {(data || []).map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl p-8 border flex flex-col justify-between ${
                plan.is_popular ? 'bg-[#0F3D2E] text-white border-[#0F3D2E] shadow-xl' : 'bg-white border-slate-200'
              }`}
            >
              <div>
                <h3 className="text-xl font-bold font-display">{plan.name}</h3>
                <p className={`text-sm mt-1 ${plan.is_popular ? 'text-emerald-100/80' : 'text-slate-500'}`}>
                  {plan.description}
                </p>
                <div className="my-6">
                  <span className="text-4xl font-extrabold font-display">৳{Number(plan.price_bdt).toLocaleString()}</span>
                  <span className="text-sm opacity-75"> / {plan.duration_days} days</span>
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
                className={`w-full text-center py-3 rounded-xl font-bold text-sm ${
                  plan.is_popular ? 'bg-[#A3E635] text-[#0F3D2E]' : 'bg-[#0F3D2E] text-white'
                }`}
              >
                Subscribe Now
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const items = [
    { q: 'How do I get an Energy BD membership card?', a: 'Register online or at any Energy BD station. Once your profile is verified, an operations admin assigns and activates your unique membership card.' },
    { q: 'Can I swap batteries at any station?', a: 'Yes! As long as the station has charged batteries compatible with your subscription plan, you can swap at any active Energy BD hub.' },
    { q: 'What payment methods are accepted?', a: 'We accept bKash, Nagad, debit/credit cards, bank transfers, and cash payments at authorized hubs.' },
    { q: 'What happens when my subscription expires?', a: 'You can renew your subscription directly from your Customer Dashboard before or after expiration to continue swapping.' },
    { q: 'What if my membership card is lost?', a: 'Contact support or visit a station immediately. Our admins can block the lost card and issue a replacement card.' },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-[#65A30D]">Help Center</p>
        <h1 className="text-4xl font-extrabold font-display text-[#111827] mt-2">Frequently Asked Questions</h1>
      </div>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.q} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-2">
            <h3 className="font-bold text-lg text-[#111827] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0F3D2E] shrink-0" />
              {item.q}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed pl-7">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid md:grid-cols-2 gap-12">
      <div className="space-y-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#65A30D]">Contact Us</p>
        <h1 className="text-4xl font-extrabold font-display text-[#111827]">Get in Touch with Energy BD</h1>
        <p className="text-slate-600 leading-relaxed">
          Have questions about fleet partnerships, station locations, or membership plans? Our Dhaka operations team is ready to help.
        </p>
        <div className="space-y-4 pt-2 text-sm text-slate-700">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-[#0F3D2E]" />
            <span>Plot 14, Toyenbee Circular Road, Motijheel, Dhaka 1000</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-[#0F3D2E]" />
            <span>+880 1711-000100</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-[#0F3D2E]" />
            <span>support@energybd.com</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-xs">
        {sent ? (
          <div className="text-center py-12 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-xl font-bold text-[#111827]">Message Received</h3>
            <p className="text-sm text-slate-600">Thank you for contacting Energy BD. Our support team will respond within 24 hours.</p>
            <button onClick={() => setSent(false)} className="text-sm font-bold text-[#0F3D2E] hover:underline">
              Send another message
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input required className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" placeholder="Your name" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone or Email</label>
              <input required className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" placeholder="+880 1XXX-XXXXXX" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
              <textarea required rows={4} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" placeholder="How can we help?" />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0F3D2E] text-white font-bold text-sm hover:bg-[#165B44]"
            >
              <Send className="w-4 h-4" /> Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
