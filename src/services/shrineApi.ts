import { Shrine } from '../types';
import { CAMPUS_SHRINES } from '../data/seedOfferings';

const LOCAL_FALLBACK_KEY = 'lalaew_shrines_fallback_v1';

export function getLocalFallback(): Shrine[] {
  try {
    const saved = localStorage.getItem(LOCAL_FALLBACK_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {}
  return CAMPUS_SHRINES;
}

export function saveLocalFallback(shrines: Shrine[]) {
  try {
    localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(shrines));
  } catch {}
}

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-cache, no-store, must-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
};

function notifyShrinesUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('shrine-data-updated'));
  }
}

export const shrineApi = {
  // GET /api/shrines (Active shrines for normal users - Always freshly fetched, No-store)
  async getActiveShrines(): Promise<Shrine[]> {
    try {
      const res = await fetch(`/api/shrines?_t=${Date.now()}`, {
        cache: 'no-store',
        headers: NO_CACHE_HEADERS,
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        // Save to local fallback cache so offline/fallback is always fresh
        const existingAll = getLocalFallback();
        const updatedMap = new Map(existingAll.map((s) => [s.id, s]));
        json.data.forEach((s: Shrine) => updatedMap.set(s.id, s));
        saveLocalFallback(Array.from(updatedMap.values()));
        return json.data;
      }
    } catch (err) {
      console.warn('API /api/shrines failed, using local cache:', err);
    }
    return getLocalFallback().filter((s) => s.is_active === true);
  },

  // GET /api/admin/shrines (All shrines for admin - Always freshly fetched, No-store)
  async getAllShrines(): Promise<Shrine[]> {
    try {
      const res = await fetch(`/api/admin/shrines?_t=${Date.now()}`, {
        cache: 'no-store',
        headers: NO_CACHE_HEADERS,
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        saveLocalFallback(json.data);
        return json.data;
      }
    } catch (err) {
      console.warn('API /api/admin/shrines failed, using local cache:', err);
    }
    return getLocalFallback();
  },

  // POST /api/admin/shrines (Create new shrine)
  async createShrine(data: Partial<Shrine>): Promise<Shrine> {
    try {
      const res = await fetch(`/api/admin/shrines?_t=${Date.now()}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...NO_CACHE_HEADERS,
        },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to create shrine');
      }
      
      const created = json.data;
      const existing = getLocalFallback();
      const filtered = existing.filter((s) => s.id !== created.id);
      saveLocalFallback([created, ...filtered]);
      notifyShrinesUpdated();
      return created;
    } catch (err: any) {
      console.warn('API create failed, saving to local state:', err);
      const now = new Date().toISOString();
      const newShrine: Shrine = {
        id: `shrine-${Date.now()}`,
        name: data.name || 'ศาลใหม่',
        location_detail: data.location_detail || '',
        zone: data.zone || data.location_detail || 'บริเวณมหาวิทยาลัย',
        is_active: data.is_active ?? true,
        created_at: now,
        updated_at: now,
        description: data.description || 'จุดสักการะและแก้บนประจำมหาวิทยาลัย',
        popularOfferings: data.popularOfferings || ['น้ำแดงแฟนต้า', 'พวงมาลัยดาวเรือง'],
        votiveHotspotLevel: data.votiveHotspotLevel || 'high',
        lat: data.lat,
        lng: data.lng,
      };
      const existing = getLocalFallback();
      const updated = [newShrine, ...existing];
      saveLocalFallback(updated);
      notifyShrinesUpdated();
      return newShrine;
    }
  },

  // PUT /api/admin/shrines/:id (Update shrine)
  async updateShrine(id: string, data: Partial<Shrine>): Promise<Shrine> {
    try {
      const res = await fetch(`/api/admin/shrines/${encodeURIComponent(id)}?_t=${Date.now()}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...NO_CACHE_HEADERS,
        },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to update shrine');
      }
      
      const updated = json.data;
      const existing = getLocalFallback();
      const index = existing.findIndex((s) => s.id === id);
      if (index !== -1) {
        existing[index] = { ...existing[index], ...updated };
      } else {
        existing.unshift(updated);
      }
      saveLocalFallback(existing);
      notifyShrinesUpdated();
      return updated;
    } catch (err: any) {
      console.warn('API update failed, updating local state:', err);
      const existing = getLocalFallback();
      const index = existing.findIndex((s) => s.id === id);
      if (index === -1) throw new Error('ไม่พบข้อมูลศาล');
      const updatedItem: Shrine = {
        ...existing[index],
        ...data,
        updated_at: new Date().toISOString(),
      };
      existing[index] = updatedItem;
      saveLocalFallback(existing);
      notifyShrinesUpdated();
      return updatedItem;
    }
  },

  // DELETE /api/admin/shrines/:id (Soft delete or permanent delete)
  async deleteShrine(id: string, permanent: boolean = false): Promise<Shrine> {
    try {
      const url = `/api/admin/shrines/${encodeURIComponent(id)}${permanent ? '?permanent=true&' : '?'}_t=${Date.now()}`;
      const res = await fetch(url, {
        method: 'DELETE',
        headers: NO_CACHE_HEADERS,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to delete shrine');
      }
      
      const existing = getLocalFallback();
      const index = existing.findIndex((s) => s.id === id);
      if (index !== -1) {
        if (permanent) {
          existing.splice(index, 1);
        } else {
          existing[index] = json.data;
        }
        saveLocalFallback(existing);
      }
      notifyShrinesUpdated();
      return json.data;
    } catch (err: any) {
      console.warn('API delete failed, updating local state:', err);
      const existing = getLocalFallback();
      const index = existing.findIndex((s) => s.id === id);
      if (index === -1) throw new Error('ไม่พบข้อมูลศาล');
      
      let item = existing[index];
      if (permanent) {
        existing.splice(index, 1);
      } else {
        item = {
          ...item,
          is_active: false,
          updated_at: new Date().toISOString(),
        };
        existing[index] = item;
      }
      saveLocalFallback(existing);
      notifyShrinesUpdated();
      return item;
    }
  },

  // POST /api/admin/shrines/reset
  async resetShrines(): Promise<Shrine[]> {
    try {
      const res = await fetch(`/api/admin/shrines/reset?_t=${Date.now()}`, { 
        method: 'POST',
        headers: NO_CACHE_HEADERS,
      });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        saveLocalFallback(json.data);
        notifyShrinesUpdated();
        return json.data;
      }
    } catch (err) {
      console.warn('API reset failed, falling back to local:', err);
    }
    saveLocalFallback(CAMPUS_SHRINES);
    notifyShrinesUpdated();
    return CAMPUS_SHRINES;
  },
};
