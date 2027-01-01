import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { PaginatedResponse, Station } from '../../types';
import { EmptyState, LoadingSpinner, StatusBadge } from '../../components/ui/Components';
import { StationMap } from '../../components/StationMap';

export const CustomerStationsPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['customer-stations'],
    queryFn: async () => (await api.get<PaginatedResponse<Station>>('/stations/')).data.results,
  });

  if (isLoading) return <LoadingSpinner label="Loading swapping stations..." />;
  const stations = data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">
          Nearby Swapping Stations / কাছের স্টেশন
        </h1>
        <p className="text-sm text-[#404040] mt-1">
          Check charged battery count before riding to a station.
        </p>
      </div>

      {stations.length === 0 ? (
        <EmptyState
          title="এখনো এই এলাকায় স্টেশন নাই — শীঘ্রই আসছে"
          description="No swapping stations are active in your area yet. View available plans or contact Energy BD support."
          action={
            <>
              <Link
                to="/customer/plans"
                className="px-4 h-10 inline-flex items-center rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
              >
                প্ল্যান দেখুন / View plans
              </Link>
              <Link
                to="/customer/support"
                className="px-4 h-10 inline-flex items-center rounded-xl border border-[#171717]/20 bg-white text-[#171717] text-sm font-medium hover:bg-[#F4F4F5]"
              >
                Contact support
              </Link>
            </>
          }
        />
      ) : (
        <>
          <StationMap stations={stations} height="360px" />
          <div className="grid md:grid-cols-2 gap-4">
            {stations.map((s) => (
              <div
                key={s.id}
                className="bg-white rounded-xl p-5 border border-[#171717]/15 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-medium text-[#0F3D2E]">{s.code}</span>
                    <StatusBadge status={s.status} />
                  </div>
                  <h3 className="font-medium text-[#171717]">{s.name}</h3>
                  <p className="text-xs text-[#404040]">{s.address}</p>
                  <p className="text-xs text-[#404040]">
                    {s.operating_hours} · {s.phone}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-2xl font-semibold text-[#0F3D2E] tabular-nums">
                    {s.available_batteries_count}
                  </p>
                  <p className="text-[11px] text-[#404040]">Charged ready</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
