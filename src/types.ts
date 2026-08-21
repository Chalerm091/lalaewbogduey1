export type OfferingCategory = 'beverage' | 'savory' | 'dessert' | 'fruit' | 'garland' | 'other';

export interface ClaimProof {
  id: string;
  pickerName: string;
  quantityTaken: number;
  timestamp: string; // ISO string
  proofPhotoUrl: string;
  note?: string;
  remainingAfter: number;
}

export interface OfferingPost {
  id: string;
  title: string;
  category: OfferingCategory;
  shrineName: string;
  shrineLocationDetail: string;
  initialCount: number;
  remainingCount: number;
  unit: string;
  imageUrl: string;
  vowReason: string; // e.g. "บนสอบผ่านฟิสิกส์เกรด A", "บนได้ทุนไปแลกเปลี่ยน"
  posterName: string;
  incenseFinished: boolean;
  createdAt: string; // ISO string
  claimHistory: ClaimProof[];
  viewsCount?: number;
  isUrgent?: boolean; // e.g. ของสดต้องรีบหยิบ
  lat?: number;
  lng?: number;
}

export interface Shrine {
  id: string;
  name: string;
  location_detail: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  zone?: string;
  description?: string;
  popularOfferings?: string[];
  votiveHotspotLevel?: 'high' | 'medium' | 'sacred';
  lat?: number;
  lng?: number;
}

export type ShrineSpot = Shrine;

export interface AudioSettings {
  bgMusicUrl: string;
  bgMusicName: string;
  bgMusicVolume: number;
  incenseSfxUrl: string;
  incenseSfxName: string;
  incenseSfxVolume: number;
  updatedAt?: string;
}

