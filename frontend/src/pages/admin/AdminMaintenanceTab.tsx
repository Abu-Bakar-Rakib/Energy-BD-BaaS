import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { MaintenanceRecord } from '../../types';
import { EmptyState, LoadingSpinner, StatusBadge } from '../../components/ui/Components';

export const AdminMaintenanceTab: React.FC<{
  loading: boolean;
  records: MaintenanceRecord[];
  onComplete: (id: number) => void;
}> = ({ loading, records, onComplete }) => {
  if (loading) return <LoadingSpinner label="Loading maintenance logs..." />;
  if (records.length === 0) {
    return (
      <EmptyState
        title="No maintenance records"
        description="Batteries sent for inspection or repair will appear here."
      />
    );
  }

  return (
    <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#FAFAFA] text-xs font-medium text-[#737373] border-b border-[#171717]/8">
            <tr>
              <th className="px-4 py-3 font-medium">Battery</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Description</th>
              <th className="px-4 py-3 font-medium">Cost (BDT)</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171717]/8">
            {records.map((m) => (
              <tr key={m.id} className="hover:bg-[#FAFAFA]">
                <td className="px-4 py-3 font-mono text-xs font-medium">{m.battery_code}</td>
                <td className="px-4 py-3 font-medium">{m.maintenance_type}</td>
                <td className="px-4 py-3 text-xs text-[#525252]">{m.description}</td>
                <td className="px-4 py-3 font-mono text-xs tabular-nums">
                  {Number(m.cost_bdt).toLocaleString()} BDT
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={m.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  {m.status !== 'COMPLETED' && (
                    <button
                      type="button"
                      onClick={() => onComplete(m.id)}
                      className="inline-flex items-center gap-1 px-3 h-8 rounded-lg bg-[#F0FDF4] text-[#166534] text-xs font-medium hover:bg-[#DCFCE7]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
