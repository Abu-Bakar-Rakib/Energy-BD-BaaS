import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { PaginatedResponse, SwapTransaction } from '../../types';
import { EmptyState, LoadingSpinner, StatusBadge } from '../../components/ui/Components';

export const CustomerSwapsPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['customer-swaps'],
    queryFn: async () => (await api.get<PaginatedResponse<SwapTransaction>>('/swaps/')).data.results,
  });

  if (isLoading) return <LoadingSpinner label="Loading swap history..." />;
  const swaps = data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">
          Swap History / ব্যাটারি বদলের হিসাব
        </h1>
        <p className="text-sm text-[#525252] mt-1">All returned and issued packs recorded at stations.</p>
      </div>

      {swaps.length === 0 ? (
        <EmptyState
          title="No swaps yet"
          description="Once you swap your battery at an Energy BD station, your transaction record will show up here."
          action={
            <Link
              to="/customer/stations"
              className="px-5 h-10 inline-flex items-center rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
            >
              Find a station
            </Link>
          }
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F4F4F5] text-xs uppercase text-[#737373] border-b border-[#171717]/8">
                <tr>
                  <th className="px-4 py-3 font-medium">Transaction</th>
                  <th className="px-4 py-3 font-medium">Station</th>
                  <th className="px-4 py-3 font-medium">Returned</th>
                  <th className="px-4 py-3 font-medium">Issued</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date &amp; Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {swaps.map((sw) => (
                  <tr key={sw.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-mono text-xs">{sw.transaction_code}</td>
                    <td className="px-4 py-3">{sw.station_name}</td>
                    <td className="px-4 py-3 text-[#525252] font-mono text-xs">
                      {sw.returned_battery_code || 'Initial Issue'}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-medium text-[#0F3D2E]">
                      {sw.issued_battery_code}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={sw.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-[#737373] tabular-nums">
                      {new Date(sw.swap_time).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
