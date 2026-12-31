import React from 'react';
import { CreditCard, HelpCircle, Phone, Repeat } from 'lucide-react';

export const CustomerSupportPage: React.FC = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">
        Swapping Guide &amp; Support / সাহায্য ও নিয়ম
      </h1>
      <p className="text-sm text-[#525252] mt-1">Simple rules for fast Easybike battery swaps.</p>
    </div>

    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl p-6 border border-[#171717]/10 space-y-4">
        <h3 className="font-semibold text-base text-[#0F3D2E] flex items-center gap-2">
          <Repeat className="w-5 h-5" /> How Battery Swap / ব্যাটারি বদল Works
        </h3>
        <ol className="list-decimal list-inside space-y-2.5 text-sm text-[#525252]">
          <li>Ensure your subscription plan is ACTIVE and your membership card is verified.</li>
          <li>Check nearby active stations in Nearby Stations for charged pack count.</li>
          <li>Ride to the station and show your Energy BD Membership Card to the operator.</li>
          <li>Hand over your depleted pack; collect a charged compatible battery pack.</li>
          <li>Check your swap receipt right away in Swap History.</li>
        </ol>
      </div>

      <div className="bg-white rounded-xl p-6 border border-[#171717]/10 space-y-4">
        <h3 className="font-semibold text-base text-[#0F3D2E] flex items-center gap-2">
          <HelpCircle className="w-5 h-5" /> Customer Support
        </h3>
        <p className="text-sm text-[#525252]">
          Need help with membership verification, bKash/Nagad payments, or station hours? Call us 7 days a week.
        </p>
        <div className="space-y-2.5 text-sm font-medium text-[#171717]">
          <p className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-[#0F3D2E]" /> Hotline: 01400334960
          </p>
          <p className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#0F3D2E]" /> Billing: billing@energybd.com
          </p>
        </div>
      </div>
    </div>
  </div>
);
