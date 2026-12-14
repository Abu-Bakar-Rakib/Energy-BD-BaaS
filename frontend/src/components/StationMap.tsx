import React from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import { Station } from '../types';
import { StatusBadge } from './ui/Components';

// Fix default marker icons for Vite + Leaflet
const stationIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface StationMapProps {
  stations: Station[];
  height?: string;
  center?: [number, number];
  zoom?: number;
  onSelectStation?: (station: Station) => void;
}

export const StationMap: React.FC<StationMapProps> = ({
  stations,
  height = '420px',
  center = [23.777176, 90.399452], // Dhaka center
  zoom = 7,
  onSelectStation,
}) => {
  return (
    <div style={{ height }} className="w-full rounded-2xl overflow-hidden border border-slate-200 shadow-xs">
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {stations.map((st) => {
          const lat = parseFloat(st.latitude);
          const lng = parseFloat(st.longitude);
          if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
          return (
            <Marker key={st.id} position={[lat, lng]} icon={stationIcon}>
              <Popup>
                <div className="min-w-[200px] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm text-[#0F3D2E]">{st.name}</strong>
                    <StatusBadge status={st.status} />
                  </div>
                  <p className="text-xs text-slate-600 m-0">{st.address}</p>
                  <p className="text-xs text-slate-700 font-medium m-0">
                    Available Batteries: <span className="text-[#0F3D2E] font-bold">{st.available_batteries_count}</span> / {st.capacity}
                  </p>
                  <p className="text-xs text-slate-500 m-0">{st.operating_hours}</p>
                  {onSelectStation && (
                    <button
                      onClick={() => onSelectStation(st)}
                      className="mt-2 w-full py-1 px-2 rounded bg-[#0F3D2E] text-white text-xs font-semibold hover:bg-[#165B44]"
                    >
                      View Station Details
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
