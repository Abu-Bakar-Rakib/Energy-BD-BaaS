import React from 'react';
import { History, Search, Wrench } from 'lucide-react';
import { Battery } from '../../types';
import { EmptyState, LoadingSpinner, Pagination, StatusBadge } from '../../components/ui/Components';

interface AdminBatteryFleetTabProps {
  loading: boolean;
  batteries: Battery[];
  count: number;
  page: number;
  search: string;
  statusFilter: string;
  onSearchChange: (val: string) => void;
  onStatusFilterChange: (val: string) => void;
  onPageChange: (next: number) => void;
  onOpenCreate: () => void;
  onSelectHistory: (b: Battery) => void;
  onSelectMaint: (b: Battery) => void;
}

export const AdminBatteryFleetTab: React.FC<AdminBatteryFleetTabProps> = ({
  loading,
  batteries,
  count,
  page,
  search,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  onPageChange,
  onOpenCreate,
  onSelectHistory,
  onSelectMaint,
}) => (
  <>
    <div className="flex flex-wrap gap-3">
      <div className="relative flex-1 max-w-sm">
        <Search className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search battery ID, serial, model..."
          className="w-full pl-9 pr-4 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm"
        />
      </div>
      <select
        value={statusFilter}
        onChange={(e) => onStatusFilterChange(e.target.value)}
        className="px-3 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm"
      >
        <option value="">All Statuses</option>
        <option value="AVAILABLE">Available</option>
        <option value="AT_STATION">At Station</option>
        <option value="ASSIGNED">Assigned</option>
        <option value="UNDER_MAINTENANCE">Under Maintenance</option>
        <option value="INACTIVE">Inactive</option>
      </select>
    </div>

    {loading ? (
      <LoadingSpinner label="Loading batteries..." />
    ) : batteries.length === 0 ? (
      <EmptyState
        title="No batteries found"
        description="Register battery packs and assign them to swapping stations."
        action={
          <button
            type="button"
            onClick={onOpenCreate}
            className="px-4 h-10 rounded-xl bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
          >
            Register Battery
          </button>
        }
      />
    ) : (
      <div className="bg-white rounded-xl border border-[#171717]/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAFAFA] text-xs font-medium text-[#737373] border-b border-[#171717]/8">
              <tr>
                <th className="px-4 py-3 font-medium">Battery ID</th>
                <th className="px-4 py-3 font-medium">Serial</th>
                <th className="px-4 py-3 font-medium">Model</th>
                <th className="px-4 py-3 font-medium">Location / Holder</th>
                <th className="px-4 py-3 font-medium">Cycles</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171717]/8">
              {batteries.map((b) => (
                <tr key={b.id} className="hover:bg-[#FAFAFA]">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-[#0F3D2E]">{b.battery_code}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#525252]">{b.serial_number}</td>
                  <td className="px-4 py-3">
                    {b.model_name} ({b.voltage}V)
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {b.assigned_customer_name
                      ? `Customer: ${b.assigned_customer_name} (${b.assigned_customer_code})`
                      : b.current_station_name || 'Central Warehouse'}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums">{b.cycle_count}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectHistory(b)}
                      className="p-1.5 rounded-lg hover:bg-[#F4F4F5] text-[#525252]"
                      title="Movement History"
                    >
                      <History className="w-4 h-4" />
                    </button>
                    {b.status !== 'UNDER_MAINTENANCE' && (
                      <button
                        type="button"
                        onClick={() => onSelectMaint(b)}
                        className="p-1.5 rounded-lg hover:bg-[#FFFBEB] text-[#D97706]"
                        title="Send to Maintenance"
                      >
                        <Wrench className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} count={count} onPageChange={onPageChange} />
      </div>
    )}
  </>
);
