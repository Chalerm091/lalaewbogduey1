import React from 'react';
import { soundManager } from '../utils/audio';
import { 
  Flame, Plus, Sparkles, Home, ArrowLeft,
  MapPin, BookOpen, Skull, ShieldCheck, Crown, LogOut, Music, User
} from 'lucide-react';

interface HeaderProps {
  onGoHome: () => void;
  onNavigateBack: () => void;
  onOpenCreateModal: () => void;
  onOpenChantModal: () => void;
  onOpenShrineGuideModal: () => void;
  onOpenAdminModal: () => void;
  onOpenShrineManagerModal?: () => void;
  onOpenAudioSettingsModal?: () => void;
  onLogoutAdmin: () => void;
  isAdmin: boolean;
  availableCount: number;
  userName?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onGoHome,
  onNavigateBack,
  onOpenCreateModal,
  onOpenChantModal,
  onOpenShrineGuideModal,
  onOpenAdminModal,
  onOpenShrineManagerModal,
  onOpenAudioSettingsModal,
  onLogoutAdmin,
  isAdmin,
  availableCount,
  userName = '',
}) => {
  const handleBackClick = () => {
    soundManager.playSacredChime();
    onNavigateBack();
  };

  const handleHomeClick = () => {
    soundManager.playSacredChime();
    onGoHome();
  };

  const handleChantClick = () => {
    soundManager.playSacredChime();
    onOpenChantModal();
  };

  const handleCreateClick = () => {
    soundManager.playGongSound();
    onOpenCreateModal();
  };

  const handleSecretDotClick = () => {
    soundManager.playGongSound();
    onOpenAdminModal();
  };

  return (
    <header className="relative border-b border-red-950/80 bg-black/85 backdrop-blur-md z-30">
      {/* Top glowing crimson line with Secret 2-dot button on top right */}
      <div className="relative h-2 w-full bg-gradient-to-r from-red-950 via-red-600 to-red-950 shadow-[0_0_15px_rgba(220,38,38,0.7)] flex items-center justify-end px-2">
        {/* Hidden Admin Trigger (2 dots: ..) */}
        <button
          onClick={handleSecretDotClick}
          id="secret-admin-dots-btn"
          title=".."
          className="text-zinc-600 hover:text-red-300 transition-colors text-[11px] font-black tracking-widest px-1.5 py-0.5 rounded opacity-40 hover:opacity-100 cursor-pointer select-none"
          aria-label="Secret Admin Access"
        >
          ..
        </button>
      </div>

      {/* Admin Mode Active Banner */}
      {isAdmin && (
        <div className="bg-gradient-to-r from-red-950 via-red-900 to-red-950 border-b border-red-600/80 px-4 py-2 text-xs flex items-center justify-between shadow-[0_0_20px_rgba(220,38,38,0.5)]">
          <div className="flex items-center gap-2 text-amber-300 font-bold max-w-6xl mx-auto w-full justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
              </span>
              <Crown className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-amber-200">
                สถานะ: <strong className="text-amber-300 uppercase tracking-wide">โหมดแอดมิน (Admin Mode)</strong>
              </span>
              <span className="hidden sm:inline text-red-300 font-normal">
                — สิทธิ์เต็ม 100%: แก้ไขข้อความ/จำนวน, ลบโพสต์ และลบประวัติการหยิบได้อิสระ
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              {onOpenAudioSettingsModal && (
                <button
                  onClick={() => {
                    soundManager.playGongSound();
                    onOpenAudioSettingsModal();
                  }}
                  id="admin-audio-settings-btn"
                  className="py-1 px-2.5 rounded-lg bg-red-950/80 hover:bg-red-900 text-red-200 hover:text-white border border-red-700/70 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 shadow-sm"
                  title="จัดการไฟล์เสียงเพลงพื้นหลังและเสียงเอฟเฟกต์จุดธูป"
                >
                  <Music className="w-3.5 h-3.5 text-red-400" />
                  <span>จัดการไฟล์เสียง (Audio Settings)</span>
                </button>
              )}
              {onOpenShrineManagerModal && (
                <button
                  onClick={() => {
                    soundManager.playGongSound();
                    onOpenShrineManagerModal();
                  }}
                  id="admin-shrine-manager-btn"
                  className="py-1 px-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 hover:text-amber-100 border border-amber-500/50 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 shadow-sm"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>จัดการข้อมูลศาล (Shrine Manager)</span>
                </button>
              )}
              <button
                onClick={() => {
                  soundManager.playSacredChime();
                  onLogoutAdmin();
                }}
                id="admin-logout-btn"
                className="py-1 px-2.5 rounded-lg bg-black/70 hover:bg-black text-red-300 hover:text-white border border-red-700/80 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>ออกจากโหมดแอดมิน</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 md:py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Left: Back to Previous/Main Page Button & Brand Logo */}
          <div className="flex items-center gap-3.5 w-full md:w-auto justify-between md:justify-start">
            {/* Dedicated "ย้อนกลับ" (Back to Welcome Screen) Button */}
            <button
              onClick={handleBackClick}
              id="back-to-welcome-btn"
              title="ย้อนกลับไปหน้าต้อนรับ (Welcome Screen)"
              aria-label="ย้อนกลับไปหน้าต้อนรับ"
              className="group flex items-center gap-2 py-2.5 px-3.5 rounded-xl bg-zinc-950/90 hover:bg-red-950/50 border border-zinc-800 hover:border-red-700 text-zinc-300 hover:text-white transition-all duration-200 shadow-sm hover:shadow-[0_0_15px_rgba(220,38,38,0.35)] shrink-0"
            >
              <div className="flex items-center gap-1.5">
                <ArrowLeft className="w-4 h-4 text-red-400 group-hover:-translate-x-1 transition-transform duration-200" />
                <Home className="w-3.5 h-3.5 text-amber-400 opacity-80 group-hover:opacity-100" />
              </div>
              <span className="text-xs font-semibold font-heading tracking-wide">ย้อนกลับ</span>
            </button>

            {/* Brand Logo & Title (Also clickable to go Home) */}
            <button 
              onClick={handleHomeClick}
              id="brand-home-link-btn"
              className="flex items-center space-x-3 text-left group cursor-pointer focus:outline-none"
              title="คลิกเพื่อกลับสู่หน้าหลัก"
            >
              <div className="relative p-2.5 sm:p-3 bg-red-950/60 border border-red-800/80 rounded-2xl shadow-[0_0_25px_rgba(220,38,38,0.5)] flex items-center justify-center group-hover:border-red-600 transition-colors">
                <Skull className="w-6 h-6 sm:w-7 sm:h-7 text-red-500 group-hover:rotate-12 transition-transform" />
                <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 absolute -top-1 -right-1 candle-flame" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black font-heading tracking-wider text-red-100 group-hover:text-red-300 transition-colors drop-shadow-[0_2px_10px_rgba(220,38,38,0.6)]">
                    ลาแล้วบอกด้วย
                  </h1>
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-red-950/90 border border-red-800 text-[10px] font-bold text-red-300 uppercase tracking-wider">
                    Campus Shrine
                  </span>
                  {userName && (
                    <span 
                      id="current-user-badge" 
                      className="px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-700/80 text-[11px] font-semibold text-zinc-200 flex items-center gap-1 shadow-sm"
                      title={`ผู้ใช้งานปัจจุบัน: ${userName}`}
                    >
                      <User className="w-3 h-3 text-amber-400" />
                      <span className="max-w-[110px] truncate">{userName}</span>
                    </span>
                  )}
                  {isAdmin && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-950/90 border border-amber-600 text-[10px] font-bold text-amber-300 flex items-center gap-1">
                      <Crown className="w-3 h-3" />
                      <span>ADMIN</span>
                    </span>
                  )}
                </div>
                <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5 line-clamp-1">
                  คอมมูนิตี้ของแก้บนศาลมหาลัย • อัปเดตสดพร้อมหลักฐาน
                </p>
              </div>
            </button>
          </div>

          {/* Right: Quick Actions & Header Controls */}
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2.5 w-full md:w-auto">
            {/* Sacred Chant Guide */}
            <button
              onClick={handleChantClick}
              id="header-chant-guide-btn"
              className="py-2.5 px-3.5 bg-zinc-950/90 hover:bg-zinc-900 border border-zinc-800 hover:border-red-800 rounded-xl text-xs font-medium text-zinc-300 hover:text-red-200 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <BookOpen className="w-4 h-4 text-amber-500" />
              <span>คาถาลาของ (เสสัง)</span>
            </button>

            {/* Campus Shrine Directory */}
            <button
              onClick={onOpenShrineGuideModal}
              id="header-shrine-guide-btn"
              className="py-2.5 px-3.5 bg-zinc-950/90 hover:bg-zinc-900 border border-zinc-800 hover:border-red-800 rounded-xl text-xs font-medium text-zinc-300 hover:text-red-200 transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <MapPin className="w-4 h-4 text-red-500" />
              <span>พิกัดศาล ({availableCount} จุดมีของ)</span>
            </button>

            {/* Main Action: Create Post */}
            <button
              onClick={handleCreateClick}
              id="header-create-offering-btn"
              className="py-2.5 px-4 bg-gradient-to-r from-red-900 via-red-600 to-red-900 hover:from-red-800 hover:to-red-500 text-white text-xs sm:text-sm font-bold rounded-xl border border-red-500/80 shadow-[0_0_20px_rgba(220,38,38,0.5)] hover:shadow-[0_0_30px_rgba(220,38,38,0.8)] transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>ลงโพสต์ของแก้บน</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
