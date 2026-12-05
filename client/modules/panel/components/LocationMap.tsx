"use client";

import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Search, Loader2, MapPin } from "lucide-react";

interface LeafletDefaultIconPrototype {
  _getIconUrl?: () => string;
}

delete (L.Icon.Default.prototype as unknown as LeafletDefaultIconPrototype)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

interface SearchResult {
  lat: string;
  lon: string;
  display_name: string;
}

interface LocationMapProps {
  position: { lat: number; lng: number } | null;
  setPosition: (pos: { lat: number; lng: number }) => void;
  cityCenter: { lat: number; lng: number } | null;
  cityName?: string;
  hideSearch?: boolean;
}

function CityController({ center }: { center: { lat: number; lng: number } | null }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo([center.lat, center.lng], 13, { duration: 1.5 });
    } else {
      map.flyTo([32.4279, 53.688], 5, { duration: 1.5 });
    }
  }, [center, map]);
  return null;
}

function PositionController({ position }: { position: { lat: number; lng: number } | null }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo([position.lat, position.lng], 16, { duration: 1.5 });
    }
  }, [position, map]);
  return null;
}

function MapClickHandler({
  setPosition,
}: {
  setPosition: (pos: { lat: number; lng: number }) => void;
}) {
  useMapEvents({
    click(e) {
      setPosition({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function LocationMap({
  position,
  setPosition,
  cityCenter,
  cityName,
  hideSearch = false,
}: LocationMapProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (query.length < 3) {
      setSearchResults([]);
      return;
    }

    debounceTimer.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const fullQuery = cityName ? `${query}, ${cityName}, ایران` : `${query}, ایران`;
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullQuery)}&accept-language=fa&limit=5`,
          {
            headers: {
              Accept: "application/json",
            },
          },
        );
        const data = await response.json();
        setSearchResults(data);
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsSearching(false);
      }
    }, 800);
  };

  const handleSelectResult = (result: SearchResult) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    setPosition({ lat, lng });
    setSearchResults([]);
    setSearchQuery("");
  };

  return (
    <div className="relative h-72 w-full rounded-sm overflow-hidden border border-border z-0">
      <MapContainer
        center={cityCenter ? [cityCenter.lat, cityCenter.lng] : [32.4279, 53.688]}
        zoom={cityCenter ? 13 : 5}
        scrollWheelZoom
        style={{ height: "100%", width: "100%", cursor: "crosshair" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <MapClickHandler setPosition={setPosition} />
        <CityController center={cityCenter} />
        <PositionController position={position} />
        {position && <Marker position={[position.lat, position.lng]} />}
      </MapContainer>

      {!hideSearch && (
        <div className="absolute top-3 right-3 left-3 z-1000">
          <div className="relative">
            <input
              type="text"
              placeholder={
                cityName ? `جستجوی محله در ${cityName}...` : "ابتدا شهر را انتخاب کنید..."
              }
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              disabled={!cityName}
              className="w-full h-11 pr-10 pl-4 bg-card border border-border text-foreground rounded-sm shadow-md focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-60"
            />
            <div className="absolute top-3 right-3 text-muted-foreground">
              {isSearching ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Search className="h-5 w-5" />
              )}
            </div>

            {searchResults.length > 0 && (
              <div className="absolute top-12 right-0 left-0 bg-popover border border-border rounded-sm shadow-xl max-h-60 overflow-y-auto z-1001">
                {searchResults.map((res, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSelectResult(res)}
                    className="p-3 border-b border-border last:border-0 cursor-pointer hover:bg-muted/40 flex items-start gap-2"
                  >
                    <MapPin className="h-4 w-4 text-primary mt-1 shrink-0" />
                    <span className="text-sm text-foreground">{res.display_name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
