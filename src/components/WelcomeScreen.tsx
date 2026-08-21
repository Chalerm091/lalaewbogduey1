import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Sparkles, Volume2, User, AlertCircle } from 'lucide-react';
import { AudioSettings } from '../types';
import { soundManager } from '../utils/audio';
import shrineBgImage from '../assets/images/thai_shrine_altar_dark_1787246547784.jpg';

interface WelcomeScreenProps {
  isOpen: boolean;
  onEnter: (name: string) => void;
  audioSettings?: AudioSettings;
  defaultUserName?: string;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ 
  isOpen, 
  onEnter,
  audioSettings,
  defaultUserName = '',
}) => {
  const [userName, setUserName] = useState(defaultUserName);
  const [isIncenseLit, setIsIncenseLit] = useState(false);
  const [inputError, setInputError] = useState('');

  // Sync state when screen opens or defaultUserName changes
  useEffect(() => {
    if (isOpen) {
      setIsIncenseLit(false);
      setInputError('');
      if (defaultUserName) {
        setUserName(defaultUserName);
      }
    }
  }, [isOpen, defaultUserName]);

  const handleStart = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isIncenseLit) return;

    const trimmedName = userName.trim();
    if (!trimmedName) {
      setInputError('กรุณาใส่ชื่อของคุณก่อนจุดธูปเริ่มต้น');
      soundManager.playSacredChime();
      return;
    }

    setInputError('');
    setIsIncenseLit(true);

    // 1. Play Incense Button SFX (Audio 2) immediately for 1 round
    soundManager.playIncenseSfx(audioSettings?.incenseSfxUrl, audioSettings?.incenseSfxVolume);

    // 2. Delay briefly for flame animation, then trigger onEnter with the username
    setTimeout(() => {
      onEnter(trimmedName);
    }, 450);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="welcome-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#050505] text-zinc-100 overflow-hidden select-none"
          id="welcome-screen-overlay"
        >
          {/* Atmospheric Shrine Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 scale-105"
            style={{ backgroundImage: `url(${shrineBgImage})` }}
          />

          {/* Dark Atmospheric Overlays for maximum text contrast and mysterious ambiance */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/75 to-black/90 backdrop-blur-[2px] pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(185,28,28,0.18)_0%,rgba(10,3,3,0.7)_55%,#050505_100%)] pointer-events-none" />
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] bg-red-950/20 blur-[130px] rounded-full pointer-events-none" />

          {/* Compact Minimalist Glassmorphism Center Card */}
          <div className="relative z-10 max-w-md w-full mx-4 p-6 sm:p-8 rounded-3xl bg-zinc-950/75 border border-red-900/40 shadow-[0_0_60px_rgba(0,0,0,0.8),0_0_25px_rgba(185,28,28,0.15)] text-center backdrop-blur-2xl">
            
            {/* Sacred Icon & Incense Flame */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="flex justify-center mb-4"
            >
              <div className="relative">
                <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-b from-red-950/90 to-zinc-950 border ${
                  isIncenseLit ? 'border-amber-500 shadow-[0_0_35px_rgba(245,158,11,0.8)]' : 'border-red-700/60 shadow-[0_0_25px_rgba(220,38,38,0.35)]'
                } flex items-center justify-center transition-all duration-500`}>
                  <Flame className={`w-8 h-8 sm:w-10 sm:h-10 transition-colors duration-500 ${
                    isIncenseLit ? 'text-amber-400 animate-bounce' : 'text-red-500 candle-flame'
                  }`} />
                </div>
                {/* Incense sticks visual */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1">
                  <div className={`w-1 h-3 rounded-full transition-all duration-300 ${isIncenseLit ? 'bg-amber-400 shadow-[0_0_8px_#f59e0b]' : 'bg-red-700'}`} />
                  <div className={`w-1 h-4 rounded-full transition-all duration-300 ${isIncenseLit ? 'bg-orange-400 shadow-[0_0_10px_#ea580c]' : 'bg-red-600'}`} />
                  <div className={`w-1 h-3 rounded-full transition-all duration-300 ${isIncenseLit ? 'bg-amber-400 shadow-[0_0_8px_#f59e0b]' : 'bg-red-700'}`} />
                </div>
              </div>
            </motion.div>

            {/* Sacred Title */}
            <motion.div
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.5 }}
              className="mb-5"
            >
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-heading font-sacred drop-shadow-[0_2px_15px_rgba(220,38,38,0.5)]">
                ลาแล้วบอกด้วย
              </h1>
              <p className="text-xs text-zinc-400 mt-1">
                คอมมูนิตี้ของแก้บนศาลจำลอง • มูเตลูอย่างมีระเบียบ
              </p>
            </motion.div>

            {/* Input Form with User Name and Call to Action Button */}
            <motion.form
              onSubmit={handleStart}
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="space-y-4 text-left"
            >
              {/* User Name Input Field */}
              <div className="space-y-1.5">
                <label 
                  htmlFor="user-name-input" 
                  className="text-xs font-semibold text-zinc-300 flex items-center justify-between"
                >
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-red-400" />
                    <span>ชื่อผู้ใช้งาน / ชื่อผู้ลาของ</span>
                  </span>
                  <span className="text-[10px] text-zinc-500 font-normal">จำเป็นต้องระบุ</span>
                </label>

                <div className="relative">
                  <input
                    id="user-name-input"
                    type="text"
                    value={userName}
                    onChange={(e) => {
                      setUserName(e.target.value);
                      if (inputError) setInputError('');
                    }}
                    placeholder="ใส่ชื่อของคุณ (เช่น ชัยวัฒน์)"
                    maxLength={40}
                    disabled={isIncenseLit}
                    autoComplete="nickname"
                    className={`w-full py-3 pl-4 pr-10 bg-black/60 hover:bg-black/80 focus:bg-black/90 text-white placeholder-zinc-500 text-sm rounded-xl border transition-all outline-none backdrop-blur-md shadow-inner ${
                      inputError 
                        ? 'border-red-500 focus:border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.35)]' 
                        : 'border-zinc-800 focus:border-red-600 focus:shadow-[0_0_15px_rgba(220,38,38,0.3)]'
                    }`}
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                    <User className="w-4 h-4" />
                  </div>
                </div>

                {/* Validation Error Message */}
                {inputError && (
                  <div className="flex items-center gap-1.5 text-[11px] text-red-400 animate-in fade-in slide-in-from-top-1 duration-200">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{inputError}</span>
                  </div>
                )}
              </div>

              {/* Enter Button (Disabled / Dimmed if empty) */}
              <button
                type="submit"
                disabled={isIncenseLit || !userName.trim()}
                id="enter-shrine-cta-btn"
                className={`group relative w-full py-3.5 sm:py-4 px-6 sm:px-8 rounded-xl font-medium text-base sm:text-lg transition-all duration-300 flex items-center justify-center gap-3 overflow-hidden border ${
                  !userName.trim() || isIncenseLit
                    ? 'bg-zinc-900/80 border-zinc-800 text-zinc-500 cursor-not-allowed opacity-60'
                    : 'bg-gradient-to-r from-red-800 via-red-700 to-amber-700 hover:from-red-700 hover:to-amber-600 text-white shadow-[0_0_25px_rgba(220,38,38,0.5)] hover:shadow-[0_0_40px_rgba(220,38,38,0.8)] active:scale-[0.98] border-red-500/40 cursor-pointer'
                }`}
              >
                {/* Button shine glow */}
                {userName.trim() && !isIncenseLit && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />
                )}
                
                <Flame className={`w-5 h-5 transition-transform duration-300 group-hover:scale-125 ${
                  isIncenseLit ? 'text-amber-300 animate-spin' : userName.trim() ? 'text-amber-300' : 'text-zinc-500'
                }`} />
                <span className="font-semibold tracking-wide font-heading">
                  {isIncenseLit ? 'กำลังจุดธูป...' : 'จุดธูปเพื่อเริ่มต้น (เข้าสู่พื้นที่)'}
                </span>
                <Sparkles className={`w-4 h-4 opacity-80 group-hover:opacity-100 ${
                  userName.trim() ? 'text-amber-300' : 'text-zinc-500'
                }`} />
              </button>

              {/* Minimal Audio Notice */}
              <div className="flex items-center justify-center gap-2 text-xs text-zinc-400/90 pt-1 text-center">
                <Volume2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span className="leading-snug">เมื่อกดเข้าสู่ระบบ เสียงบรรยากาศพื้นหลังจะเริ่มเล่นอัตโนมัติ (สามารถเปิด/ปิดได้)</span>
              </div>
            </motion.form>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
