import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Bell } from 'lucide-react';
import { api } from '../../lib/api';
import { LoadingSpinner, StatCard, StatusBadge } from '../../components/ui/Components';

export const CustomerOverview: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['customer-dashboard'],
    queryFn: async () => (await api.get('/dashboard/customer/')).data,
  });

  if (isLoading) return <LoadingSpinner label="Loading portal" />;
  if (!data) return null;

  const sub = data.active_subscription;
  const card = data.active_card;
  const batteries = data.assigned_batteries || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-[#171717]">Customer overview</h1>
          <p className="text-sm text-[#737373] mt-0.5">
            Member ID <span className="font-mono text-[#171717]">{data.customer_code}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/customer/stations"
            className="px-4 h-9 inline-flex items-center rounded-lg border border-[#171717]/10 bg-white text-sm font-medium text-[#171717] hover:bg-[#F4F4F5] transition-colors duration-150"
          >
            Find station
          </Link>
          <Link
            to="/customer/plans"
            className="px-4 h-9 inline-flex items-center rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44] transition-colors duration-150"
          >
            {sub ? 'Manage plan' : 'Subscribe'}
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          accent
          title="Active plan"
          value={sub ? sub.plan_name : 'None'}
          subtitle={sub ? `Expires ${sub.end_date}` : 'No active subscription'}
        />
        <StatCard
          title="Membership card"
          value={card ? card.card_number : data.verification_status === 'REJECTED' ? 'Rejected' : 'Pending'}
          subtitle={
            card
              ? `Status: ${card.status}`
              : data.verification_status === 'REJECTED'
              ? 'Contact support for verification'
              : 'Pending admin verification'
          }
        />
        <StatCard
          title="Assigned battery"
          value={batteries.length > 0 ? batteries[0].battery_code : 'None'}
          subtitle={batteries.length > 0 ? `${batteries[0].model_name} · ${batteries[0].voltage}V` : 'Issued at first swap'}
        />
        <StatCard
          title="Total swaps"
          value={data.total_swaps}
          subtitle={`${data.unread_notifications} unread notifications`}
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Membership Card & Battery Details */}
        <div className="lg:col-span-5 bg-white rounded-xl p-6 border border-[#171717]/8 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-base text-[#171717]">Membership and battery</h3>
            <StatusBadge status={data.verification_status || data.account_status} />
          </div>

          <div className="p-5 rounded-xl bg-[#0F3D2E] text-white space-y-5 border border-[#08241B]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${card ? 'bg-[#A3E635]' : 'bg-[#F59E0B]'}`} />
                <span className="text-xs font-medium text-white/80">Energy BD Membership</span>
              </div>
              <span className="font-mono text-xs text-[#A3E635]">
                {card ? card.status : data.verification_status === 'REJECTED' ? 'REJECTED' : 'PENDING VERIFICATION'}
              </span>
            </div>
            <p className="text-xl font-mono tracking-wider tabular-nums">
              {card ? card.card_number : 'PENDING-ADMIN-VERIFY'}
            </p>
            <div className="flex justify-between text-xs text-white/75 pt-2 border-t border-white/10">
              <span className="font-mono">{data.customer_code}</span>
              <span className="font-mono">
                {card?.expires_at ? `Exp ${card.expires_at}` : 'Awaiting admin verification'}
              </span>
            </div>
          </div>

          {batteries.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#737373]">Currently held battery</p>
              {batteries.map((b: any) => (
                <div key={b.id} className="p-4 rounded-lg bg-[#F4F4F5] border border-[#171717]/8 flex items-center justify-between">
                  <div>
                    <p className="font-mono text-sm font-medium text-[#171717]">{b.battery_code}</p>
                    <p className="text-xs text-[#525252] mt-0.5">
                      {b.model_name} · {b.voltage}V {b.capacity_ah}Ah
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#525252] tabular-nums">
                    {b.cycle_count} cycles
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#737373]">No battery currently assigned to your account.</p>
          )}
        </div>

        {/* Recent Swap Transactions */}
        <div className="lg:col-span-7 bg-white rounded-xl p-6 border border-[#171717]/8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-base text-[#171717]">Recent swap transactions</h3>
            <Link to="/customer/swaps" className="text-xs font-medium text-[#0F3D2E] hover:underline inline-flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
          {(data.recent_swaps || []).length === 0 ? (
            <p className="text-sm text-[#737373] py-6 text-center">No swap transactions recorded yet.</p>
          ) : (
            <div className="divide-y divide-[#171717]/8">
              {data.recent_swaps.slice(0, 5).map((sw: any) => (
                <div key={sw.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#171717]">{sw.station_name}</p>
                    <p className="text-xs text-[#737373] mt-0.5">
                      <span className="font-mono">{sw.transaction_code}</span> · Issued{' '}
                      <span className="font-mono text-[#171717]">{sw.issued_battery_code}</span>
                      {sw.returned_battery_code && (
                        <>
                          {' '}· Returned <span className="font-mono">{sw.returned_battery_code}</span>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <StatusBadge status={sw.status} />
                    <p className="font-mono text-[11px] text-[#737373] mt-1 tabular-nums">
                      {new Date(sw.swap_time).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {data.unread_notifications > 0 && (
            <Link
              to="/customer/notifications"
              className="flex items-center justify-between p-3 rounded-lg bg-[#FFFBEB] border border-[#D97706]/20 text-[#92400E] text-xs font-medium"
            >
              <span className="flex items-center gap-2">
                <Bell className="w-4 h-4" strokeWidth={1.5} /> {data.unread_notifications} unread notification(s)
              </span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
