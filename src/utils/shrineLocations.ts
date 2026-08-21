import { Shrine } from '../types';
import { getLocalFallback } from '../services/shrineApi';

export interface ShrineCoordinates {
  lat: number;
  lng: number;
  zoom: number;
  zone: string;
}

export const DEFAULT_CAMPUS_CENTER: ShrineCoordinates = {
  lat: 15.1195,
  lng: 104.9045,
  zoom: 17,
  zone: 'มหาวิทยาลัย (Campus Central)',
};

export const KNOWN_SHRINE_COORDINATES: Record<string, ShrineCoordinates> = {
  'ศาลท้าวมหาพรหม': {
    lat: 15.11924,
    lng: 104.90382,
    zoom: 18,
    zone: 'หน้าตึกเรียนรวม ลานประดู่ ใต้ร่มต้นไทร',
  },
  'ศาลเจ้าพ่อเสือมหาลัย': {
    lat: 15.12153,
    lng: 104.90601,
    zoom: 18,
    zone: 'โต๊ะบูชาเงิน หน้าศาลเจ้าพ่อเสือ ประตูทางเข้าหลัก 1',
  },
  'ศาลตายายหน้าหอพักนักศึกษา': {
    lat: 15.11652,
    lng: 104.90154,
    zoom: 18,
    zone: 'ลานหน้าหอ 4 (หอพักในชาย-หญิง)',
  },
  'ศาลเจ้าแม่สระบัวโบราณ': {
    lat: 15.11786,
    lng: 104.90725,
    zoom: 18,
    zone: 'แท่นหินอ่อนริมสระบัว ข้างตึกคณะศิลปศาสตร์',
  },
  'ศาลพระภูมิคณะวิทยาศาสตร์': {
    lat: 15.12051,
    lng: 104.90208,
    zoom: 18,
    zone: 'ลานโพธิ์ ตึกเคมี-ชีววิทยา',
  },
};

/**
 * Look up coordinates for any shrine with priority:
 * 1. Explicit customLat & customLng
 * 2. Active shrines list from DB/API
 * 3. Dynamic Local fallback cache (updated by Admin)
 * 4. Known hardcoded coordinates
 * 5. Deterministic calculation
 */
export function getShrineCoordinates(
  shrineName: string, 
  customLat?: number, 
  customLng?: number,
  dynamicShrines?: Shrine[]
): ShrineCoordinates {
  // 1. Explicit valid customLat & customLng passed
  if (
    typeof customLat === 'number' && 
    typeof customLng === 'number' && 
    !isNaN(customLat) && 
    !isNaN(customLng) &&
    customLat !== 0 &&
    customLng !== 0
  ) {
    return {
      lat: customLat,
      lng: customLng,
      zoom: 17,
      zone: shrineName,
    };
  }

  // 2. Look up in dynamicShrines (from App state)
  const shrinesList = (dynamicShrines && dynamicShrines.length > 0) 
    ? dynamicShrines 
    : getLocalFallback();

  if (shrinesList && shrinesList.length > 0) {
    const matched = shrinesList.find((s) => {
      if (!s.name) return false;
      const cleanTarget = shrineName.trim().toLowerCase();
      const cleanName = s.name.trim().toLowerCase();
      return cleanTarget === cleanName || cleanTarget.includes(cleanName) || cleanName.includes(cleanTarget);
    });

    if (matched && typeof matched.lat === 'number' && typeof matched.lng === 'number' && !isNaN(matched.lat) && !isNaN(matched.lng)) {
      return {
        lat: matched.lat,
        lng: matched.lng,
        zoom: 18,
        zone: matched.location_detail || matched.zone || shrineName,
      };
    }
  }

  // 3. Exact or partial match in static dictionary
  const key = Object.keys(KNOWN_SHRINE_COORDINATES).find(
    (k) => shrineName.includes(k) || k.includes(shrineName)
  );

  if (key) {
    return KNOWN_SHRINE_COORDINATES[key];
  }

  // 4. Deterministic calculation for custom/dynamic shrines within campus bounds
  let hash = 0;
  for (let i = 0; i < shrineName.length; i++) {
    hash = (hash << 5) - hash + shrineName.charCodeAt(i);
    hash |= 0;
  }
  const offsetLat = ((Math.abs(hash) % 120) - 60) * 0.000045;
  const offsetLng = ((Math.abs(hash >> 3) % 120) - 60) * 0.000045;

  return {
    lat: Number((DEFAULT_CAMPUS_CENTER.lat + offsetLat).toFixed(6)),
    lng: Number((DEFAULT_CAMPUS_CENTER.lng + offsetLng).toFixed(6)),
    zoom: 17,
    zone: shrineName,
  };
}

/**
 * Generates an embedded Google Maps iframe URL with search query pin
 */
export function getGoogleMapsEmbedUrl(lat: number, lng: number, label: string): string {
  const query = encodeURIComponent(`${label} (${lat},${lng})`);
  return `https://maps.google.com/maps?q=${lat},${lng}&hl=th&z=17&t=m&output=embed`;
}

/**
 * Generates a direct Google Maps external navigation URL
 */
export function getGoogleMapsExternalUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}
