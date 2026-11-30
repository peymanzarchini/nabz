"use client";

import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface ListingMapProps {
  lat: number;
  lng: number;
  cityName: string;
}

function MapInvalidateSize({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
      map.setView([lat, lng], map.getZoom());
    }, 150);
    return () => clearTimeout(timer);
  }, [map, lat, lng]);

  return null;
}

export default function ListingMap({ lat, lng, cityName }: ListingMapProps) {
  const markerIcon = useMemo(
    () =>
      L.divIcon({
        className: "custom-leaflet-pin",
        html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#ef4444" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
            <circle cx="12" cy="10" r="3" fill="#ffffff"/>
          </svg>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      }),
    [],
  );

  if (!lat || !lng || Number.isNaN(lat) || Number.isNaN(lng)) return null;

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
      <h2 className="text-lg font-bold text-zinc-800 dark:text-zinc-100 mb-4">موقعیت روی نقشه</h2>

      <div className="relative z-0 isolate h-75 w-full rounded-xl overflow-hidden border border-zinc-100 dark:border-zinc-800">
        <MapContainer
          key={`${lat}-${lng}`}
          center={[lat, lng]}
          zoom={15}
          scrollWheelZoom={false}
          style={{
            height: "100%",
            width: "100%",
            borderRadius: "0.75rem",
          }}
        >
          <MapInvalidateSize lat={lat} lng={lng} />
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />

          <Marker position={[lat, lng]} icon={markerIcon}>
            <Popup>موقعیت آگهی {cityName ? `در ${cityName}` : ""}</Popup>
          </Marker>
        </MapContainer>
      </div>

      <p className="mt-3 text-center text-xs text-zinc-400">موقعیت دقیق تا حدودی تقریبی است.</p>
    </div>
  );
}
