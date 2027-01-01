import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, MapPin } from 'lucide-react';
import { Station, SubscriptionPlan } from '../../types';
import { StationMap } from '../../components/StationMap';
import { useLanguage } from '../../context/LanguageContext';
import { EmptyState, StatusBadge } from '../../components/ui/Components';
import { HomeFaqAndCta } from './HomeFaqAndCta';

function getPlanRolloutCopy(plan: SubscriptionPlan, isBn: boolean) {
  const voltages = (plan.compatible_models_detail || []).map((m) => `${Number(m.voltage)}V`).join(' / ');
  if (plan.slug === 'rider-lite') {
    return {
      desc: isBn
        ? 'পার্ট-টাইম ডেলিভারি ও ব্যক্তিগত ইভির সাশ্রয়ী প্ল্যান।'
        : 'Monthly plan for part-time delivery riders.',
      features: isBn
        ? ['মাসে সর্বোচ্চ ৩০টি ব্যাটারি বদল', '48V 30Ah LiFePO4 ব্যাটারি অ্যাক্সেস', 'ঢাকা সোয়্যাপিং হাব নেটওয়ার্ক', 'স্টেশন অপারেটর সহায়তা']
        : ['Up to 30 battery swaps/month', '48V 30Ah LiFePO4 pack access', 'Dhaka hub network rollout', 'Operator desk support'],
      voltages,
    };
  }
  if (plan.slug === 'easybike-pro') {
    return {
      desc: isBn
        ? 'দৈনিক যাত্রীবাহী ইজিবাইক চালকদের সবচেয়ে জনপ্রিয়\u00A0প্ল্যান।'
        : 'Popular daily plan for Easybike drivers.',
      features: isBn
        ? ['আনলিমিটেড ব্যাটারি বদল সুবিধা', '60V 45Ah হাই-টর্ক ব্যাটারি অ্যাক্সেস', 'হাব থেকে দ্রুত বদলের সুবিধা', 'ড্রাইভার হেল্পলাইন সাপোর্ট']
        : ['Unlimited battery swaps', '60V 45Ah high-torque pack access', 'Priority station turnaround', 'Driver support helpline'],
      voltages,
    };
  }
  if (plan.slug === 'fleet-commercial') {
    return {
      desc: isBn
        ? 'কার্গো ইভি ও বাণিজ্যিক ফ্লিটের ভারী কাজের উপযোগী।'
        : 'Built for cargo EV and commercial operations.',
      features: isBn
        ? ['আনলিমিটেড ব্যাটারি বদল', '72V 60Ah হেভি-ডিউটি ব্যাটারি', 'ফ্লিট অ্যাকাউন্ট সহায়তা', 'মাল্টি-স্টেশন ব্যবহার সুবিধা']
        : ['Unlimited battery swaps', '72V 60Ah heavy-duty pack access', 'Fleet coordination support', 'Multi-station network access'],
      voltages,
    };
  }
  return {
    desc: plan.description,
    features: plan.features || [],
    voltages,
  };
}

interface HomeNetworkSectionsProps {
  stations: Station[];
  plans: SubscriptionPlan[];
  loadingStations: boolean;
  loadingPlans: boolean;
  stationsError: boolean;
  plansError: boolean;
  onRetryStations: () => void;
  onRetryPlans: () => void;
  openFaq: number | null;
  setOpenFaq: React.Dispatch<React.SetStateAction<number | null>>;
}

export const HomeNetworkSections: React.FC<HomeNetworkSectionsProps> = ({
  stations,
  plans,
  loadingStations,
  loadingPlans,
  stationsError,
  plansError,
  onRetryStations,
  onRetryPlans,
  openFaq,
  setOpenFaq,
}) => {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const navigate = useNavigate();

  const sortedStations = [...stations].sort((a, b) =>
    a.status === 'ACTIVE' && b.status !== 'ACTIVE' ? -1 : b.status === 'ACTIVE' && a.status !== 'ACTIVE' ? 1 : 0
  );

  return (
    <>
      <section className="py-12 bg-white border-y border-[#171717]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#0F3D2E]">{isBn ? 'কাছের স্টেশন' : 'Swapping network'}</p>
              <h2 className="text-3xl font-medium tracking-tight text-[#171717] mt-1 text-balance">
                {isBn ? 'বাংলাদেশ জুড়ে সোয়্যাপিং হাব' : 'Swapping hubs across Bangladesh'}
              </h2>
            </div>
            <Link
              to="/stations"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline"
            >
              {isBn ? 'সব স্টেশন দেখুন' : 'View all stations'} <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>

          {loadingStations ? (
            <div role="status" className="h-[340px] w-full rounded-xl bg-[#F4F4F5] border border-[#171717]/10 animate-pulse flex items-center justify-center">
              <span className="text-sm text-[#404040]">{isBn ? 'স্টেশন লোড হচ্ছে...' : 'Loading stations...'}</span>
            </div>
          ) : stationsError ? (
            <EmptyState
              title={isBn ? 'স্টেশন তথ্য লোড করা যায়নি' : 'Could not load stations'}
              description={isBn ? 'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।' : 'Please check your connection and try again.'}
              action={
                <button
                  type="button"
                  onClick={onRetryStations}
                  className="min-h-[44px] px-5 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
                >
                  {isBn ? 'আবার চেষ্টা করুন' : 'Retry'}
                </button>
              }
            />
          ) : sortedStations.length === 0 ? (
            <EmptyState
              title={isBn ? 'এলাকায় এখনো স্টেশন চালু হয়নি' : 'No stations active here yet'}
              description={
                isBn
                  ? 'ঢাকায় নতুন স্টেশন চালুর প্রস্তুতি চলছে। মাসিক প্ল্যান দেখুন বা আগে নিবন্ধন করুন।'
                  : 'New Dhaka hubs are launching soon. Check monthly plans or register early for updates.'
              }
              action={
                <>
                  <Link to="/pricing" className="min-h-[44px] px-4 inline-flex items-center rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]">
                    {isBn ? 'প্ল্যান দেখুন' : 'See plans'}
                  </Link>
                  <Link to="/register" className="min-h-[44px] px-4 inline-flex items-center rounded-lg border border-[#171717]/20 bg-white text-[#171717] text-sm font-medium hover:bg-[#F4F4F5]">
                    {isBn ? 'নিবন্ধন করুন' : 'Register'}
                  </Link>
                </>
              }
            />
          ) : (
            <div className="space-y-5">
              <StationMap stations={sortedStations} height="340px" onSelectStation={() => navigate('/stations')} />
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sortedStations.slice(0, 3).map((st) => (
                  <Link
                    key={st.id}
                    to="/stations"
                    className="rounded-xl p-4 border border-[#171717]/12 hover:border-[#0F3D2E] bg-[#FAFAFA] space-y-2 transition-colors block"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-sm font-medium text-[#171717]">
                        <MapPin className="w-4 h-4 text-[#0F3D2E] shrink-0" strokeWidth={1.75} />
                        <span>{st.name}</span>
                      </div>
                      <StatusBadge status={st.status} />
                    </div>
                    <p className="text-xs text-[#404040]">{st.area ? `${st.area}, ` : ''}{st.city}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-[#171717]/10 text-xs">
                      <span className="text-[#404040]">{st.operating_hours}</span>
                      <span className="font-mono font-medium text-[#0F3D2E]">
                        {st.available_batteries_count} packs ready
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="py-12 max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-[#0F3D2E]">{isBn ? 'মাসিক প্ল্যান' : 'Monthly plans'}</p>
            <h2 className="text-3xl font-medium tracking-tight text-[#171717] text-balance">
              {isBn ? 'স্বচ্ছ মাসিক মূল্য (টাকায়)' : 'Transparent pricing in BDT'}
            </h2>
            <p className="text-sm font-medium text-[#262626]">
              {isBn
                ? 'গ্যারেজে চার্জ দিতে রাতভর অপেক্ষা, এখানে মাত্র ২ মিনিটে ব্যাটারি বদল।'
                : 'Garage charging takes all night; swapping here takes just 2 minutes.'}
            </p>
          </div>
          <Link
            to="/pricing"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[#0F3D2E] hover:underline shrink-0"
          >
            {isBn ? 'সব প্ল্যান দেখুন' : 'All plans'} <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>

        {loadingPlans ? (
          <div role="status" className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="h-[380px] rounded-xl bg-white border border-[#171717]/10 animate-pulse" />
            ))}
            <span className="sr-only">Loading subscription plans</span>
          </div>
        ) : plansError ? (
          <EmptyState
            title={isBn ? 'প্ল্যান লোড করা যায়নি' : 'Could not load plans'}
            description={isBn ? 'সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে। আবার চেষ্টা করুন।' : 'Connection failed. Please retry.'}
            action={
              <button
                type="button"
                onClick={onRetryPlans}
                className="min-h-[44px] px-5 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
              >
                {isBn ? 'আবার চেষ্টা করুন' : 'Retry'}
              </button>
            }
          />
        ) : plans.length === 0 ? (
          <EmptyState
            title={isBn ? 'এখনো কোনো প্ল্যান প্রকাশিত হয়নি' : 'No subscription plans published yet'}
            description={isBn ? 'নতুন মাসিক প্ল্যানের জন্য শীঘ্রই দেখুন।' : 'Check back soon or contact support.'}
          />
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const info = getPlanRolloutCopy(plan, isBn);
              return (
                <div
                  key={plan.id}
                  className={`rounded-xl p-6 border flex flex-col justify-between ${
                    plan.is_popular ? 'bg-[#0F3D2E] text-white border-[#0F3D2E] dark-surface' : 'bg-white text-[#171717] border-[#171717]/15'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-medium">{plan.name}</h3>
                      {plan.is_popular && (
                        <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-white/15 text-[#D9F99D]">Popular</span>
                      )}
                    </div>
                    <p className={`text-sm mt-1.5 text-pretty ${plan.is_popular ? 'text-[#E5E5E5]' : 'text-[#404040]'}`}>
                      {info.desc}
                    </p>
                    <div className="my-5">
                      <span className="text-3xl font-medium tabular-nums">
                        ৳{Number(plan.price_bdt).toLocaleString('en-BD')}
                      </span>
                      <span className={`text-xs ${plan.is_popular ? 'text-[#E5E5E5]' : 'text-[#404040]'}`}>
                        {' '}/ {plan.duration_days} {isBn ? 'দিন' : 'days'}
                      </span>
                      <p className={`text-xs mt-1 font-mono ${plan.is_popular ? 'text-[#D9F99D]' : 'text-[#0F3D2E]'}`}>
                        {plan.swap_limit ? `${plan.swap_limit} swaps/cycle` : 'Unlimited swaps'}
                        {info.voltages ? ` · ${info.voltages}` : ''}
                      </p>
                    </div>
                    <ul className="space-y-2.5 text-sm mb-6">
                      {info.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <Check className={`w-4 h-4 shrink-0 mt-0.5 ${plan.is_popular ? 'text-[#A3E635]' : 'text-[#0F3D2E]'}`} strokeWidth={1.75} />
                          <span className={plan.is_popular ? 'text-white' : 'text-[#262626]'}>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <Link
                      to={`/register?plan=${encodeURIComponent(plan.slug)}`}
                      className={`w-full text-center min-h-[44px] inline-flex items-center justify-center rounded-lg font-medium text-sm transition-colors ${
                        plan.is_popular ? 'bg-[#A3E635] text-[#0F3D2E] hover:bg-[#84CC16] lime-cta' : 'bg-[#171717] text-white hover:bg-[#2E2E2E]'
                      }`}
                    >
                      {isBn ? 'নিবন্ধন করুন' : 'Register'}
                    </Link>
                    <p className={`text-xs text-center ${plan.is_popular ? 'text-[#E5E5E5]' : 'text-[#404040]'}`}>
                      {isBn ? 'এডমিন যাচাই শেষে কার্ড সক্রিয় হবে' : 'Activates after admin verification'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <HomeFaqAndCta openFaq={openFaq} setOpenFaq={setOpenFaq} />
    </>
  );
};
