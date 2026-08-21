import React, { useState, useRef, useEffect } from 'react';
import { OfferingPost, OfferingCategory, Shrine } from '../types';
import { soundManager } from '../utils/audio';
import { 
  X, Camera, Upload, Plus, Flame, Sparkles, AlertCircle, 
  MapPin, Tag, Image as ImageIcon, Trash2
} from 'lucide-react';

import shrineRedSoda from '../assets/images/shrine_red_soda_1787216493043.jpg';
import shrineBoiledEggs from '../assets/images/shrine_boiled_eggs_1787216504174.jpg';
import shrineFruitsGarland from '../assets/images/shrine_fruits_garland_1787216518224.jpg';

interface CreateOfferingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatePost: (newPost: OfferingPost) => void;
  shrines?: Shrine[];
  defaultPosterName?: string;
}

export const CreateOfferingModal: React.FC<CreateOfferingModalProps> = ({
  isOpen,
  onClose,
  onCreatePost,
  shrines = [],
  defaultPosterName = '',
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<OfferingCategory>('beverage');
  const [shrineName, setShrineName] = useState(shrines[0]?.name || 'ศาลท้าวมหาพรหม');
  const [customShrine, setCustomShrine] = useState('');
  const [shrineLocationDetail, setShrineLocationDetail] = useState('');
  const [initialCount, setInitialCount] = useState<number>(5);
  const [unit, setUnit] = useState('ขวด');
  const [imageUrl, setImageUrl] = useState('');
  const [vowReason, setVowReason] = useState('');
  const [posterName, setPosterName] = useState(defaultPosterName || '');
  const [incenseFinished, setIncenseFinished] = useState(true);
  const [isUrgent, setIsUrgent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync shrineName with available shrines & posterName with defaultPosterName if needed
  useEffect(() => {
    if (isOpen && defaultPosterName && !posterName) {
      setPosterName(defaultPosterName);
    }
  }, [isOpen, defaultPosterName, posterName]);

  useEffect(() => {
    if (shrines.length > 0 && !shrineName) {
      setShrineName(shrines[0].name);
      if (!shrineLocationDetail && shrines[0].location_detail) {
        setShrineLocationDetail(shrines[0].location_detail);
      }
    }
  }, [shrines, shrineName, shrineLocationDetail]);

  const handleShrineSelectChange = (val: string) => {
    setShrineName(val);
    if (val !== 'custom') {
      const selected = shrines.find((s) => s.name === val);
      if (selected && selected.location_detail) {
        setShrineLocationDetail(selected.location_detail);
      }
    }
  };

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        setErrorMsg('ไฟล์รูปภาพมีขนาดใหญ่เกินไป (สูงสุด 8MB)');
        return;
      }
      soundManager.playCameraClick();
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageUrl(event.target?.result as string);
        setErrorMsg('');
      };
      reader.readAsDataURL(file);
    }
  };

  const presetPhotos = [
    { label: 'น้ำแดง & พวงมาลัย', url: shrineRedSoda },
    { label: 'ไข่ต้มแก้บน 99 ฟอง', url: shrineBoiledEggs },
    { label: 'ผลไม้มงคล 9 อย่าง', url: shrineFruitsGarland },
    { 
      label: 'หมูกรอบ & เครื่องเซ่น', 
      url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80' 
    },
    { 
      label: 'ขนมหวานมงคล', 
      url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80' 
    },
  ];

  const categoryOptions: { key: OfferingCategory; label: string; defaultUnit: string }[] = [
    { key: 'beverage', label: '🥤 เครื่องดื่ม / น้ำแดง', defaultUnit: 'ขวด' },
    { key: 'savory', label: '🥩 อาหารคาว / ไข่ต้ม / หมูกรอบ', defaultUnit: 'ฟอง' },
    { key: 'fruit', label: '🍊 ผลไม้ / พวงมาลัย', defaultUnit: 'จาน' },
    { key: 'dessert', label: '🍡 ขนมหวาน / ขนมต้ม', defaultUnit: 'ชุด' },
    { key: 'other', label: '✨ อื่นๆ / เครื่องสักการะ', defaultUnit: 'ชิ้น' },
  ];

  const handleCategorySelect = (opt: typeof categoryOptions[0]) => {
    setCategory(opt.key);
    if (!unit || unit === 'ขวด' || unit === 'ฟอง' || unit === 'จาน' || unit === 'ชุด' || unit === 'ชิ้น') {
      setUnit(opt.defaultUnit);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('กรุณาระบุชื่อสิ่งของและจำนวน (เช่น น้ำแดง 5 ขวด @ ศาลพระพรหม)');
      return;
    }
    if (!imageUrl) {
      setErrorMsg('⚠️ กรุณาถ่ายรูปหรือเลือกภาพของแก้บนที่ศาลเพื่อเป็นหลักฐาน');
      return;
    }
    if (initialCount <= 0) {
      setErrorMsg('จำนวนของแก้บนต้องมากกว่า 0');
      return;
    }

    const selectedShrineFinal = shrineName === 'custom' ? (customShrine.trim() || 'ศาลไม่ระบุชื่อ') : shrineName;
    const matchingShrine = shrines.find((s) => s.name === selectedShrineFinal);

    soundManager.playGongSound();

    const newPost: OfferingPost = {
      id: `post-${Date.now()}`,
      title: title.trim(),
      category,
      shrineName: selectedShrineFinal,
      shrineLocationDetail: shrineLocationDetail.trim() || 'บริเวณหน้าศาล',
      initialCount,
      remainingCount: initialCount,
      unit: unit.trim() || 'ชิ้น',
      imageUrl,
      vowReason: vowReason.trim() || 'บนสำเร็จตามปรารถนา มาลาของมงคลไปทานต่อได้เลยครับ/ค่ะ',
      posterName: posterName.trim() || 'นิสิตผู้แก้บนสำเร็จ',
      incenseFinished,
      createdAt: new Date().toISOString(),
      isUrgent,
      viewsCount: 1,
      claimHistory: [],
      lat: matchingShrine?.lat,
      lng: matchingShrine?.lng,
    };

    onCreatePost(newPost);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl bg-[#111114] border border-red-900/70 rounded-2xl shadow-[0_0_60px_rgba(139,0,0,0.5)] overflow-hidden text-zinc-200 my-8"
        id="create-offering-modal"
      >
        {/* Top glowing edge */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-800 via-red-500 to-red-800" />

        {/* Close Button */}
        <button
          onClick={onClose}
          id="close-create-modal-btn"
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white rounded-full bg-zinc-900/80 border border-zinc-800 hover:border-red-700 transition-colors z-10"
          aria-label="ปิดหน้าต่าง"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="p-6 pb-4 border-b border-zinc-800/80">
          <div className="flex items-center space-x-2 text-xs font-semibold text-red-400 uppercase tracking-wider mb-1">
            <Flame className="w-4 h-4 text-red-500 candle-flame" />
            <span>สร้างโพสต์ส่งต่อของแก้บน (ลาแล้วบอกด้วย)</span>
          </div>
          <h2 className="text-xl font-bold font-heading text-red-100">
            ลงประกาศของแก้บนที่ศาล
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            แบ่งปันของมงคลให้น้องๆ เพื่อนๆ นิสิตได้ทานฟรี อิ่มท้อง ได้บุญ ไม่ทิ้งเน่าเสีย
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Photo Upload Section */}
          <div>
            <label className="block text-sm font-semibold text-zinc-200 mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-red-300">
                <Camera className="w-4 h-4 text-red-500" />
                รูปถ่ายของแก้บนที่ศาล (บังคับ)*
              </span>
              <span className="text-xs text-zinc-400 font-normal">
                ถ่ายติดบรรยากาศศาลจะดูขลังยิ่งขึ้น
              </span>
            </label>

            {!imageUrl ? (
              <div className="space-y-3">
                <div 
                  className="border-2 border-dashed border-red-900/60 hover:border-red-500 rounded-xl p-5 text-center bg-black/40 hover:bg-red-950/20 transition-all cursor-pointer group"
                  onClick={() => fileInputRef.current?.click()}
                  id="create-photo-dropzone"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                    id="create-photo-file-input"
                  />
                  <div className="w-12 h-12 mx-auto rounded-full bg-red-950/60 border border-red-800/80 flex items-center justify-center text-red-400 group-hover:scale-110 transition-transform mb-2">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-zinc-300 group-hover:text-white">
                    คลิกเพื่ออัปโหลดรูปถ่ายจริงจากกล้อง / คลังภาพ
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">
                    รองรับ JPG, PNG สูงสุด 8MB
                  </p>
                </div>

                {/* Preset image quick select */}
                <div>
                  <span className="text-[11px] text-zinc-400 block mb-1.5 flex items-center gap-1">
                    <ImageIcon className="w-3 h-3 text-red-400" />
                    หรือเลือกรูปตัวอย่างของแก้บนทั่วไป:
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {presetPhotos.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          soundManager.playCameraClick();
                          setImageUrl(preset.url);
                        }}
                        className="relative rounded-lg overflow-hidden border border-zinc-800 hover:border-red-500 aspect-video group text-left"
                      >
                        <img 
                          src={preset.url} 
                          alt={preset.label} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/60 group-hover:bg-black/30 transition-colors flex items-end p-1">
                          <span className="text-[10px] text-zinc-200 line-clamp-1 leading-tight">{preset.label}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative rounded-xl overflow-hidden border border-red-700 bg-black max-h-56">
                <img 
                  src={imageUrl} 
                  alt="ภาพของแก้บน" 
                  className="w-full h-48 object-cover" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2 right-2">
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="p-1.5 bg-red-950/90 hover:bg-red-800 text-red-200 rounded-lg border border-red-700 text-xs flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>เปลี่ยนรูป</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Title & Description */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              หัวข้อโพสต์ / รายการของแก้บน (เช่น น้ำแดง 5 ขวด @ ศาลพระพรหม) :*
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น น้ำแดง 5 ขวด @ ศาลพระพรหม หน้าตึกเรียน"
              className="w-full py-2.5 px-3.5 bg-black border border-zinc-800 focus:border-red-600 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none"
              id="create-title-input"
            />
          </div>

          {/* Category Chips */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-2 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-red-400" />
              หมวดหมู่ของแก้บน :
            </label>
            <div className="flex flex-wrap gap-2">
              {categoryOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleCategorySelect(opt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    category === opt.key
                      ? 'bg-red-950/90 border-red-600 text-red-200 shadow-[0_0_12px_rgba(220,38,38,0.3)]'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Shrine Location & Detail */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-red-400" />
                จุดศาลในมหาลัย :
              </label>
              <select
                value={shrineName}
                onChange={(e) => handleShrineSelectChange(e.target.value)}
                className="w-full py-2 px-3 bg-black border border-zinc-800 focus:border-red-600 rounded-lg text-sm text-zinc-200 focus:outline-none"
                id="create-shrine-select"
              >
                {shrines.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name} {s.zone || s.location_detail ? `(${s.zone || s.location_detail})` : ''}
                  </option>
                ))}
                <option value="custom">➕ ศาลอื่นๆ (ระบุเอง)</option>
              </select>
              {shrineName === 'custom' && (
                <input
                  type="text"
                  placeholder="ระบุชื่อศาล..."
                  value={customShrine}
                  onChange={(e) => setCustomShrine(e.target.value)}
                  className="w-full mt-2 py-1.5 px-3 bg-black border border-zinc-800 focus:border-red-600 rounded-lg text-xs text-zinc-200 focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                ตำแหน่งจุดวาง / รายละเอียดโต๊ะ :
              </label>
              <input
                type="text"
                value={shrineLocationDetail}
                onChange={(e) => setShrineLocationDetail(e.target.value)}
                placeholder="เช่น วางอยู่บนโต๊ะเงินขวามือ ข้างกระถางธูปใหญ่"
                className="w-full py-2 px-3 bg-black border border-zinc-800 focus:border-red-600 rounded-lg text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none"
                id="create-shrine-detail-input"
              />
            </div>
          </div>

          {/* Counts & Unit */}
          <div className="grid grid-cols-2 gap-3 bg-zinc-950/60 border border-zinc-800/80 p-3 rounded-xl">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                จำนวนเริ่มต้น (Initial Count) :*
              </label>
              <input
                type="number"
                min={1}
                max={999}
                required
                value={initialCount}
                onChange={(e) => setInitialCount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full py-2 px-3 bg-black border border-red-900/60 focus:border-red-500 rounded-lg text-base font-bold text-red-200 text-center focus:outline-none"
                id="create-initial-count-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                หน่วยนับ :*
              </label>
              <input
                type="text"
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="เช่น ขวด, ฟอง, จาน, ชุด"
                className="w-full py-2 px-3 bg-black border border-zinc-800 focus:border-red-600 rounded-lg text-base text-zinc-200 text-center focus:outline-none"
                id="create-unit-input"
              />
            </div>
          </div>

          {/* Reason for Vow / Story */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              เรื่องที่บนไว้ / คำขอบคุณเจ้าที่ (Vow Context) :
            </label>
            <textarea
              rows={2}
              value={vowReason}
              onChange={(e) => setVowReason(e.target.value)}
              placeholder="เช่น บนสอบผ่านไฟนอลวิชาฟิสิกส์เกรด B+ ธูปดับหมดแล้ว มาลาของมงคลไปทานต่อได้เลยครับ!"
              className="w-full py-2 px-3 bg-black border border-zinc-800 focus:border-red-600 rounded-lg text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none"
              id="create-vow-reason-input"
            />
          </div>

          {/* Poster & Ritual Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                ชื่อผู้โพสต์ / นามแฝง :
              </label>
              <input
                type="text"
                value={posterName}
                onChange={(e) => setPosterName(e.target.value)}
                placeholder="เช่น นายฟิสิกส์รอดตาย (ปี 2)"
                className="w-full py-2 px-3 bg-black border border-zinc-800 focus:border-red-600 rounded-lg text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none"
                id="create-poster-name-input"
              />
            </div>

            <div className="flex flex-col justify-center space-y-2 pt-1">
              <label className="flex items-center space-x-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={incenseFinished}
                  onChange={(e) => setIncenseFinished(e.target.checked)}
                  className="rounded border-zinc-700 text-red-600 focus:ring-red-500 bg-black"
                />
                <span className="flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  ธูปดับสนิทแล้ว (พร้อมให้เพื่อนลาได้ทันที)
                </span>
              </label>

              <label className="flex items-center space-x-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="rounded border-zinc-700 text-red-600 focus:ring-red-500 bg-black"
                />
                <span className="text-red-400">
                  ⚡ ของสด/อากาศร้อน แนะนำให้รีบมาหยิบ
                </span>
              </label>
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 bg-red-950/80 border border-red-700 rounded-xl text-red-200 text-xs flex items-center gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Submit Action */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              id="confirm-create-post-btn"
              className="flex-1 py-2.5 px-4 bg-gradient-to-r from-red-800 via-red-600 to-red-800 hover:from-red-700 hover:to-red-500 text-white font-bold text-sm rounded-xl border border-red-500/60 shadow-[0_0_25px_rgba(220,38,38,0.5)] transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>เผยแพร่ประกาศของแก้บน</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
