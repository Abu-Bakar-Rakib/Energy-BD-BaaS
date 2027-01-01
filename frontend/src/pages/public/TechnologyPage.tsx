import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { BatteryModel, PaginatedResponse } from '../../types';
import { EmptyState, LoadingSpinner } from '../../components/ui/Components';

export const TechnologyPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['public-battery-models'],
    queryFn: async () => (await api.get<PaginatedResponse<BatteryModel>>('/battery-models/')).data.results,
  });

  const models = data || [];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-12 space-y-8">
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-[#0F3D2E]">Battery engineering</p>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717] mt-1">
          Standardized LiFePO4 battery packs
        </h1>
        <p className="text-base text-[#525252] mt-2">
          Every Energy BD battery is company-owned, serialized, and maintained under strict quality standards.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading battery specifications..." />
      ) : models.length === 0 ? (
        <EmptyState
          title="No battery specifications published"
          description="Battery models added by Energy BD operations will appear here."
        />
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {models.map((m) => (
            <div key={m.id} className="bg-white rounded-xl p-6 border border-[#171717]/10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-[#F4F4F5] text-[#171717] border border-[#171717]/8">
                  {m.chemistry}
                </span>
                <span className="font-mono text-xs text-[#404040] tabular-nums">{m.cycle_life} cycles</span>
              </div>
              <h3 className="font-mono text-lg font-medium text-[#171717]">{m.name}</h3>
              <p className="text-sm text-[#404040] leading-relaxed">{m.description}</p>
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#171717]/10 text-sm">
                <div>
                  <p className="text-xs text-[#404040]">Voltage</p>
                  <p className="font-mono font-medium tabular-nums text-[#171717]">{m.voltage} V</p>
                </div>
                <div>
                  <p className="text-xs text-[#404040]">Capacity</p>
                  <p className="font-mono font-medium tabular-nums text-[#171717]">{m.capacity_ah} Ah ({m.capacity_kwh} kWh)</p>
                </div>
                <div>
                  <p className="text-xs text-[#404040]">Weight</p>
                  <p className="font-mono font-medium tabular-nums text-[#171717]">{m.weight_kg} kg</p>
                </div>
                <div>
                  <p className="text-xs text-[#404040]">Vehicles</p>
                  <p className="text-xs text-[#262626]">{m.compatible_vehicles}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
