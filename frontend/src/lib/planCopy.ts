import { SubscriptionPlan } from '../types';

export interface HonestPlanCopy {
  desc: string;
  features: string[];
  voltages: string;
}

const BANNED_PATTERN =
  /chattogram|unlimited|priority|24\/7|roadside|most popular|আনলিমিটেড|জনপ্রিয়|জনপ্রিয়|চট্টগ্রাম/i;

export function formatSwapQuota(swapLimit: number | null | undefined, isBn: boolean): string {
  if (swapLimit && swapLimit > 0) {
    return isBn ? `সাইকেলে সর্বোচ্চ ${swapLimit}টি বদল` : `Up to ${swapLimit} swaps/cycle`;
  }
  return isBn ? 'দৈনিক নিয়মিত বদল সুবিধা' : 'Regular daily swap access';
}

export function getHonestPlanCopy(
  plan: SubscriptionPlan,
  isBn: boolean,
  hasActiveStations: boolean
): HonestPlanCopy {
  const voltages = (plan.compatible_models_detail || []).map((m) => `${Number(m.voltage)}V`).join(' / ');
  const stationLabel = isBn
    ? hasActiveStations
      ? 'সক্রিয় ঢাকা সোয়্যাপিং হাব নেটওয়ার্ক'
      : 'ঢাকায় শিগগিরই আসছে'
    : hasActiveStations
      ? 'Active Dhaka hub network'
      : 'Launching soon in Dhaka';

  if (plan.slug === 'rider-lite') {
    return {
      desc: isBn
        ? 'পার্ট-টাইম ডেলিভারি ও ব্যক্তিগত ইভির জন্য সাশ্রয়ী মাসিক প্ল্যান।'
        : 'Monthly plan for part-time delivery riders and personal e-bikes.',
      features: isBn
        ? ['মাসে সর্বোচ্চ ৩০টি ব্যাটারি বদল', '48V 30Ah LiFePO4 ব্যাটারি অ্যাক্সেস', stationLabel, 'স্টেশন অপারেটর সহায়তা']
        : ['Up to 30 battery swaps/month', '48V 30Ah LiFePO4 pack access', stationLabel, 'Station operator support'],
      voltages,
    };
  }

  if (plan.slug === 'easybike-pro') {
    return {
      desc: isBn
        ? 'দৈনিক যাত্রীবাহী ইজিবাইক চালকদের উপযোগী মাসিক\u00A0প্ল্যান।'
        : 'Monthly plan built for daily passenger Easybike drivers.',
      features: isBn
        ? ['দৈনিক নিয়মিত ব্যাটারি বদল সুবিধা', '60V 45Ah হাই-টর্ক ব্যাটারি অ্যাক্সেস', stationLabel, 'ড্রাইভার হেল্পলাইন ও স্টেশন সহায়তা']
        : ['Regular daily swap access', '60V 45Ah high-torque pack access', stationLabel, 'Driver helpline & station support'],
      voltages,
    };
  }

  if (plan.slug === 'fleet-commercial') {
    return {
      desc: isBn
        ? 'কার্গো ইভি ও বাণিজ্যিক ফ্লিটের ভারী কাজের উপযোগী মাসিক প্ল্যান।'
        : 'Monthly plan built for cargo EVs and commercial logistics routes.',
      features: isBn
        ? ['বাণিজ্যিক রুটে নিয়মিত বদল সুবিধা', '72V 60Ah হেভি-ডিউটি ব্যাটারি অ্যাক্সেস', 'ফ্লিট অ্যাকাউন্ট সহায়তা', stationLabel]
        : ['Regular commercial swap access', '72V 60Ah heavy-duty pack access', 'Fleet coordination support', stationLabel],
      voltages,
    };
  }

  const cleanDesc = BANNED_PATTERN.test(plan.description || '')
    ? isBn
      ? 'মাসিক ব্যাটারি-অ্যাজ-এ-সার্ভিস প্ল্যান।'
      : 'Monthly Battery-as-a-Service plan.'
    : plan.description;

  const cleanFeatures = (plan.features || []).filter((f) => !BANNED_PATTERN.test(f));

  return {
    desc: cleanDesc,
    features: cleanFeatures.length > 0 ? cleanFeatures : [formatSwapQuota(plan.swap_limit, isBn), stationLabel],
    voltages,
  };
}
