import React, { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import markerIconUrl from 'leaflet/dist/images/marker-icon.png';
import markerIcon2xUrl from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png';
import { Station } from '../types';
import { StatusBadge } from './ui/Components';

const stationIcon = new L.Icon({
  iconUrl: markerIconUrl,
  iconRetinaUrl: markerIcon2xUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const FitStationBounds: React.FC<{ stations: Station[] }> = ({ stations }) => {
  const map = useMap();
  useEffect(() => {
    const coords = stations
      .map((s) => [parseFloat(s.latitude), parseFloat(s.longitude)] as [number, number])
      .filter(([lat, lng]) => !Number.isNaN(lat) && !Number.isNaN(lng));
    if (coords.length === 1) {
      map.setView(coords[0], 13);
    } else if (coords.length > 1) {
      map.fitBounds(L.latLngBounds(coords), { padding: [32, 32], maxZoom: 13 });
    }
  }, [map, stations]);
  return null;
};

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
  center = [23.777176, 90.399452],
  zoom = 11,
  onSelectStation,
}) => {
  return (
    <div style={{ height }} className="w-full rounded-xl overflow-hidden border border-[#171717]/12">
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitStationBounds stations={stations} />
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
                  <p className="text-xs text-[#404040] m-0">{st.address}</p>
                  <p className="text-xs text-[#171717] font-medium m-0">
                    Available packs: <span className="text-[#0F3D2E] font-semibold">{st.available_batteries_count}</span> / {st.capacity}
                  </p>
                  <p className="text-xs text-[#404040] m-0">{st.operating_hours}</p>
                  {onSelectStation && (
                    <button
                      type="button"
                      onClick={() => onSelectStation(st)}
                      className="mt-2 w-full min-h-[36px] px-2 rounded bg-[#0F3D2E] text-white text-xs font-medium hover:bg-[#165B44]"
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
