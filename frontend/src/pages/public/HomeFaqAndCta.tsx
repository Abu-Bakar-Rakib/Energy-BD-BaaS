import React from 'react';
import { Link } from 'react-router-dom';
import { BatteryCharging, ChevronDown } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const FAQS = [
  {
    qBn: 'আমাকে কি আলাদা করে ব্যাটারি কিনতে হবে?',
    aBn: 'না। সব ব্যাটারি Energy BD-র মালিকানায় থাকে। আপনি শুধু মেম্বারশিপ কার্ড ও মাসিক প্ল্যান নিয়ে ব্যাটারি ব্যবহার করবেন।',
    qEn: 'Do I have to buy a battery to join?',
    aEn: 'No. Energy BD owns and maintains every battery pack. You pay only for your monthly BDT subscription plan.',
  },
  {
    qBn: 'স্টেশনে ব্যাটারি বদল করতে কত সময় লাগে?',
    aBn: 'মাত্র ২ মিনিটের কম। কার্ড দেখালেই অপারেটর খালি ব্যাটারি রেখে ফুল চার্জড ব্যাটারি দেবেন।',
    qEn: 'How long does one battery swap take?',
    aEn: 'Under 2 minutes. Present your membership card to hand in your empty pack and collect a charged one.',
  },
  {
    qBn: 'কোন কোন গাড়িতে এই ব্যাটারি ব্যবহার করা যায়?',
    aBn: '48V, 60V ও 72V LiFePO4 প্যাকের ইজিবাইক, ই-রিকশা, ডেলিভারি স্কুটার এবং কার্গো ইভি।',
    qEn: 'Which electric vehicles are supported?',
    aEn: 'Easybikes, e-rickshaws, delivery scooters, and cargo EVs matching 48V, 60V, or 72V LiFePO4 packs.',
  },
  {
    qBn: 'মাসিক প্ল্যান কীভাবে পরিশোধ করবো?',
    aBn: 'bKash, Nagad, কার্ড অথবা অনুমোদিত Energy BD স্টেশনে নগদ টাকায় পরিশোধ করা যায়।',
    qEn: 'How can I pay for my monthly plan?',
    aEn: 'You can pay in BDT via bKash, Nagad, debit/credit card, or cash at authorized hubs.',
  },
];

export const HomeFaqAndCta: React.FC<{
  openFaq: number | null;
  setOpenFaq: React.Dispatch<React.SetStateAction<number | null>>;
}> = ({ openFaq, setOpenFaq }) => {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';

  return (
    <>
      <section className="py-12 max-w-3xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#171717] text-balance">
            {isBn ? 'সচরাচর জিজ্ঞাসা' : 'Frequently asked questions'}
          </h2>
          <Link to="/faq" className="min-h-[44px] inline-flex items-center text-sm font-medium text-[#0F3D2E] hover:underline shrink-0">
            {isBn ? 'সব প্রশ্ন দেখুন' : 'All FAQs'}
          </Link>
        </div>
        <div className="divide-y divide-[#171717]/12 border-y border-[#171717]/12">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.qEn} className="py-2.5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`home-faq-panel-${idx}`}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full text-left flex items-center justify-between gap-3 text-base font-medium text-[#171717] min-h-[44px] py-1.5"
                >
                  <span>{isBn ? item.qBn : item.qEn}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#404040] shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                    strokeWidth={1.75}
                  />
                </button>
                {isOpen && (
                  <p id={`home-faq-panel-${idx}`} className="mt-1 pb-2 text-sm text-[#404040] leading-relaxed">
                    {isBn ? item.aBn : item.aEn}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-12 bg-[#0F3D2E] text-white dark-surface">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-balance">
              {isBn ? 'আজই ব্যাটারি বদলের জন্য নিবন্ধন করুন' : 'Ready to swap batteries in 2 minutes?'}
            </h2>
            <p className="text-sm text-[#E5E5E5]">
              {isBn
                ? 'অনলাইনে ফর্ম পূরণ করুন; এডমিন যাচাই শেষে আপনার মেম্বারশিপ কার্ড চালু হবে।'
                : 'Register online, complete admin verification, and swap at any active Energy BD hub.'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/register" className="min-h-[44px] px-6 inline-flex items-center justify-center rounded-lg bg-[#A3E635] text-[#0F3D2E] font-medium text-sm hover:bg-[#84CC16] lime-cta">
              {isBn ? 'নিবন্ধন করুন' : 'Register'}
            </Link>
            <Link to="/stations" className="min-h-[44px] px-6 inline-flex items-center justify-center rounded-lg border border-white/25 text-white font-medium text-sm hover:bg-white/10">
              <BatteryCharging className="w-4 h-4 mr-2" strokeWidth={1.75} />
              {isBn ? 'স্টেশন খুঁজুন' : 'Find a station'}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
