import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Clock, Phone, Search } from 'lucide-react';
import { api } from '../../lib/api';
import { PaginatedResponse, Station } from '../../types';
import { EmptyState, LoadingSpinner, StatusBadge } from '../../components/ui/Components';
import { StationMap } from '../../components/StationMap';

export const StationsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const { data, isLoading } = useQuery({
    queryKey: ['public-stations-all'],
    queryFn: async () => (await api.get<PaginatedResponse<Station>>('/stations/')).data.results,
  });

  const allStations = data || [];
  const stations = allStations.filter((s) => {
    const matchCity = !city || s.city === city;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.address.toLowerCase().includes(q) ||
      s.area.toLowerCase().includes(q);
    return matchCity && matchSearch;
  });

  const cities = Array.from(new Set(allStations.map((s) => s.city)));

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#0F3D2E]">Nearest Station / কাছের স্টেশন</p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#171717] mt-1">Swapping stations</h1>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-[#404040] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.75} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search area or station"
              aria-label="Search area or station"
              className="w-full sm:w-56 pl-9 pr-4 h-10 rounded-lg border border-[#171717]/15 bg-white text-sm text-[#171717] placeholder:text-[#525252] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
          </div>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Filter by city"
            className="w-full sm:w-auto px-3 h-10 rounded-lg border border-[#171717]/15 bg-white text-sm text-[#171717]"
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading swapping stations..." />
      ) : stations.length === 0 ? (
        <EmptyState
          compact
          headingAs="h2"
          title={allStations.length === 0 ? 'ঢাকায় শিগগিরই আসছে' : 'এখনো এই এলাকায় স্টেশন নাই — শীঘ্রই আসছে'}
          description={
            allStations.length === 0
              ? 'আমাদের প্রথম সোয়্যাপিং স্টেশনগুলো ঢাকায় চালু হচ্ছে। মাসিক প্ল্যান দেখুন বা আগে নিবন্ধন করুন।'
              : 'No stations match this search or city filter yet. Explore monthly plans or view all areas.'
          }
          action={
            <>
              {(search || city) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCity('');
                  }}
                  className="h-10 px-4 rounded-lg border border-[#171717]/20 bg-white text-[#171717] text-sm font-medium hover:bg-[#F4F4F5]"
                >
                  Show all areas
                </button>
              )}
              <Link
                to="/pricing"
                className="h-10 px-4 inline-flex items-center rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
              >
                প্ল্যান দেখুন / See plans
              </Link>
              <Link
                to="/register"
                className="h-10 px-4 inline-flex items-center rounded-lg border border-[#171717]/20 bg-white text-[#171717] text-sm font-medium hover:bg-[#F4F4F5]"
              >
                নিবন্ধন করুন / Register
              </Link>
            </>
          }
        />
      ) : (
        <>
          <StationMap stations={stations} height="380px" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stations.map((st) => (
              <div key={st.id} className="bg-white rounded-xl p-5 border border-[#171717]/15 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs text-[#404040]">{st.code}</span>
                    <h3 className="text-base font-medium text-[#171717]">{st.name}</h3>
                  </div>
                  <StatusBadge status={st.status} />
                </div>
                <p className="text-sm text-[#404040]">{st.address}</p>
                <div className="text-xs text-[#404040] space-y-1.5 pt-3 border-t border-[#171717]/10">
                  <p className="flex items-center gap-2"><Clock className="w-4 h-4" strokeWidth={1.75} /> {st.operating_hours}</p>
                  <p className="flex items-center gap-2"><Phone className="w-4 h-4" strokeWidth={1.75} /> <span className="font-mono">{st.phone}</span></p>
                  <p className="font-medium text-[#171717] pt-1 tabular-nums">
                    Available batteries: {st.available_batteries_count} / {st.capacity}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
