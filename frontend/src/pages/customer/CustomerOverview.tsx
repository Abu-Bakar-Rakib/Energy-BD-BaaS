import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, BatteryCharging, CalendarClock, MapPin } from 'lucide-react';
import { api } from '../../lib/api';
import { CustomerDashboardData, PaginatedResponse, Station } from '../../types';
import { EmptyState, LoadingSpinner, StatCard, StatusBadge } from '../../components/ui/Components';

export const CustomerOverview: React.FC = () => {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['customer-dashboard'],
    queryFn: async () => (await api.get<CustomerDashboardData>('/dashboard/customer/')).data,
  });

  const { data: stationsData } = useQuery({
    queryKey: ['customer-nearest-stations'],
    queryFn: async () => (await api.get<PaginatedResponse<Station>>('/stations/')).data.results,
  });

  if (isLoading) return <LoadingSpinner label="Loading your account..." />;

  if (isError || !data) {
    return (
      <EmptyState
        title="Could not load your dashboard"
        description="Check your internet connection and try again."
        action={
          <button
            type="button"
            onClick={() => refetch()}
            className="px-5 min-h-[48px] rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
          >
            Try again
          </button>
        }
      />
    );
  }

  const sub = data.active_subscription;
  const daysLeft = sub?.days_left ?? null;
  const isExpiringSoon = !sub || (daysLeft !== null && daysLeft < 7);

  const battery = data.assigned_batteries?.[0] ?? null;

  const stations = stationsData || [];
  const activeStations = stations.filter((s) => s.status === 'ACTIVE' && s.available_batteries_count > 0);
  const nearestStation =
    activeStations.find((s) => s.city.toLowerCase() === (data.city || '').toLowerCase()) ||
    activeStations[0] ||
    stations.find((s) => s.status === 'ACTIVE') ||
    null;

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#171717]">
          Driver Overview / ড্যাশবোর্ড
        </h1>
        <p className="text-sm text-[#525252]">
          Member <span className="font-mono text-[#171717]">{data.customer_code}</span>
          {data.active_card ? ` · Card ${data.active_card.card_number}` : ''}
        </p>
      </div>

      {data.verification_status !== 'VERIFIED' && (
        <div
          className={`rounded-xl p-4 border flex items-start gap-3 ${
            data.verification_status === 'REJECTED'
              ? 'bg-[#FEF2F2] border-[#DC2626]/25 text-[#991B1B]'
              : 'bg-[#FFFBEB] border-[#D97706]/25 text-[#92400E]'
          }`}
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.5} />
          <div className="text-sm space-y-1">
            <p className="font-medium">
              {data.verification_status === 'REJECTED'
                ? 'Verification rejected / ভেরিফিকেশন বাতিল'
                : 'Account pending verification / কার্ড পেন্ডিং আছে'}
            </p>
            <p className="text-xs opacity-90">
              {data.verification_status === 'REJECTED'
                ? 'Please contact Energy BD support or visit a station office with your NID.'
                : 'Once an admin verifies your account, your membership card will be issued for battery swaps.'}
            </p>
          </div>
        </div>
      )}

      {/* 3 Core Screen Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard
          danger={isExpiringSoon}
          accent={!isExpiringSoon}
          title="Subscription / সাবস্ক্রিপশন"
          value={
            sub
              ? daysLeft !== null
                ? `${daysLeft} days left`
                : sub.plan_name
              : 'No active plan'
          }
          subtitle={
            sub
              ? `${sub.plan_name} · Expires ${sub.end_date}`
              : 'Subscribe now to unlock station battery swaps'
          }
        />

        <div className="rounded-xl p-5 border border-[#171717]/12 bg-white space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#404040]">Current battery / বর্তমান ব্যাটারি</span>
            <BatteryCharging className="w-4 h-4 text-[#0F3D2E]" strokeWidth={1.75} />
          </div>
          {battery ? (
            <>
              <p className="text-2xl font-medium font-mono text-[#171717] tracking-tight truncate">
                {battery.battery_code}
              </p>
              <p className="text-xs text-[#404040]">
                {battery.model_name} · {battery.voltage}V {battery.capacity_ah}Ah
              </p>
            </>
          ) : (
            <>
              <p className="text-2xl font-medium text-[#171717]">None</p>
              <p className="text-xs text-[#404040]">Visit a station to collect your first pack</p>
            </>
          )}
        </div>

        <div className="rounded-xl p-5 border border-[#171717]/12 bg-white space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#404040]">Nearest station / কাছের স্টেশন</span>
            <MapPin className="w-4 h-4 text-[#0F3D2E]" strokeWidth={1.75} />
          </div>
          {nearestStation ? (
            <>
              <p className="text-lg font-medium text-[#171717] leading-snug">
                {nearestStation.name}
              </p>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-xs font-medium text-[#0F3D2E]">
                  {nearestStation.available_batteries_count} batteries ready
                </span>
                <StatusBadge status={nearestStation.status} />
              </div>
            </>
          ) : (
            <>
              <p className="text-lg font-medium text-[#171717]">No station open</p>
              <p className="text-xs text-[#404040]">Check station status for updates</p>
            </>
          )}
        </div>
      </div>

      {/* Big Touch-Friendly Quick Actions (360px ready) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <Link
          to="/customer/stations"
          className="min-h-[48px] px-5 py-3 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44] inline-flex items-center justify-center gap-2 transition-colors duration-150"
        >
          <MapPin className="w-4 h-4 text-[#A3E635]" strokeWidth={1.75} />
          <span>Station khujun / Find station</span>
        </Link>
        <Link
          to="/customer/plans"
          className="min-h-[48px] px-5 py-3 rounded-xl border border-[#171717]/15 bg-white text-[#171717] text-sm font-medium hover:bg-[#F4F4F5] inline-flex items-center justify-center gap-2 transition-colors duration-150"
        >
          <CalendarClock className="w-4 h-4 text-[#0F3D2E]" strokeWidth={1.75} />
          <span>{sub ? 'Renew plan / রিনিউ করুন' : 'Plan dekhun / Choose plan'}</span>
        </Link>
      </div>
    </div>
  );
};
