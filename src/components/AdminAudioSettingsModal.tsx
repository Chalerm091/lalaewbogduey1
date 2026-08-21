import React, { useState, useEffect, useRef } from 'react';
import { AudioSettings } from '../types';
import { audioSettingsApi, DEFAULT_AUDIO_SETTINGS } from '../services/audioSettingsApi';
import { soundManager } from '../utils/audio';
import { 
  X, Music, Volume2, VolumeX, Play, Pause, RotateCcw, 
  Save, Sparkles, Flame, CheckCircle2, AlertCircle, 
  Upload, FileAudio, Info, ShieldCheck, RefreshCw
} from 'lucide-react';

interface AdminAudioSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSettings: AudioSettings;
  onSettingsUpdated: (updated: AudioSettings) => void;
}

export const AdminAudioSettingsModal: React.FC<AdminAudioSettingsModalProps> = ({
  isOpen,
  onClose,
  currentSettings,
  onSettingsUpdated,
}) => {
  const [bgMusicUrl, setBgMusicUrl] = useState(currentSettings.bgMusicUrl);
  const [bgMusicName, setBgMusicName] = useState(currentSettings.bgMusicName);
  const [bgMusicVolume, setBgMusicVolume] = useState(currentSettings.bgMusicVolume ?? 0.35);

  const [incenseSfxUrl, setIncenseSfxUrl] = useState(currentSettings.incenseSfxUrl);
  const [incenseSfxName, setIncenseSfxName] = useState(currentSettings.incenseSfxName);
  const [incenseSfxVolume, setIncenseSfxVolume] = useState(currentSettings.incenseSfxVolume ?? 0.85);

  const [isPlayingBgPreview, setIsPlayingBgPreview] = useState(false);
  const [isPlayingSfxPreview, setIsPlayingSfxPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const bgPreviewAudioRef = useRef<HTMLAudioElement | null>(null);
  const sfxPreviewAudioRef = useRef<HTMLAudioElement | null>(null);

  const bgFileInputRef = useRef<HTMLInputElement | null>(null);
  const sfxFileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync state when currentSettings changes
  useEffect(() => {
    if (isOpen) {
      setBgMusicUrl(currentSettings.bgMusicUrl);
      setBgMusicName(currentSettings.bgMusicName);
      setBgMusicVolume(currentSettings.bgMusicVolume ?? 0.35);

      setIncenseSfxUrl(currentSettings.incenseSfxUrl);
      setIncenseSfxName(currentSettings.incenseSfxName);
      setIncenseSfxVolume(currentSettings.incenseSfxVolume ?? 0.85);
    }
  }, [isOpen, currentSettings]);

  // Clean up audio previews on unmount or modal close
  useEffect(() => {
    return () => {
      stopAllPreviews();
    };
  }, [isOpen]);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const stopAllPreviews = () => {
    if (bgPreviewAudioRef.current) {
      try {
        bgPreviewAudioRef.current.pause();
        bgPreviewAudioRef.current.currentTime = 0;
      } catch {}
      bgPreviewAudioRef.current = null;
    }
    if (sfxPreviewAudioRef.current) {
      try {
        sfxPreviewAudioRef.current.pause();
        sfxPreviewAudioRef.current.currentTime = 0;
      } catch {}
      sfxPreviewAudioRef.current = null;
    }
    soundManager.stopSynthAmbient();
    soundManager.stopPreviewAudio();
    setIsPlayingBgPreview(false);
    setIsPlayingSfxPreview(false);
  };

  // Convert uploaded File to Base64 Data URL
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  // Handle Background Music Upload
  const handleBgMusicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes('audio') && !file.name.endsWith('.mp3') && !file.name.endsWith('.wav') && !file.name.endsWith('.ogg')) {
      showToast('กรุณาอัปโหลดไฟล์เสียงที่มีนามสกุล .mp3 หรือ .wav เท่านั้น', 'error');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      showToast('ขนาดไฟล์เกิน 20MB กรุณาเลือกไฟล์ที่มีขนาดเล็กลง', 'error');
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setBgMusicUrl(base64);
      setBgMusicName(file.name);
      stopAllPreviews();
      soundManager.playSacredChime();
      showToast(`อัปโหลดไฟล์เสียงพื้นหลัง "${file.name}" เรียบร้อยแล้ว`);
    } catch (err) {
      showToast('เกิดข้อผิดพลาดในการอ่านไฟล์เสียง', 'error');
    }
  };

  // Handle Incense SFX Upload
  const handleIncenseSfxUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes('audio') && !file.name.endsWith('.mp3') && !file.name.endsWith('.wav') && !file.name.endsWith('.ogg')) {
      showToast('กรุณาอัปโหลดไฟล์เสียงที่มีนามสกุล .mp3 หรือ .wav เท่านั้น', 'error');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast('ขนาดไฟล์ SFX เกิน 10MB กรุณาเลือกไฟล์ที่ขนาดเล็กลง', 'error');
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setIncenseSfxUrl(base64);
      setIncenseSfxName(file.name);
      stopAllPreviews();
      soundManager.playSacredChime();
      showToast(`อัปโหลดไฟล์เอฟเฟกต์จุดธูป "${file.name}" เรียบร้อยแล้ว`);
    } catch (err) {
      showToast('เกิดข้อผิดพลาดในการอ่านไฟล์เสียง SFX', 'error');
    }
  };

  // Toggle Background Music Preview
  const handleToggleBgPreview = () => {
    if (isPlayingBgPreview) {
      stopAllPreviews();
    } else {
      stopAllPreviews();
      try {
        if (bgMusicUrl && (bgMusicUrl.startsWith('data:') || bgMusicUrl.startsWith('http') || bgMusicUrl.startsWith('/'))) {
          const audio = new Audio(bgMusicUrl);
          audio.volume = bgMusicVolume;
          audio.loop = true;
          audio.play().then(() => {
            setIsPlayingBgPreview(true);
          }).catch(() => {
            // Fallback synth
            soundManager.startSynthAmbient(bgMusicVolume);
            setIsPlayingBgPreview(true);
          });
          bgPreviewAudioRef.current = audio;
        } else {
          soundManager.startSynthAmbient(bgMusicVolume);
          setIsPlayingBgPreview(true);
        }
      } catch {
        soundManager.startSynthAmbient(bgMusicVolume);
        setIsPlayingBgPreview(true);
      }
    }
  };

  // Toggle Incense SFX Preview
  const handleToggleSfxPreview = () => {
    stopAllPreviews();
    setIsPlayingSfxPreview(true);
    soundManager.playIncenseSfx(incenseSfxUrl, incenseSfxVolume).then(() => {
      setTimeout(() => {
        setIsPlayingSfxPreview(false);
      }, 1500);
    });
  };

  // Reset Section 1 (BG Music) to default
  const handleResetBgMusic = () => {
    stopAllPreviews();
    setBgMusicUrl(DEFAULT_AUDIO_SETTINGS.bgMusicUrl);
    setBgMusicName(DEFAULT_AUDIO_SETTINGS.bgMusicName);
    setBgMusicVolume(DEFAULT_AUDIO_SETTINGS.bgMusicVolume);
    soundManager.playSacredChime();
    showToast('รีเซ็ตเสียงพื้นหลังเป็นค่าเริ่มต้นแล้ว', 'info');
  };

  // Reset Section 2 (Incense SFX) to default
  const handleResetIncenseSfx = () => {
    stopAllPreviews();
    setIncenseSfxUrl(DEFAULT_AUDIO_SETTINGS.incenseSfxUrl);
    setIncenseSfxName(DEFAULT_AUDIO_SETTINGS.incenseSfxName);
    setIncenseSfxVolume(DEFAULT_AUDIO_SETTINGS.incenseSfxVolume);
    soundManager.playSacredChime();
    showToast('รีเซ็ตเสียงเอฟเฟกต์จุดธูปเป็นค่าเริ่มต้นแล้ว', 'info');
  };

  // Save all settings to API and state
  const handleSaveAll = async () => {
    setIsSaving(true);
    stopAllPreviews();
    try {
      const payload: Partial<AudioSettings> = {
        bgMusicUrl,
        bgMusicName,
        bgMusicVolume,
        incenseSfxUrl,
        incenseSfxName,
        incenseSfxVolume,
      };

      const updated = await audioSettingsApi.updateSettings(payload);
      onSettingsUpdated(updated);
      soundManager.playGongSound();
      showToast('บันทึกการตั้งค่าระบบเสียงทั้งหมดสำเร็จแล้ว!');
      setTimeout(() => {
        onClose();
      }, 600);
    } catch (err: any) {
      showToast(err.message || 'ไม่สามารถบันทึกการตั้งค่าได้', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Reset all to default factory settings
  const handleResetAllToFactory = async () => {
    stopAllPreviews();
    setIsSaving(true);
    try {
      const resetData = await audioSettingsApi.resetSettings();
      setBgMusicUrl(resetData.bgMusicUrl);
      setBgMusicName(resetData.bgMusicName);
      setBgMusicVolume(resetData.bgMusicVolume);

      setIncenseSfxUrl(resetData.incenseSfxUrl);
      setIncenseSfxName(resetData.incenseSfxName);
      setIncenseSfxVolume(resetData.incenseSfxVolume);

      onSettingsUpdated(resetData);
      soundManager.playGongSound();
      showToast('รีเซ็ตไฟล์เสียงทั้งหมดเป็นค่าเริ่มต้นโรงงานเรียบร้อยแล้ว', 'info');
    } catch (err: any) {
      showToast('รีเซ็ตไม่สำเร็จ', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-3xl bg-[#111114] border border-red-900/80 rounded-2xl shadow-[0_0_60px_rgba(220,38,38,0.45)] overflow-hidden text-zinc-200 my-6 flex flex-col max-h-[92vh]"
        id="admin-audio-settings-modal"
      >
        {/* Top Crimson Line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-red-950 via-red-600 to-red-950 shadow-[0_0_15px_rgba(220,38,38,0.8)] shrink-0" />

        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-zinc-800/80 flex items-center justify-between gap-4 shrink-0 bg-zinc-950/60">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4 text-red-500" />
              <span>Admin Audio Management</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black font-heading text-red-100 flex items-center gap-2">
              <span>🎵 จัดการระบบไฟล์เสียง (Audio Settings)</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              อัปโหลดและเปลี่ยนไฟล์เสียงเพลงพื้นหลัง และเสียงเอฟเฟกต์จุดธูปแบบไดนามิก รองรับ .mp3 / .wav
            </p>
          </div>

          <button
            onClick={() => {
              stopAllPreviews();
              onClose();
            }}
            className="p-2 text-zinc-400 hover:text-white rounded-full bg-zinc-900 border border-zinc-800 hover:border-red-700 transition-colors shrink-0"
            aria-label="ปิด"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toast Alert Banner */}
        {toastMsg && (
          <div className={`px-4 py-2 text-xs font-semibold flex items-center justify-between transition-all ${
            toastMsg.type === 'error' 
              ? 'bg-red-950 border-b border-red-700 text-red-200' 
              : toastMsg.type === 'info'
              ? 'bg-zinc-900 border-b border-amber-600 text-amber-200'
              : 'bg-emerald-950/90 border-b border-emerald-700 text-emerald-200'
          }`}>
            <span className="flex items-center gap-2">
              {toastMsg.type === 'error' ? (
                <AlertCircle className="w-4 h-4" />
              ) : toastMsg.type === 'info' ? (
                <Info className="w-4 h-4 text-amber-400" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              {toastMsg.text}
            </span>
            <button onClick={() => setToastMsg(null)} className="text-xs opacity-75 hover:opacity-100">✕</button>
          </div>
        )}

        {/* Modal Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* ========================================================================= */}
          {/* SECTION 1: เสียงที่ 1: เสียงพื้นหลัง (Background Music) */}
          {/* ========================================================================= */}
          <div className="bg-zinc-950/70 border border-red-950/90 hover:border-red-800/80 rounded-2xl p-4 sm:p-5 space-y-4 transition-all">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-800/80">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-950/80 border border-red-800/80 flex items-center justify-center text-red-400 shrink-0">
                  <Music className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-red-100 flex items-center gap-2">
                    <span>ส่วนที่ 1: เสียงพื้นหลัง (Background Music)</span>
                    <span className="text-[10px] bg-red-950 border border-red-800 text-red-300 px-2 py-0.5 rounded-full font-mono">
                      วนลูป (Loop)
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-400">
                    เล่นวนลูปตลอดการใช้งานเพื่อสร้างบรรยากาศศาลจำลองอันศักดิ์สิทธิ์
                  </p>
                </div>
              </div>

              {/* Reset Section 1 button */}
              <button
                type="button"
                onClick={handleResetBgMusic}
                title="รีเซ็ตเฉพาะเสียงพื้นหลัง"
                className="self-start sm:self-auto text-xs text-zinc-400 hover:text-amber-300 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>ค่าเริ่มต้น</span>
              </button>
            </div>

            {/* Current File Display */}
            <div className="flex items-center justify-between bg-black/60 border border-zinc-800/80 rounded-xl p-3">
              <div className="flex items-center gap-3 overflow-hidden">
                <FileAudio className="w-5 h-5 text-red-400 shrink-0" />
                <div className="overflow-hidden">
                  <div className="text-xs font-semibold text-zinc-200 truncate">
                    {bgMusicName || 'ยังไม่ได้ระบุชื่อไฟล์'}
                  </div>
                  <div className="text-[11px] text-zinc-500 font-mono truncate">
                    {bgMusicUrl.startsWith('data:') 
                      ? 'ไฟล์ที่อัปโหลดเอง (Custom Uploaded Audio)' 
                      : bgMusicUrl}
                  </div>
                </div>
              </div>

              {/* Preview Button */}
              <button
                type="button"
                onClick={handleToggleBgPreview}
                className={`ml-2 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all border ${
                  isPlayingBgPreview 
                    ? 'bg-red-600 border-red-500 text-white shadow-[0_0_12px_rgba(220,38,38,0.7)] animate-pulse' 
                    : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800 hover:border-red-600'
                }`}
              >
                {isPlayingBgPreview ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>หยุดฟัง</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>ทดลองฟัง</span>
                  </>
                )}
              </button>
            </div>

            {/* Volume & Upload Control */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {/* Volume Slider */}
              <div className="space-y-1.5 bg-black/40 p-3 rounded-xl border border-zinc-800/60">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-300 font-medium flex items-center gap-1.5">
                    {bgMusicVolume === 0 ? <VolumeX className="w-4 h-4 text-zinc-500" /> : <Volume2 className="w-4 h-4 text-red-400" />}
                    <span>ระดับความดังเริ่มต้น:</span>
                  </span>
                  <span className="font-mono font-bold text-red-300">{Math.round(bgMusicVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={bgMusicVolume}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setBgMusicVolume(val);
                    if (bgPreviewAudioRef.current) {
                      bgPreviewAudioRef.current.volume = val;
                    }
                  }}
                  className="w-full accent-red-500 cursor-pointer h-1.5 bg-zinc-800 rounded-lg"
                />
              </div>

              {/* Upload Button */}
              <div className="flex items-center">
                <input
                  ref={bgFileInputRef}
                  type="file"
                  accept="audio/mp3,audio/wav,audio/ogg,.mp3,.wav,.ogg"
                  onChange={handleBgMusicUpload}
                  className="hidden"
                  id="bg-music-file-input"
                />
                <button
                  type="button"
                  onClick={() => bgFileInputRef.current?.click()}
                  className="w-full py-3 px-4 bg-zinc-900 hover:bg-zinc-800/90 border border-zinc-700 hover:border-red-600 rounded-xl text-xs font-semibold text-zinc-200 transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <Upload className="w-4 h-4 text-red-400" />
                  <span>อัปโหลด/เปลี่ยนไฟล์เสียงพื้นหลัง (.mp3, .wav)</span>
                </button>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* SECTION 2: เสียงที่ 2: เสียงเอฟเฟกต์กดปุ่มจุดธูป (Incense Button SFX) */}
          {/* ========================================================================= */}
          <div className="bg-zinc-950/70 border border-amber-950/90 hover:border-amber-800/80 rounded-2xl p-4 sm:p-5 space-y-4 transition-all">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-800/80">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-950/80 border border-amber-800/80 flex items-center justify-center text-amber-400 shrink-0">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-amber-100 flex items-center gap-2">
                    <span>ส่วนที่ 2: เสียงเอฟเฟกต์กดปุ่มจุดธูป (Incense Button SFX)</span>
                    <span className="text-[10px] bg-amber-950 border border-amber-800 text-amber-300 px-2 py-0.5 rounded-full font-mono">
                      เล่น 1 ครั้ง (One-shot)
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-400">
                    เล่นทันที 1 ครั้งเมื่อผู้ใช้กดปุ่ม "จุดธูปเพื่อเริ่มต้น" ที่หน้าแรก (Welcome Screen)
                  </p>
                </div>
              </div>

              {/* Reset Section 2 button */}
              <button
                type="button"
                onClick={handleResetIncenseSfx}
                title="รีเซ็ตเฉพาะเสียงเอฟเฟกต์จุดธูป"
                className="self-start sm:self-auto text-xs text-zinc-400 hover:text-amber-300 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>ค่าเริ่มต้น</span>
              </button>
            </div>

            {/* Current SFX File Display */}
            <div className="flex items-center justify-between bg-black/60 border border-zinc-800/80 rounded-xl p-3">
              <div className="flex items-center gap-3 overflow-hidden">
                <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
                <div className="overflow-hidden">
                  <div className="text-xs font-semibold text-zinc-200 truncate">
                    {incenseSfxName || 'เสียงระฆังจุดธูปศักดิ์สิทธิ์ (Default Chime SFX)'}
                  </div>
                  <div className="text-[11px] text-zinc-500 font-mono truncate">
                    {incenseSfxUrl.startsWith('data:') 
                      ? 'ไฟล์ที่อัปโหลดเอง (Custom SFX Audio)' 
                      : (incenseSfxUrl || 'สังเคราะห์เสียงกระดิ่งระฆังวัดไทยอัตโนมัติ (High-Res Synthesizer)')}
                  </div>
                </div>
              </div>

              {/* Preview Button */}
              <button
                type="button"
                onClick={handleToggleSfxPreview}
                className={`ml-2 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all border ${
                  isPlayingSfxPreview 
                    ? 'bg-amber-600 border-amber-500 text-white shadow-[0_0_12px_rgba(245,158,11,0.7)] animate-bounce' 
                    : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800 hover:border-amber-500'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isPlayingSfxPreview ? 'กำลังเล่น SFX...' : 'ทดลองฟังเสียง'}</span>
              </button>
            </div>

            {/* Volume & Upload Control */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {/* Volume Slider */}
              <div className="space-y-1.5 bg-black/40 p-3 rounded-xl border border-zinc-800/60">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-300 font-medium flex items-center gap-1.5">
                    {incenseSfxVolume === 0 ? <VolumeX className="w-4 h-4 text-zinc-500" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
                    <span>ระดับความดัง SFX:</span>
                  </span>
                  <span className="font-mono font-bold text-amber-300">{Math.round(incenseSfxVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={incenseSfxVolume}
                  onChange={(e) => setIncenseSfxVolume(parseFloat(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer h-1.5 bg-zinc-800 rounded-lg"
                />
              </div>

              {/* Upload Button */}
              <div className="flex items-center">
                <input
                  ref={sfxFileInputRef}
                  type="file"
                  accept="audio/mp3,audio/wav,audio/ogg,.mp3,.wav,.ogg"
                  onChange={handleIncenseSfxUpload}
                  className="hidden"
                  id="incense-sfx-file-input"
                />
                <button
                  type="button"
                  onClick={() => sfxFileInputRef.current?.click()}
                  className="w-full py-3 px-4 bg-zinc-900 hover:bg-zinc-800/90 border border-zinc-700 hover:border-amber-500 rounded-xl text-xs font-semibold text-zinc-200 transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <Upload className="w-4 h-4 text-amber-400" />
                  <span>อัปโหลด/เปลี่ยนไฟล์เสียงกดจุดธูป (.mp3, .wav)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Notice */}
          <div className="p-3.5 bg-zinc-950/60 border border-zinc-800/80 rounded-xl flex items-start gap-2.5 text-xs text-zinc-400">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              เมื่อกดบันทึก ข้อมูลไฟล์เสียงทั้งสองจะถูกนำไปใช้งานจริงบนหน้า <strong>Welcome Screen</strong> และระบบเพลงพื้นหลังของแอปพลิเคชันทันที
            </span>
          </div>

        </div>

        {/* Modal Footer with Actions */}
        <div className="p-4 bg-zinc-950 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleResetAllToFactory}
            disabled={isSaving}
            className="px-3.5 py-2 text-xs font-medium text-zinc-400 hover:text-red-400 bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>รีเซ็ตทั้งหมดกลับค่าเดิม</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopAllPreviews();
                onClose();
              }}
              className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-xl text-xs font-medium border border-zinc-800 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={isSaving}
              id="save-audio-settings-btn"
              className="py-2 px-5 bg-gradient-to-r from-red-900 via-red-600 to-red-900 hover:from-red-800 hover:to-red-500 text-white font-bold text-xs sm:text-sm rounded-xl border border-red-500/80 shadow-[0_0_20px_rgba(220,38,38,0.5)] transition-all flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>บันทึกการตั้งค่าเสียง</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
