import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../../lib/api';
import { AdminDashboardData } from '../../types';
import { EmptyState, LoadingSpinner, StatCard, StatusBadge } from '../../components/ui/Components';

export const AdminOverview: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => (await api.get<AdminDashboardData>('/dashboard/admin/')).data,
  });

  if (isLoading) return <LoadingSpinner label="Loading operations overview..." />;
  if (!data) {
    return (
      <EmptyState
        title="Overview unavailable"
        description="Could not load dashboard metrics. Please refresh the page."
      />
    );
  }

  const k = data.kpis;
  const totalBatteries = Math.max(1, k.total_batteries || 1);
  const breakdown = (data.battery_breakdown || []).map((item) => ({
    label: item.status.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()),
    count: item.count,
    pct: Math.round((item.count / totalBatteries) * 100),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Operations overview</h1>
        <p className="text-sm text-[#525252] mt-0.5">
          Station capacity, battery fleet status, and revenue across Energy BD
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          accent
          title="Collected revenue"
          value={`${Number(k.total_revenue_bdt).toLocaleString()} BDT`}
          subtitle={`${k.pending_payments} pending payments`}
        />
        <StatCard
          title="Customers"
          value={k.total_customers}
          subtitle={`${k.active_subscriptions} active subscriptions`}
        />
        <StatCard
          title="Stations"
          value={k.total_stations}
          subtitle={`${k.active_stations} active hubs`}
        />
        <StatCard
          title="Completed swaps"
          value={k.total_swaps}
          subtitle={`${k.available_batteries} packs ready at stations`}
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-xl p-6 border border-[#171717]/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-medium text-base text-[#171717]">Monthly revenue (BDT) and swaps</h2>
            <div className="flex items-center gap-4 text-xs text-[#525252]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0F3D2E]" /> Revenue
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#D4D4D8]" /> Swaps
              </span>
            </div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthly_trends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#737373' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#737373' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="revenue" name="Revenue (BDT)" fill="#0F3D2E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="swaps" name="Swaps" fill="#D4D4D8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl p-6 border border-[#171717]/10 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-medium text-base text-[#171717]">Battery fleet status</h2>
              <span className="font-mono text-xs text-[#737373] tabular-nums">{k.total_batteries} total</span>
            </div>
            <div className="space-y-3.5 pt-2">
              {breakdown.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#525252] font-medium">{item.label}</span>
                    <span className="font-mono text-[#171717] tabular-nums">
                      {item.count} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
                    <div className="h-full bg-[#0F3D2E] rounded-full" style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#171717]/8 grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-[#737373]">Assigned</p>
              <p className="font-mono font-medium text-[#171717] mt-0.5 tabular-nums">{k.assigned_batteries}</p>
            </div>
            <div>
              <p className="text-[#737373]">Maintenance</p>
              <p className="font-mono font-medium text-[#171717] mt-0.5 tabular-nums">{k.maintenance_batteries}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
        <div className="px-6 py-4 border-b border-[#171717]/8 font-medium text-sm text-[#171717]">
          Recent swap transactions
        </div>
        {(data.recent_swaps || []).length === 0 ? (
          <div className="p-8 text-center text-sm text-[#737373]">No swap transactions recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs font-medium text-[#737373] border-b border-[#171717]/8">
                <tr>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Station</th>
                  <th className="px-4 py-3 font-medium">Returned</th>
                  <th className="px-4 py-3 font-medium">Issued</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {data.recent_swaps.map((sw) => (
                  <tr key={sw.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-mono text-xs text-[#171717]">{sw.transaction_code}</td>
                    <td className="px-4 py-3 text-[#171717]">
                      {sw.customer_name} <span className="font-mono text-xs text-[#737373]">({sw.customer_code})</span>
                    </td>
                    <td className="px-4 py-3 text-[#525252]">{sw.station_name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#737373]">
                      {sw.returned_battery_code || '—'}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-medium text-[#0F3D2E]">
                      {sw.issued_battery_code}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={sw.status} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#737373] tabular-nums">
                      {new Date(sw.swap_time).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
