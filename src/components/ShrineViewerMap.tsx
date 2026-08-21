import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, ExternalLink, Layers, Navigation, Compass } from 'lucide-react';
import { getGoogleMapsExternalUrl } from '../utils/shrineLocations';
import { soundManager } from '../utils/audio';

interface ShrineViewerMapProps {
  lat: number;
  lng: number;
  shrineName: string;
  locationDetail?: string;
  className?: string;
}

export const ShrineViewerMap: React.FC<ShrineViewerMapProps> = ({
  lat,
  lng,
  shrineName,
  locationDetail,
  className = 'w-full h-full',
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const [mapType, setMapType] = useState<'osm' | 'satellite'>('osm');

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Safety checks for coordinates
    const safeLat = typeof lat === 'number' && !isNaN(lat) && lat !== 0 ? lat : 15.1195;
    const safeLng = typeof lng === 'number' && !isNaN(lng) && lng !== 0 ? lng : 104.9045;

    // Clean up existing map instance if any
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Create Map
    const map = L.map(mapContainerRef.current, {
      center: [safeLat, safeLng],
      zoom: 17,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: true,
    });

    // Add standard Zoom control at bottom right
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Initial Tile Layer
    const tileUrl = mapType === 'satellite'
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

    const tileLayer = L.tileLayer(tileUrl, {
      maxZoom: 19,
    }).addTo(map);

    tileLayerRef.current = tileLayer;

    // Custom Sacred Glowing Marker Icon
    const sacredIcon = L.divIcon({
      className: 'custom-sacred-viewer-pin',
      html: `
        <div style="
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(220,38,38,0.95) 0%, rgba(136,19,19,0.95) 100%);
          border: 2px solid #fca5a5;
          box-shadow: 0 0 16px rgba(239,68,68,0.9), 0 4px 10px rgba(0,0,0,0.8);
          animation: sacred-pulse 2s infinite ease-in-out;
          cursor: pointer;
        ">
          <span style="font-size: 20px; line-height: 1; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.8));">⛩️</span>
          <div style="
            position: absolute;
            bottom: -6px;
            left: 50%;
            transform: translateX(-50%);
            width: 0;
            height: 0;
            border-left: 6px solid transparent;
            border-right: 6px solid transparent;
            border-top: 7px solid #dc2626;
          "></div>
        </div>
      `,
      iconSize: [42, 48],
      iconAnchor: [21, 48],
      popupAnchor: [0, -48],
    });

    // Add Marker
    const marker = L.marker([safeLat, safeLng], {
      icon: sacredIcon,
      zIndexOffset: 1000,
    }).addTo(map);

    // Bind Popup
    marker.bindPopup(`
      <div style="font-family: sans-serif; font-size: 12px; color: #111; padding: 2px;">
        <strong style="color: #b91c1c; font-size: 13px; display: block; margin-bottom: 2px;">⛩️ ${shrineName}</strong>
        <p style="margin: 0; color: #444; font-size: 11px;">${locationDetail || 'จุดสักการะมงคล'}</p>
        <p style="margin: 4px 0 0 0; font-family: monospace; font-size: 10px; color: #666;">
          📍 ${safeLat.toFixed(5)}, ${safeLng.toFixed(5)}
        </p>
      </div>
    `);

    markerRef.current = marker;
    mapInstanceRef.current = map;

    // Trigger invalidate size after mount to avoid gray tiles
    const timer = setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []); // Run once on mount

  // Watch for lat/lng and shrineName changes to re-center and update marker in real-time
  useEffect(() => {
    if (!mapInstanceRef.current || !markerRef.current) return;
    const safeLat = typeof lat === 'number' && !isNaN(lat) && lat !== 0 ? lat : 15.1195;
    const safeLng = typeof lng === 'number' && !isNaN(lng) && lng !== 0 ? lng : 104.9045;

    // Update marker position
    markerRef.current.setLatLng([safeLat, safeLng]);

    // Update Popup content
    markerRef.current.setPopupContent(`
      <div style="font-family: sans-serif; font-size: 12px; color: #111; padding: 2px;">
        <strong style="color: #b91c1c; font-size: 13px; display: block; margin-bottom: 2px;">⛩️ ${shrineName}</strong>
        <p style="margin: 0; color: #444; font-size: 11px;">${locationDetail || 'จุดสักการะมงคล'}</p>
        <p style="margin: 4px 0 0 0; font-family: monospace; font-size: 10px; color: #666;">
          📍 ${safeLat.toFixed(5)}, ${safeLng.toFixed(5)}
        </p>
      </div>
    `);

    // Smooth pan to new coordinates
    mapInstanceRef.current.setView([safeLat, safeLng], 17, {
      animate: true,
      duration: 0.5,
    });
    mapInstanceRef.current.invalidateSize();
  }, [lat, lng, shrineName, locationDetail]);

  // Handle Tile Layer Switch
  const toggleMapType = () => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    soundManager.playSacredChime();
    const nextType = mapType === 'osm' ? 'satellite' : 'osm';
    setMapType(nextType);

    tileLayerRef.current.remove();

    const newUrl = nextType === 'satellite'
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

    const newLayer = L.tileLayer(newUrl, { maxZoom: 19 }).addTo(mapInstanceRef.current);
    tileLayerRef.current = newLayer;
  };

  // Re-center on marker
  const handleRecenter = () => {
    if (!mapInstanceRef.current) return;
    soundManager.playSacredChime();
    const safeLat = typeof lat === 'number' && !isNaN(lat) && lat !== 0 ? lat : 15.1195;
    const safeLng = typeof lng === 'number' && !isNaN(lng) && lng !== 0 ? lng : 104.9045;
    mapInstanceRef.current.setView([safeLat, safeLng], 18, { animate: true });
  };

  const safeLat = typeof lat === 'number' && !isNaN(lat) && lat !== 0 ? lat : 15.1195;
  const safeLng = typeof lng === 'number' && !isNaN(lng) && lng !== 0 ? lng : 104.9045;
  const externalMapsUrl = getGoogleMapsExternalUrl(safeLat, safeLng);

  return (
    <div className={`relative ${className} bg-zinc-950 overflow-hidden`}>
      {/* Leaflet container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top Floating Info Bar */}
      <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5 z-10 pointer-events-none">
        {/* Coordinates Badge */}
        <div className="pointer-events-auto px-2 py-1 rounded-lg bg-black/85 border border-red-900/60 text-[10px] text-red-200 backdrop-blur-md flex items-center gap-1 shadow-md">
          <MapPin className="w-3 h-3 text-red-400 shrink-0" />
          <span className="font-mono">{safeLat.toFixed(5)}, {safeLng.toFixed(5)}</span>
        </div>

        {/* Action buttons */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          {/* Map Layer Switch */}
          <button
            type="button"
            onClick={toggleMapType}
            title={mapType === 'osm' ? 'สลับดูภาพถ่ายดาวเทียม' : 'สลับดูแผนที่ถนนปกติ'}
            className="p-1.5 rounded-lg bg-black/85 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white text-[10px] backdrop-blur-md shadow-md transition-colors cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
          </button>

          {/* Re-center button */}
          <button
            type="button"
            onClick={handleRecenter}
            title="จัดกึ่งกลางหมุดศาล"
            className="p-1.5 rounded-lg bg-black/85 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white text-[10px] backdrop-blur-md shadow-md transition-colors cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
          </button>

          {/* Open in Google Maps */}
          <a
            href={externalMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            title="เปิดพิกัดนำทางบน Google Maps"
            className="px-2 py-1 rounded-lg bg-red-950/90 hover:bg-red-800 border border-red-700/80 text-[10px] font-bold text-red-100 backdrop-blur-md flex items-center gap-1 shadow-[0_0_12px_rgba(220,38,38,0.5)] transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <span>Google Maps</span>
            <ExternalLink className="w-3 h-3 text-red-300" />
          </a>
        </div>
      </div>

      {/* Bottom Landmark Tag */}
      <div className="absolute bottom-2 left-2 right-14 pointer-events-none z-10">
        <div className="px-2.5 py-1.5 rounded-xl bg-black/90 border border-zinc-800/90 text-zinc-300 text-[10px] sm:text-[11px] backdrop-blur-md flex items-center gap-1.5 shadow-lg max-w-full">
          <Compass className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="truncate font-semibold text-white">{shrineName}</span>
          {locationDetail && (
            <>
              <span className="text-zinc-600">•</span>
              <span className="truncate text-zinc-400">{locationDetail}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
