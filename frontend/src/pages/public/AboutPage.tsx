import React from 'react';

export const AboutPage: React.FC = () => (
  <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-12 space-y-8">
    <div className="max-w-3xl space-y-3">
      <p className="text-sm font-medium text-[#0F3D2E]">About Energy BD</p>
      <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717]">
        Clean energy infrastructure for Bangladesh transit
      </h1>
      <p className="text-base text-[#525252] leading-relaxed">
        Energy BD is a battery-sharing and battery-swapping company built to make electric mobility affordable and dependable across Bangladesh. By owning and maintaining every battery in our network, we remove upfront battery costs for easybike drivers and fleet operators.
      </p>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      {[
        { title: 'Mission', desc: 'Eliminate charging downtime and battery ownership risk for every electric vehicle operator in Bangladesh.' },
        { title: 'Business model', desc: 'Subscription-based Battery-as-a-Service backed by standardized LiFePO4 battery packs and staffed station hubs.' },
        { title: 'Operations', desc: 'Safe chemistry, transparent billing in BDT (bKash/Nagad), and continuous preventive maintenance at every station.' },
      ].map((c) => (
        <div key={c.title} className="bg-white rounded-xl p-6 border border-[#171717]/10 space-y-2">
          <h3 className="text-lg font-medium text-[#171717]">{c.title}</h3>
          <p className="text-sm text-[#525252] leading-relaxed">{c.desc}</p>
        </div>
      ))}
    </div>
  </div>
);
