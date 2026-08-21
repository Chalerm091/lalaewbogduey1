import { AudioSettings } from '../types';

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  bgMusicUrl: '/bg-sound.mp3',
  bgMusicName: 'เสียงดนตรีบรรยากาศศาลจำลอง (Default Mystic Ambient)',
  bgMusicVolume: 0.35,
  incenseSfxUrl: '',
  incenseSfxName: 'เสียงระฆังจุดธูปศักดิ์สิทธิ์ (Default Sacred Bell Chime)',
  incenseSfxVolume: 0.85,
  updatedAt: new Date('2026-01-01T00:00:00.000Z').toISOString(),
};

const LOCAL_STORAGE_KEY = 'lalaew_audio_settings_v1';

function getLocalSettings(): AudioSettings {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_AUDIO_SETTINGS,
        ...parsed,
      };
    }
  } catch {}
  return DEFAULT_AUDIO_SETTINGS;
}

function saveLocalSettings(settings: AudioSettings) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(settings));
  } catch {}
}

export const audioSettingsApi = {
  // GET /api/audio-settings
  async getSettings(): Promise<AudioSettings> {
    try {
      const res = await fetch('/api/audio-settings');
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const json = await res.json();
      if (json.success && json.data) {
        saveLocalSettings(json.data);
        return json.data;
      }
    } catch (err) {
      console.warn('Failed to fetch audio settings from API, using cached data:', err);
    }
    return getLocalSettings();
  },

  // POST /api/admin/audio-settings
  async updateSettings(settings: Partial<AudioSettings>): Promise<AudioSettings> {
    const current = getLocalSettings();
    const updated: AudioSettings = {
      ...current,
      ...settings,
      updatedAt: new Date().toISOString(),
    };

    try {
      const res = await fetch('/api/admin/audio-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        saveLocalSettings(json.data);
        return json.data;
      }
      throw new Error(json.error || 'Failed to update audio settings');
    } catch (err) {
      console.warn('API update failed, saving locally:', err);
      saveLocalSettings(updated);
      return updated;
    }
  },

  // POST /api/admin/audio-settings/reset
  async resetSettings(): Promise<AudioSettings> {
    try {
      const res = await fetch('/api/admin/audio-settings/reset', { method: 'POST' });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        saveLocalSettings(json.data);
        return json.data;
      }
    } catch (err) {
      console.warn('API reset failed, resetting locally:', err);
    }
    saveLocalSettings(DEFAULT_AUDIO_SETTINGS);
    return DEFAULT_AUDIO_SETTINGS;
  },
};
