import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BatteryCharging,
  Check,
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
  <div className="max-w-[1280px] mx-auto px-6 py-16 space-y-12">
    <div className="max-w-3xl space-y-3">
      <p className="text-sm font-medium text-[#0F3D2E]">About Energy BD</p>
      <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717]">
        Clean energy infrastructure for Bangladesh transit
      </h1>
      <p className="text-base text-[#525252] leading-relaxed">
        Energy BD is a battery-sharing and battery-swapping company built to make electric mobility affordable and dependable across Bangladesh. By owning and maintaining every battery in our network, we remove upfront battery costs for drivers and fleet operators.
      </p>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      {[
        { title: 'Mission', desc: 'Eliminate charging downtime and battery ownership risk for every electric vehicle operator in Bangladesh.' },
        { title: 'Business model', desc: 'Subscription-based Battery-as-a-Service backed by standardized LiFePO4 battery packs and staffed station hubs.' },
        { title: 'Operations', desc: 'Safe chemistry, transparent billing in BDT, and continuous preventive maintenance at every station.' },
      ].map((c) => (
        <div key={c.title} className="bg-white rounded-xl p-6 border border-[#171717]/8 space-y-2">
          <h3 className="text-lg font-medium text-[#171717]">{c.title}</h3>
          <p className="text-sm text-[#525252] leading-relaxed">{c.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

export const HowItWorksPage: React.FC = () => (
  <div className="max-w-[1280px] mx-auto px-6 py-16 space-y-10">
    <div className="max-w-2xl">
      <p className="text-sm font-medium text-[#0F3D2E]">Workflow</p>
      <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717] mt-1">How Energy BD works</h1>
      <p className="text-base text-[#525252] mt-2">
        Five steps from registration to daily battery swaps.
      </p>
    </div>
    <div className="grid md:grid-cols-5 gap-4">
      {[
        { num: '01', title: 'Register', desc: 'Sign up online and receive your Energy BD membership card.', icon: CreditCard },
        { num: '02', title: 'Subscribe', desc: 'Pick a monthly plan tailored to your vehicle and route.', icon: Zap },
        { num: '03', title: 'Visit station', desc: 'Ride to any active Energy BD swapping hub when low.', icon: MapPin },
        { num: '04', title: 'Swap battery', desc: 'Return your depleted pack and receive a charged compatible pack.', icon: Repeat },
        { num: '05', title: 'Cycle continues', desc: 'Returned batteries are inspected and recharged for the next driver.', icon: BatteryCharging },
      ].map((s) => {
        const Icon = s.icon;
        return (
          <div key={s.num} className="bg-white rounded-xl p-5 border border-[#171717]/8 space-y-3">
            <div className="flex items-center justify-between">
              <Icon className="w-[18px] h-[18px] text-[#525252]" strokeWidth={1.5} />
              <span className="font-mono text-xs text-[#737373]">{s.num}</span>
            </div>
            <h3 className="font-medium text-base text-[#171717]">{s.title}</h3>
            <p className="text-sm text-[#525252] leading-relaxed">{s.desc}</p>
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
    <div className="max-w-[1280px] mx-auto px-6 py-16 space-y-10">
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-[#0F3D2E]">Battery engineering</p>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717] mt-1">
          Standardized LiFePO4 battery packs
        </h1>
        <p className="text-base text-[#525252] mt-2">
          Every Energy BD battery is company-owned, serialized, and maintained under strict quality standards.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {(data || []).map((m) => (
            <div key={m.id} className="bg-white rounded-xl p-6 border border-[#171717]/8 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-[#F4F4F5] text-[#171717] border border-[#171717]/8">
                  {m.chemistry}
                </span>
                <span className="font-mono text-xs text-[#737373] tabular-nums">{m.cycle_life} cycles</span>
              </div>
              <h3 className="font-mono text-lg font-medium text-[#171717]">{m.name}</h3>
              <p className="text-sm text-[#525252] leading-relaxed">{m.description}</p>
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#171717]/8 text-sm">
                <div>
                  <p className="text-xs text-[#737373]">Voltage</p>
                  <p className="font-mono font-medium tabular-nums text-[#171717]">{m.voltage} V</p>
                </div>
                <div>
                  <p className="text-xs text-[#737373]">Capacity</p>
                  <p className="font-mono font-medium tabular-nums text-[#171717]">{m.capacity_ah} Ah ({m.capacity_kwh} kWh)</p>
                </div>
                <div>
                  <p className="text-xs text-[#737373]">Weight</p>
                  <p className="font-mono font-medium tabular-nums text-[#171717]">{m.weight_kg} kg</p>
                </div>
                <div>
                  <p className="text-xs text-[#737373]">Vehicles</p>
                  <p className="text-xs text-[#525252]">{m.compatible_vehicles}</p>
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
    <div className="max-w-[1280px] mx-auto px-6 py-16 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#0F3D2E]">Station network</p>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717] mt-1">Swapping stations</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="pl-9 pr-4 h-9 rounded-lg border border-[#171717]/10 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
          </div>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="px-3 h-9 rounded-lg border border-[#171717]/10 bg-white text-sm"
          >
            <option value="">All cities</option>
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
              <div key={st.id} className="bg-white rounded-xl p-5 border border-[#171717]/8 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs text-[#737373]">{st.code}</span>
                    <h3 className="text-base font-medium text-[#171717]">{st.name}</h3>
                  </div>
                  <StatusBadge status={st.status} />
                </div>
                <p className="text-sm text-[#525252]">{st.address}</p>
                <div className="text-xs text-[#737373] space-y-1.5 pt-3 border-t border-[#171717]/8">
                  <p className="flex items-center gap-2"><Clock className="w-4 h-4" strokeWidth={1.5} /> {st.operating_hours}</p>
                  <p className="flex items-center gap-2"><Phone className="w-4 h-4" strokeWidth={1.5} /> <span className="font-mono">{st.phone}</span></p>
                  <p className="font-medium text-[#171717] pt-1 tabular-nums">
                    Available batteries: {st.available_batteries_count} / {st.capacity}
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
    <div className="max-w-[1280px] mx-auto px-6 py-16 space-y-12">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-[#0F3D2E]">Pricing</p>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717] mt-1">
          Monthly subscription plans
        </h1>
        <p className="text-base text-[#525252] mt-2">
          No battery deposits. Pick a monthly plan and swap at any compatible station.
        </p>
      </div>
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {(data || []).map((plan) => (
            <div
              key={plan.id}
              className={`rounded-xl p-6 border flex flex-col justify-between ${
                plan.is_popular ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]' : 'bg-white border-[#171717]/8'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">{plan.name}</h3>
                  {plan.is_popular && <span className="text-xs font-medium text-[#A3E635]">Popular</span>}
                </div>
                <p className={`text-sm mt-1.5 ${plan.is_popular ? 'text-white/75' : 'text-[#525252]'}`}>
                  {plan.description}
                </p>
                <div className="my-6">
                  <span className="text-3xl font-medium tabular-nums">৳{Number(plan.price_bdt).toLocaleString()}</span>
                  <span className={`text-xs ${plan.is_popular ? 'text-white/70' : 'text-[#737373]'}`}> / {plan.duration_days} days</span>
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
                  plan.is_popular ? 'bg-[#A3E635] text-[#0F3D2E]' : 'bg-[#171717] text-white'
                }`}
              >
                Subscribe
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
    { q: 'Can I swap batteries at any station?', a: 'Yes. As long as the station has charged batteries compatible with your subscription plan, you can swap at any active Energy BD hub.' },
    { q: 'What payment methods are accepted?', a: 'We accept bKash, Nagad, debit/credit cards, bank transfers, and cash payments at authorized hubs.' },
    { q: 'What happens when my subscription expires?', a: 'You can renew your subscription directly from your Customer Portal before or after expiration to continue swapping.' },
    { q: 'What if my membership card is lost?', a: 'Contact support or visit a station immediately. Our admins can block the lost card and issue a replacement card.' },
  ];

  return (
    <div className="max-w-3xl mx-auto px-6 py-16 space-y-8">
      <div>
        <p className="text-sm font-medium text-[#0F3D2E]">Help center</p>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717] mt-1">Frequently asked questions</h1>
      </div>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.q} className="bg-white rounded-xl p-6 border border-[#171717]/8 space-y-2">
            <h3 className="font-medium text-base text-[#171717] flex items-center gap-2.5">
              <ShieldCheck className="w-[18px] h-[18px] text-[#525252] shrink-0" strokeWidth={1.5} />
              {item.q}
            </h3>
            <p className="text-sm text-[#525252] leading-relaxed pl-7">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [sent, setSent] = useState(false);

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-16 grid md:grid-cols-2 gap-12">
      <div className="space-y-5">
        <p className="text-sm font-medium text-[#0F3D2E]">Contact</p>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717]">Get in touch with Energy BD</h1>
        <p className="text-base text-[#525252] leading-relaxed">
          Questions about fleet partnerships, station locations, or membership plans? Reach our Dhaka operations team.
        </p>
        <div className="space-y-3 pt-2 text-sm text-[#525252]">
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-[#737373]" strokeWidth={1.5} />
            <span>Plot 14, Toyenbee Circular Road, Motijheel, Dhaka 1000</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-[#737373]" strokeWidth={1.5} />
            <span className="font-mono">+880 1711-000100</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-[#737373]" strokeWidth={1.5} />
            <span>support@energybd.com</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-[#171717]/8">
        {sent ? (
          <div className="text-center py-12 space-y-3">
            <Check className="w-8 h-8 text-[#16A34A] mx-auto" strokeWidth={1.5} />
            <h3 className="text-lg font-medium text-[#171717]">Message received</h3>
            <p className="text-sm text-[#525252]">Our support team will respond within 24 hours.</p>
            <button onClick={() => setSent(false)} className="text-sm font-medium text-[#0F3D2E] hover:underline">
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
              <label className="block text-xs font-medium text-[#525252] mb-1">Full name</label>
              <input required className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm" placeholder="Your name" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525252] mb-1">Phone or email</label>
              <input required className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm" placeholder="+880 1711-000100" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525252] mb-1">Message</label>
              <textarea required rows={4} className="w-full p-3 rounded-lg border border-[#171717]/10 text-sm" placeholder="How can we help" />
            </div>
            <button
              type="submit"
              className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F3D2E] text-white font-medium text-sm hover:bg-[#165B44] transition-colors duration-150"
            >
              <Send className="w-4 h-4" strokeWidth={1.5} /> Send message
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
