import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { MapPin, Navigation, Compass, Layers, Check, Sparkles } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface DraggableShrineMapProps {
  lat: number;
  lng: number;
  shrineName?: string;
  onLocationChange: (newLat: number, newLng: number) => void;
  height?: string;
}

// Campus Landmarks Preset for Quick Navigation
const CAMPUS_PRESETS = [
  { name: 'ตึกเรียนรวม', lat: 15.11924, lng: 104.90382 },
  { name: 'ประตู 1', lat: 15.12153, lng: 104.90601 },
  { name: 'หอพักใน', lat: 15.11652, lng: 104.90154 },
  { name: 'สระบัวโบราณ', lat: 15.11786, lng: 104.90725 },
  { name: 'คณะวิทยาศาสตร์', lat: 15.12051, lng: 104.90208 },
];

export const DraggableShrineMap: React.FC<DraggableShrineMapProps> = ({
  lat,
  lng,
  shrineName = 'ศาลศักดิ์สิทธิ์',
  onLocationChange,
  height = '240px',
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerInstanceRef = useRef<L.Marker | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const [isLocating, setIsLocating] = useState(false);
  const [mapTileStyle, setMapTileStyle] = useState<'streets' | 'imagery'>('streets');
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Fix default Leaflet icon paths in React bundle
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    const initialLat = !isNaN(lat) && lat !== 0 ? lat : 15.1195;
    const initialLng = !isNaN(lng) && lng !== 0 ? lng : 104.9045;

    // Create Leaflet Map Instance
    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 17,
      zoomControl: true,
      attributionControl: false,
    });
    mapInstanceRef.current = map;

    // Base Tile Layer (CartoDB Dark / Voyager or OSM)
    const streetTiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap',
    });
    streetTiles.addTo(map);
    tileLayerRef.current = streetTiles;

    // Custom Sacred Glowing Draggable Marker HTML Icon
    const sacredIcon = L.divIcon({
      className: 'custom-sacred-map-pin',
      html: `
        <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-full cursor-grab active:cursor-grabbing group">
          <!-- Outer Pulsing Glow -->
          <div class="absolute -bottom-1 w-6 h-6 rounded-full bg-red-600/40 animate-ping"></div>
          <!-- Pin Container -->
          <div class="relative z-10 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-red-950 via-red-800 to-red-950 border-2 border-red-500 text-white font-bold text-[11px] shadow-[0_4px_16px_rgba(220,38,38,0.7)] flex items-center gap-1.5 backdrop-blur-md">
            <span class="text-xs">⛩️</span>
            <span class="max-w-[120px] truncate font-medium text-[11px]">${shrineName || 'หมุดศาล'}</span>
          </div>
          <!-- Pointer Arrow -->
          <div class="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-red-600 shadow-md"></div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 36],
      popupAnchor: [0, -36],
    });

    // Create Draggable Marker
    const marker = L.marker([initialLat, initialLng], {
      icon: sacredIcon,
      draggable: true,
      autoPan: true,
    }).addTo(map);
    markerInstanceRef.current = marker;

    marker.bindPopup(`
      <div style="font-family: 'Kanit', sans-serif; font-size: 12px; color: #18181b; padding: 2px;">
        <strong style="color: #991b1b; display: block; font-size: 13px;">⛩️ ${shrineName || 'จุดตั้งศาล'}</strong>
        <p style="margin: 4px 0 0 0; color: #52525b; font-size: 11px;">📍 ลากหมุดเพื่อเปลี่ยนตำแหน่งพิกัดได้ตามต้องการ</p>
        <p style="margin: 2px 0 0 0; font-family: monospace; font-size: 10px; color: #71717a;">${initialLat.toFixed(5)}, ${initialLng.toFixed(5)}</p>
      </div>
    `);

    // 1. Listen to Drag Events on Marker (Draggable Logic)
    marker.on('dragstart', () => {
      isDraggingRef.current = true;
    });

    marker.on('drag', () => {
      const pos = marker.getLatLng();
      onLocationChange(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
    });

    marker.on('dragend', () => {
      isDraggingRef.current = false;
      const pos = marker.getLatLng();
      const newLat = Number(pos.lat.toFixed(6));
      const newLng = Number(pos.lng.toFixed(6));
      onLocationChange(newLat, newLng);
      soundManager.playSacredChime();
      map.panTo([newLat, newLng], { animate: true });
    });

    // 2. Listen to Map Click Event (Click-to-place Marker)
    map.on('click', (e: L.LeafletMouseEvent) => {
      const clickLat = Number(e.latlng.lat.toFixed(6));
      const clickLng = Number(e.latlng.lng.toFixed(6));
      marker.setLatLng([clickLat, clickLng]);
      onLocationChange(clickLat, clickLng);
      soundManager.playSacredChime();
      map.panTo([clickLat, clickLng], { animate: true });
    });

    // Ensure map container renders properly without grey tiles
    setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerInstanceRef.current = null;
    };
  }, []);

  // Synchronize Map & Marker with incoming `lat` and `lng` (Two-way Binding)
  useEffect(() => {
    if (!markerInstanceRef.current || !mapInstanceRef.current) return;
    if (isDraggingRef.current) return;

    if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
      const currentPos = markerInstanceRef.current.getLatLng();
      const diffLat = Math.abs(currentPos.lat - lat);
      const diffLng = Math.abs(currentPos.lng - lng);

      if (diffLat > 0.00001 || diffLng > 0.00001) {
        markerInstanceRef.current.setLatLng([lat, lng]);
        mapInstanceRef.current.panTo([lat, lng], { animate: true });
      }
    }
  }, [lat, lng]);

  // Update marker icon if shrine name changes
  useEffect(() => {
    if (!markerInstanceRef.current) return;
    const sacredIcon = L.divIcon({
      className: 'custom-sacred-map-pin',
      html: `
        <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-full cursor-grab active:cursor-grabbing group">
          <div class="absolute -bottom-1 w-6 h-6 rounded-full bg-red-600/40 animate-ping"></div>
          <div class="relative z-10 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-red-950 via-red-800 to-red-950 border-2 border-red-500 text-white font-bold text-[11px] shadow-[0_4px_16px_rgba(220,38,38,0.7)] flex items-center gap-1.5 backdrop-blur-md">
            <span class="text-xs">⛩️</span>
            <span class="max-w-[130px] truncate font-medium text-[11px]">${shrineName || 'หมุดศาล'}</span>
          </div>
          <div class="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-red-600 shadow-md"></div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 36],
      popupAnchor: [0, -36],
    });
    markerInstanceRef.current.setIcon(sacredIcon);
  }, [shrineName]);

  // Toggle Map Imagery / Streets Tile Layer
  const toggleTileStyle = () => {
    if (!mapInstanceRef.current) return;
    const nextStyle = mapTileStyle === 'streets' ? 'imagery' : 'streets';
    setMapTileStyle(nextStyle);

    if (tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current);
    }

    const newUrl = nextStyle === 'imagery'
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

    const newLayer = L.tileLayer(newUrl, {
      maxZoom: 19,
      attribution: nextStyle === 'imagery' ? '© ESRI Satellite' : '© OpenStreetMap',
    });
    newLayer.addTo(mapInstanceRef.current);
    tileLayerRef.current = newLayer;
  };

  // Get User Device GPS Location
  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('เบราว์เซอร์ไม่รองรับการระบุพิกัด GPS');
      return;
    }
    setIsLocating(true);
    soundManager.playSacredChime();

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const userLat = Number(pos.coords.latitude.toFixed(6));
        const userLng = Number(pos.coords.longitude.toFixed(6));
        onLocationChange(userLat, userLng);
        if (markerInstanceRef.current && mapInstanceRef.current) {
          markerInstanceRef.current.setLatLng([userLat, userLng]);
          mapInstanceRef.current.setView([userLat, userLng], 18, { animate: true });
        }
      },
      (err) => {
        setIsLocating(false);
        console.warn('Geolocation error:', err);
        alert('ไม่สามารถดึงตำแหน่ง GPS ปัจจุบันได้ กรุณาลากหมุดบนแผนที่แทน');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Preset Location Selector
  const handleSelectPreset = (presetLat: number, presetLng: number) => {
    soundManager.playSacredChime();
    onLocationChange(presetLat, presetLng);
    if (markerInstanceRef.current && mapInstanceRef.current) {
      markerInstanceRef.current.setLatLng([presetLat, presetLng]);
      mapInstanceRef.current.setView([presetLat, presetLng], 18, { animate: true });
    }
  };

  return (
    <div className="w-full space-y-2 select-none" id="draggable-shrine-map-wrapper">
      {/* Map Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-zinc-300 font-semibold">
          <MapPin className="w-3.5 h-3.5 text-red-500" />
          <span>แผนที่พิกัดศาล (Draggable Interactive Map)</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-950/80 border border-red-800 text-red-300">
            ลากหมุดหรือคลิกบนแผนที่ได้
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Current GPS Button */}
          <button
            type="button"
            onClick={handleGetCurrentLocation}
            disabled={isLocating}
            title="ค้นหาตำแหน่งปัจจุบันจาก GPS อุปกรณ์"
            className="px-2 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-red-600 rounded-lg text-[11px] text-zinc-300 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Navigation className={`w-3 h-3 text-red-400 ${isLocating ? 'animate-spin' : ''}`} />
            <span>{isLocating ? 'กำลังหาพิกัด...' : 'ตำแหน่งปัจจุบัน'}</span>
          </button>

          {/* Tile Layer Switch */}
          <button
            type="button"
            onClick={toggleTileStyle}
            title="สลับมุมมอง แผนที่ถนน / ภาพดาวเทียม"
            className="px-2 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-zinc-500 rounded-lg text-[11px] text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Layers className="w-3 h-3 text-amber-400" />
            <span>{mapTileStyle === 'streets' ? 'ถนน' : 'ดาวเทียม'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Map Box */}
      <div className="relative w-full rounded-xl overflow-hidden border border-red-900/80 shadow-[0_0_20px_rgba(220,38,38,0.25)] bg-[#121316]">
        <div
          ref={mapContainerRef}
          style={{ height, width: '100%' }}
          className="z-10 cursor-crosshair"
        />

        {/* Live Coordinate Badge Overlay (Bottom Left) */}
        <div className="absolute bottom-2 left-2 z-20 pointer-events-none">
          <div className="px-2.5 py-1 rounded-lg bg-black/85 border border-zinc-700/80 text-[10px] text-zinc-300 backdrop-blur-md flex items-center gap-1.5 shadow-md">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono">Lat: {Number(lat || 0).toFixed(5)}, Lng: {Number(lng || 0).toFixed(5)}</span>
          </div>
        </div>

        {/* Instruction Badge Overlay (Top Right) */}
        <div className="absolute top-2 right-2 z-20 pointer-events-none">
          <div className="px-2 py-0.5 rounded-md bg-red-950/90 border border-red-700/80 text-[10px] text-red-200 font-medium backdrop-blur-md shadow-md flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 text-amber-400" />
            <span>คลิกจุดใดก็ได้เพื่อย้ายหมุด</span>
          </div>
        </div>
      </div>

      {/* Quick Campus Presets Chips */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-[11px] text-zinc-500 flex items-center gap-1">
          <Compass className="w-3 h-3 text-zinc-500" />
          <span>พิกัดด่วนในมหาลัย:</span>
        </span>
        {CAMPUS_PRESETS.map((preset) => {
          const isSelected =
            Math.abs(preset.lat - lat) < 0.0002 && Math.abs(preset.lng - lng) < 0.0002;
          return (
            <button
              key={preset.name}
              type="button"
              onClick={() => handleSelectPreset(preset.lat, preset.lng)}
              className={`px-2 py-0.5 rounded-md text-[10px] font-medium border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-red-950 border-red-500 text-red-200 shadow-[0_0_8px_rgba(220,38,38,0.5)]'
                  : 'bg-zinc-950 hover:bg-zinc-900 border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {preset.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
