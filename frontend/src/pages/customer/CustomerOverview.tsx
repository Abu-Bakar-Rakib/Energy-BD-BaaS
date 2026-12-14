import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Battery, CreditCard, Repeat, ShieldCheck, ArrowRight, Bell } from 'lucide-react';
import { api } from '../../lib/api';
import { LoadingSpinner, StatCard, StatusBadge } from '../../components/ui/Components';

export const CustomerOverview: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['customer-dashboard'],
    queryFn: async () => (await api.get('/dashboard/customer/')).data,
  });

  if (isLoading) return <LoadingSpinner label="Loading your portal..." />;
  if (!data) return null;

  const sub = data.active_subscription;
  const card = data.active_card;
  const batteries = data.assigned_batteries || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display text-[#111827]">Customer Overview</h1>
          <p className="text-sm text-slate-500">
            Customer ID: <span className="font-semibold text-[#0F3D2E]">{data.customer_code}</span>
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/customer/stations"
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Find Station
          </Link>
          <Link
            to="/customer/plans"
            className="px-4 py-2 rounded-xl bg-[#0F3D2E] text-white text-sm font-semibold hover:bg-[#165B44]"
          >
            {sub ? 'Manage Plan' : 'Subscribe Now'}
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          accent
          title="Active Plan"
          value={sub ? sub.plan_name : 'No Active Plan'}
          subtitle={sub ? `Expires ${sub.end_date}` : 'Subscribe to start swapping'}
          icon={<CreditCard className="w-5 h-5" />}
        />
        <StatCard
          title="Membership Card"
          value={card ? card.card_number : 'Not Assigned'}
          subtitle={card ? `Status: ${card.status}` : 'Visit a station to collect'}
          icon={<ShieldCheck className="w-5 h-5" />}
        />
        <StatCard
          title="Assigned Battery"
          value={batteries.length > 0 ? batteries[0].battery_code : 'None'}
          subtitle={batteries.length > 0 ? `${batteries[0].model_name} (${batteries[0].voltage}V)` : 'Issued at first swap'}
          icon={<Battery className="w-5 h-5" />}
        />
        <StatCard
          title="Total Swaps"
          value={data.total_swaps}
          subtitle={`${data.unread_notifications} unread notifications`}
          icon={<Repeat className="w-5 h-5" />}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Membership Card & Battery Details */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-[#111827]">Membership &amp; Assigned Battery</h3>
            <StatusBadge status={data.account_status} />
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0F3D2E] to-[#165B44] text-white space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-[#A3E635]">Energy BD Membership</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15">
                {card ? card.status : 'PENDING'}
              </span>
            </div>
            <p className="text-xl font-mono font-bold tracking-wider">
              {card ? card.card_number : 'CARD-PENDING-ISSUE'}
            </p>
            <div className="flex justify-between text-xs text-emerald-100/80">
              <span>Customer: {data.customer_code}</span>
              <span>{card?.expires_at ? `Valid Thru: ${card.expires_at}` : 'Awaiting Activation'}</span>
            </div>
          </div>

          {batteries.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Currently Held Battery</p>
              {batteries.map((b: any) => (
                <div key={b.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#111827]">{b.battery_code}</p>
                    <p className="text-xs text-slate-500">
                      {b.model_name} • {b.voltage}V {b.capacity_ah}Ah • Serial: {b.serial_number}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#0F3D2E] bg-[#E6F4EF] px-2.5 py-1 rounded-lg">
                    {b.cycle_count} cycles
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No battery currently assigned to your account.</p>
          )}
        </div>

        {/* Recent Swap Transactions */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-[#111827]">Recent Swap Transactions</h3>
            <Link to="/customer/swaps" className="text-xs font-bold text-[#0F3D2E] hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {(data.recent_swaps || []).length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No swap transactions recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recent_swaps.slice(0, 5).map((sw: any) => (
                <div key={sw.id} className="p-3.5 rounded-xl border border-slate-100 hover:bg-slate-50 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#111827]">{sw.station_name}</p>
                    <p className="text-xs text-slate-500">
                      {sw.transaction_code} • Issued: <span className="font-semibold">{sw.issued_battery_code}</span>
                      {sw.returned_battery_code && ` • Returned: ${sw.returned_battery_code}`}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <StatusBadge status={sw.status} />
                    <p className="text-[11px] text-slate-400 mt-1">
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
              className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold"
            >
              <span className="flex items-center gap-2">
                <Bell className="w-4 h-4" /> You have {data.unread_notifications} unread notification(s)
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
