import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Battery, CreditCard, MapPin, Repeat, Users, Wrench, Banknote } from 'lucide-react';
import { api } from '../../lib/api';
import { LoadingSpinner, StatCard, StatusBadge } from '../../components/ui/Components';

const PIE_COLORS = ['#0F3D2E', '#A3E635', '#38BDF8', '#F59E0B', '#EF4444'];

export const AdminOverview: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => (await api.get('/dashboard/admin/')).data,
  });

  if (isLoading) return <LoadingSpinner label="Loading operations overview..." />;
  if (!data) return null;

  const k = data.kpis;
  const pieData = (data.battery_breakdown || []).map((item: any) => ({
    name: item.status.replace(/_/g, ' '),
    value: item.count,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold font-display text-[#111827]">Operations Overview</h1>
        <p className="text-sm text-slate-500">Real-time business metrics across Energy BD stations and fleet</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          accent
          title="Total Revenue"
          value={`৳${Number(k.total_revenue_bdt).toLocaleString()}`}
          subtitle={`${k.pending_payments} pending payments`}
          icon={<Banknote className="w-5 h-5" />}
        />
        <StatCard
          title="Total Customers"
          value={k.total_customers}
          subtitle={`${k.active_subscriptions} active subscriptions`}
          icon={<Users className="w-5 h-5" />}
        />
        <StatCard
          title="Swapping Stations"
          value={k.total_stations}
          subtitle={`${k.active_stations} active hubs`}
          icon={<MapPin className="w-5 h-5" />}
        />
        <StatCard
          title="Total Swaps"
          value={k.total_swaps}
          subtitle="Completed battery exchanges"
          icon={<Repeat className="w-5 h-5" />}
        />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Batteries" value={k.total_batteries} icon={<Battery className="w-5 h-5" />} />
        <StatCard title="Available at Stations" value={k.available_batteries} icon={<Battery className="w-5 h-5" />} />
        <StatCard title="Assigned to Customers" value={k.assigned_batteries} icon={<CreditCard className="w-5 h-5" />} />
        <StatCard title="Under Maintenance" value={k.maintenance_batteries} icon={<Wrench className="w-5 h-5" />} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80">
          <h3 className="font-bold text-lg text-[#111827] mb-4">Monthly Revenue (BDT) &amp; Swaps</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthly_trends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="revenue" name="Revenue (BDT)" fill="#0F3D2E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="swaps" name="Swaps" fill="#A3E635" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80">
          <h3 className="font-bold text-lg text-[#111827] mb-4">Battery Fleet Status</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={80} paddingAngle={3}>
                  {pieData.map((_: any, i: number) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-2">
            {pieData.map((entry: any, i: number) => (
              <span key={entry.name} className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                {entry.name} ({entry.value})
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 font-bold text-[#111827]">Recent Swap Transactions</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Station</th>
                <th className="px-4 py-3">Returned</th>
                <th className="px-4 py-3">Issued</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data.recent_swaps || []).map((sw: any) => (
                <tr key={sw.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold">{sw.transaction_code}</td>
                  <td className="px-4 py-3">{sw.customer_name} ({sw.customer_code})</td>
                  <td className="px-4 py-3">{sw.station_name}</td>
                  <td className="px-4 py-3 text-slate-500">{sw.returned_battery_code || '—'}</td>
                  <td className="px-4 py-3 font-semibold text-[#0F3D2E]">{sw.issued_battery_code}</td>
                  <td className="px-4 py-3"><StatusBadge status={sw.status} /></td>
                  <td className="px-4 py-3 text-xs text-slate-500">{new Date(sw.swap_time).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
