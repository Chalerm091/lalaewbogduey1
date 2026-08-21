import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

interface Shrine {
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

const DEFAULT_SHRINES: Shrine[] = [
  {
    id: 'shrine-brahma',
    name: 'ศาลท้าวมหาพรหม',
    location_detail: 'หน้าตึกเรียนรวม ลานประดู่ ใต้ร่มต้นไทร',
    zone: 'หน้าตึกเรียนรวม / ลานประดู่',
    is_active: true,
    created_at: new Date('2026-01-01T00:00:00.000Z').toISOString(),
    updated_at: new Date('2026-01-01T00:00:00.000Z').toISOString(),
    description: 'ศาลยอดนิยมอันดับหนึ่งสำหรับการบนขอเกรด A, สอบติดแลกเปลี่ยน และขอพ้น F',
    popularOfferings: ['น้ำแดงแฟนต้า', 'พวงมาลัยดาวเรือง 7 สี', 'กล้วยน้ำว้า 1 หวี'],
    votiveHotspotLevel: 'sacred',
    lat: 15.11924,
    lng: 104.90382,
  },
  {
    id: 'shrine-guardian',
    name: 'ศาลเจ้าพ่อเสือมหาลัย',
    location_detail: 'โต๊ะบูชาเงินตัวใหญ่ หน้าศาลเจ้าพ่อเสือ ประตูทางเข้าหลัก 1',
    zone: 'ประตูทางเข้าหลัก 1',
    is_active: true,
    created_at: new Date('2026-01-02T00:00:00.000Z').toISOString(),
    updated_at: new Date('2026-01-02T00:00:00.000Z').toISOString(),
    description: 'ศาลศักดิ์สิทธิ์ประจำมหาลัย นิยมบนเรื่องการคัดเลือกสโมสรนิสิต และกีฬาเฟรชชี่',
    popularOfferings: ['เนื้อหมูกรอบชิ้นโต', 'ไข่ต้ม 99 ฟอง', 'น้ำส้มคั้น'],
    votiveHotspotLevel: 'high',
    lat: 15.12153,
    lng: 104.90601,
  },
  {
    id: 'shrine-dorm',
    name: 'ศาลตายายหน้าหอพักนักศึกษา',
    location_detail: 'ลานหน้าหอ 4 (หอพักในชาย-หญิง)',
    zone: 'ลานหน้าหอ 4 (หอพักใน)',
    is_active: true,
    created_at: new Date('2026-01-03T00:00:00.000Z').toISOString(),
    updated_at: new Date('2026-01-03T00:00:00.000Z').toISOString(),
    description: 'เจ้าที่ดูแลความสงบหอพัก นิยมบนให้รูมเมทดี และขอให้สอบผ่านมิดเทอม',
    popularOfferings: ['นมเปรี้ยวพร้อมดื่ม', 'ส้มโอ 4 ผล', 'ขนมต้มมัด'],
    votiveHotspotLevel: 'medium',
    lat: 15.11652,
    lng: 104.90154,
  },
  {
    id: 'shrine-lotus',
    name: 'ศาลเจ้าแม่สระบัวโบราณ',
    location_detail: 'แท่นหินอ่อนริมสระบัว ข้างตึกคณะศิลปศาสตร์',
    zone: 'ข้างตึกคณะศิลปศาสตร์',
    is_active: true,
    created_at: new Date('2026-01-04T00:00:00.000Z').toISOString(),
    updated_at: new Date('2026-01-04T00:00:00.000Z').toISOString(),
    description: 'ขึ้นชื่อเรื่องขอความรัก ความเมตตาจากอาจารย์ที่ปรึกษา และการผ่านธีสิส',
    popularOfferings: ['เครื่องหอม', 'ดอกบัวขาว 9 ดอก', 'น้ำมะพร้าวอ่อน'],
    votiveHotspotLevel: 'sacred',
    lat: 15.11786,
    lng: 104.90725,
  },
  {
    id: 'shrine-sci',
    name: 'ศาลพระภูมิคณะวิทยาศาสตร์',
    location_detail: 'ลานโพธิ์ ตึกเคมี-ชีววิทยา',
    zone: 'ลานโพธิ์ ตึกเคมี',
    is_active: true,
    created_at: new Date('2026-01-05T00:00:00.000Z').toISOString(),
    updated_at: new Date('2026-01-05T00:00:00.000Z').toISOString(),
    description: 'จุดรวมพลแก้บนแล็บและคณิตศาสตร์แคลคูลัส',
    popularOfferings: ['กาแฟกระป๋อง', 'น้ำแดง', 'พิซซ่าถาดใหญ่'],
    votiveHotspotLevel: 'high',
    lat: 15.12051,
    lng: 104.90208,
  },
];

interface AudioSettings {
  bgMusicUrl: string;
  bgMusicName: string;
  bgMusicVolume: number;
  incenseSfxUrl: string;
  incenseSfxName: string;
  incenseSfxVolume: number;
  updatedAt?: string;
}

const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  bgMusicUrl: '/bg-sound.mp3',
  bgMusicName: 'เสียงดนตรีบรรยากาศศาลจำลอง (Default Mystic Ambient)',
  bgMusicVolume: 0.35,
  incenseSfxUrl: '',
  incenseSfxName: 'เสียงระฆังจุดธูปศักดิ์สิทธิ์ (Default Sacred Bell Chime)',
  incenseSfxVolume: 0.85,
  updatedAt: new Date('2026-01-01T00:00:00.000Z').toISOString(),
};

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'shrines.json');
const AUDIO_SETTINGS_FILE = path.join(DATA_DIR, 'audio_settings.json');

// Ensure data persistence helper
function loadAudioSettings(): AudioSettings {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(AUDIO_SETTINGS_FILE)) {
      fs.writeFileSync(AUDIO_SETTINGS_FILE, JSON.stringify(DEFAULT_AUDIO_SETTINGS, null, 2), 'utf-8');
      return DEFAULT_AUDIO_SETTINGS;
    }
    const raw = fs.readFileSync(AUDIO_SETTINGS_FILE, 'utf-8');
    const data = JSON.parse(raw);
    return {
      ...DEFAULT_AUDIO_SETTINGS,
      ...data,
    };
  } catch (err) {
    console.error('Error reading audio settings file:', err);
  }
  return DEFAULT_AUDIO_SETTINGS;
}

function saveAudioSettings(settings: AudioSettings) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(AUDIO_SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving audio settings file:', err);
  }
}

// Ensure data persistence helper
function loadShrines(): Shrine[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_SHRINES, null, 2), 'utf-8');
      return DEFAULT_SHRINES;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const data = JSON.parse(raw);
    if (Array.isArray(data)) {
      return data;
    }
  } catch (err) {
    console.error('Error reading shrines data file:', err);
  }
  return DEFAULT_SHRINES;
}

function saveShrines(shrines: Shrine[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(shrines, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving shrines data file:', err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON Body Parser (Increase limit for audio file uploads)
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Global No-Cache Middleware for all /api endpoints
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
  });

  // 1. GET /api/shrines : ดึงรายการศาลทั้งหมดเฉพาะที่ is_active = true (สำหรับผู้ใช้งาน)
  app.get('/api/shrines', (req, res) => {
    try {
      const allShrines = loadShrines();
      const activeShrines = allShrines.filter((s) => s.is_active === true);
      res.json({ success: true, data: activeShrines });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 2. GET /api/admin/shrines : ดึงรายการศาลทั้งหมดทุกสถานะ (สำหรับแอดมิน)
  app.get('/api/admin/shrines', (req, res) => {
    try {
      const allShrines = loadShrines();
      res.json({ success: true, data: allShrines });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 3. POST /api/admin/shrines : เพิ่มข้อมูลศาลใหม่
  app.post('/api/admin/shrines', (req, res) => {
    try {
      const { 
        name, 
        location_detail, 
        is_active = true, 
        zone, 
        description, 
        popularOfferings, 
        votiveHotspotLevel,
        lat,
        lng,
      } = req.body;

      if (!name || typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ success: false, error: 'กรุณาระบุชื่อศาล (name is required)' });
      }

      const allShrines = loadShrines();
      const now = new Date().toISOString();
      const customId = `shrine-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

      const parsedLat = typeof lat === 'number' ? lat : (lat !== undefined && !isNaN(parseFloat(lat)) ? parseFloat(lat) : undefined);
      const parsedLng = typeof lng === 'number' ? lng : (lng !== undefined && !isNaN(parseFloat(lng)) ? parseFloat(lng) : undefined);

      const newShrine: Shrine = {
        id: customId,
        name: name.trim(),
        location_detail: (location_detail || '').trim(),
        zone: (zone || location_detail || 'บริเวณมหาวิทยาลัย').trim(),
        is_active: Boolean(is_active),
        created_at: now,
        updated_at: now,
        description: (description || 'จุดสักการะและแก้บนประจำมหาวิทยาลัย').trim(),
        popularOfferings: Array.isArray(popularOfferings) && popularOfferings.length > 0
          ? popularOfferings.map((o: any) => String(o).trim()).filter(Boolean)
          : ['น้ำแดงแฟนต้า', 'พวงมาลัยดอกไม้สด', 'ผลไม้มงคล'],
        votiveHotspotLevel: (['high', 'medium', 'sacred'].includes(votiveHotspotLevel) ? votiveHotspotLevel : 'high') as any,
        lat: parsedLat,
        lng: parsedLng,
      };

      allShrines.unshift(newShrine);
      saveShrines(allShrines);

      res.status(201).json({ success: true, data: newShrine });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 4. PUT /api/admin/shrines/:id : แก้ไขชื่อศาลและรายละเอียด
  app.put('/api/admin/shrines/:id', (req, res) => {
    try {
      const { id } = req.params;
      const { 
        name, 
        location_detail, 
        is_active, 
        zone, 
        description, 
        popularOfferings, 
        votiveHotspotLevel,
        lat,
        lng,
      } = req.body;

      const allShrines = loadShrines();
      const shrineIndex = allShrines.findIndex((s) => s.id === id);

      if (shrineIndex === -1) {
        return res.status(404).json({ success: false, error: `ไม่พบข้อมูลศาลรหัส ${id}` });
      }

      const existing = allShrines[shrineIndex];
      const now = new Date().toISOString();

      const parsedLat = typeof lat === 'number' ? lat : (lat !== undefined && !isNaN(parseFloat(lat)) ? parseFloat(lat) : existing.lat);
      const parsedLng = typeof lng === 'number' ? lng : (lng !== undefined && !isNaN(parseFloat(lng)) ? parseFloat(lng) : existing.lng);

      const updatedShrine: Shrine = {
        ...existing,
        name: name !== undefined && typeof name === 'string' ? name.trim() : existing.name,
        location_detail: location_detail !== undefined ? String(location_detail).trim() : existing.location_detail,
        zone: zone !== undefined ? String(zone).trim() : (location_detail || existing.zone),
        is_active: is_active !== undefined ? Boolean(is_active) : existing.is_active,
        description: description !== undefined ? String(description).trim() : existing.description,
        popularOfferings: Array.isArray(popularOfferings) ? popularOfferings : existing.popularOfferings,
        votiveHotspotLevel: votiveHotspotLevel || existing.votiveHotspotLevel,
        lat: parsedLat,
        lng: parsedLng,
        updated_at: now,
      };

      allShrines[shrineIndex] = updatedShrine;
      saveShrines(allShrines);

      res.json({ success: true, data: updatedShrine });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 5. DELETE /api/admin/shrines/:id : ลบศาล หรือเปลี่ยนสถานะ is_active เป็น false (Soft Delete)
  app.delete('/api/admin/shrines/:id', (req, res) => {
    try {
      const { id } = req.params;
      const permanent = req.query.permanent === 'true' || req.query.mode === 'permanent';

      const allShrines = loadShrines();
      const shrineIndex = allShrines.findIndex((s) => s.id === id);

      if (shrineIndex === -1) {
        return res.status(404).json({ success: false, error: `ไม่พบข้อมูลศาลรหัส ${id}` });
      }

      if (permanent) {
        const [removed] = allShrines.splice(shrineIndex, 1);
        saveShrines(allShrines);
        return res.json({ 
          success: true, 
          message: `ลบข้อมูลศาล "${removed.name}" ถาวรเรียบร้อยแล้ว`, 
          data: removed 
        });
      } else {
        // Soft Delete: is_active = false
        const now = new Date().toISOString();
        allShrines[shrineIndex] = {
          ...allShrines[shrineIndex],
          is_active: false,
          updated_at: now,
        };
        saveShrines(allShrines);
        return res.json({ 
          success: true, 
          message: `ปิดการแสดงผลศาล "${allShrines[shrineIndex].name}" (Soft Delete) สำเร็จ`, 
          data: allShrines[shrineIndex] 
        });
      }
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 6. POST /api/admin/shrines/reset : รีเซ็ตข้อมูลศาลเป็นค่าเริ่มต้นของมหาลัย
  app.post('/api/admin/shrines/reset', (req, res) => {
    try {
      saveShrines(DEFAULT_SHRINES);
      res.json({ success: true, message: 'รีเซ็ตข้อมูลศาลเรียบร้อยแล้ว', data: DEFAULT_SHRINES });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // =========================================================================
  // AUDIO SETTINGS API (จัดการไฟล์เสียง: เสียงพื้นหลัง & เสียงเอฟเฟกต์จุดธูป)
  // =========================================================================

  // 7. GET /api/audio-settings : ดึงข้อมูลการตั้งค่าไฟล์เสียงปัจจุบัน
  app.get('/api/audio-settings', (req, res) => {
    try {
      const settings = loadAudioSettings();
      res.json({ success: true, data: settings });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 8. POST /api/admin/audio-settings : อัปเดต/บันทึกไฟล์เสียง (เพลงพื้นหลัง และ เสียง SFX จุดธูป)
  app.post('/api/admin/audio-settings', (req, res) => {
    try {
      const {
        bgMusicUrl,
        bgMusicName,
        bgMusicVolume,
        incenseSfxUrl,
        incenseSfxName,
        incenseSfxVolume,
      } = req.body;

      const current = loadAudioSettings();
      const updated: AudioSettings = {
        bgMusicUrl: typeof bgMusicUrl === 'string' ? bgMusicUrl : current.bgMusicUrl,
        bgMusicName: typeof bgMusicName === 'string' && bgMusicName.trim() ? bgMusicName.trim() : current.bgMusicName,
        bgMusicVolume: typeof bgMusicVolume === 'number' ? Math.min(1, Math.max(0, bgMusicVolume)) : current.bgMusicVolume,
        incenseSfxUrl: typeof incenseSfxUrl === 'string' ? incenseSfxUrl : current.incenseSfxUrl,
        incenseSfxName: typeof incenseSfxName === 'string' && incenseSfxName.trim() ? incenseSfxName.trim() : current.incenseSfxName,
        incenseSfxVolume: typeof incenseSfxVolume === 'number' ? Math.min(1, Math.max(0, incenseSfxVolume)) : current.incenseSfxVolume,
        updatedAt: new Date().toISOString(),
      };

      saveAudioSettings(updated);
      res.json({ success: true, message: 'บันทึกการตั้งค่าไฟล์เสียงเรียบร้อยแล้ว', data: updated });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 9. POST /api/admin/audio-settings/reset : รีเซ็ตไฟล์เสียงกลับเป็นค่าเริ่มต้น
  app.post('/api/admin/audio-settings/reset', (req, res) => {
    try {
      saveAudioSettings(DEFAULT_AUDIO_SETTINGS);
      res.json({ success: true, message: 'รีเซ็ตไฟล์เสียงกลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว', data: DEFAULT_AUDIO_SETTINGS });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shrine API & Frontend server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
