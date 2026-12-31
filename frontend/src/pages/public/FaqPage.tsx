import React from 'react';
import { ShieldCheck } from 'lucide-react';

const FAQ_ITEMS = [
  { q: 'How do I get an Energy BD Membership Card / মেম্বারশিপ কার্ড?', a: 'Register online or at any Energy BD station. Once an operations admin verifies your account, your unique membership card is activated.' },
  { q: 'Can I swap batteries at any station?', a: 'Yes. As long as the station has charged batteries compatible with your subscription plan, you can swap at any active Energy BD hub.' },
  { q: 'What payment methods are accepted?', a: 'We accept bKash, Nagad, debit/credit cards, bank transfers, and cash payments at authorized hubs.' },
  { q: 'What happens when my subscription expires?', a: 'You can renew your subscription directly from your Customer Portal before or after expiration to continue swapping.' },
  { q: 'What if my membership card is lost?', a: 'Contact support or visit a station immediately. Our admins can block the lost card and issue a replacement card.' },
];

export const FaqPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-12 space-y-6">
    <div>
      <p className="text-sm font-medium text-[#0F3D2E]">Help center</p>
      <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717] mt-1">Frequently asked questions</h1>
    </div>
    <div className="space-y-4">
      {FAQ_ITEMS.map((item) => (
        <div key={item.q} className="bg-white rounded-xl p-6 border border-[#171717]/10 space-y-2">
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
