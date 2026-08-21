import React, { useState, useEffect } from 'react';
import { soundManager } from '../utils/audio';
import { Lock, KeyRound, X, ShieldAlert, CheckCircle2, Eye, EyeOff } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

export const ADMIN_PASSWORD_HASH = 'Chaiwat336743';

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPassword('');
      setErrorMsg('');
      setShowPassword(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    if (password === ADMIN_PASSWORD_HASH) {
      soundManager.playSacredChime();
      onLoginSuccess();
      onClose();
    } else {
      soundManager.playGongSound();
      setErrorMsg('รหัสผ่านแอดมินไม่ถูกต้อง! กรุณาลองใหม่อีกครั้ง');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-md bg-[#111114] border border-red-900/80 rounded-2xl shadow-[0_0_50px_rgba(220,38,38,0.4)] overflow-hidden text-zinc-200"
        id="admin-login-modal"
      >
        {/* Top Crimson Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-red-950 via-red-600 to-red-950 shadow-[0_0_15px_rgba(220,38,38,0.8)]" />

        {/* Close Button */}
        <button
          onClick={onClose}
          id="close-admin-modal-btn"
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white rounded-full bg-zinc-900/80 border border-zinc-800 hover:border-red-700 transition-colors"
          aria-label="ปิด"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="p-6 pb-4 text-center">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-red-950/80 border border-red-700 flex items-center justify-center text-red-400 shadow-[0_0_25px_rgba(220,38,38,0.5)]">
            <Lock className="w-7 h-7 animate-pulse" />
          </div>
          <h2 className="text-xl font-bold font-heading text-red-100 flex items-center justify-center gap-2">
            <span>เข้าสู่โหมดแอดมินลับ</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1.5">
            ยืนยันรหัสผ่านเพื่อรับสิทธิ์ผู้ดูแลระบบ (Admin) ในการแก้ไขและลบข้อมูลทุกอย่าง 100%
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 pt-2 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-red-400" />
              <span>รหัสผ่านแอดมิน (Admin Password) :</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                autoFocus
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="กรอกรหัสผ่านผู้ดูแล..."
                className="w-full py-3 pl-3.5 pr-11 bg-black border border-red-950/80 focus:border-red-600 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-red-600 font-mono"
                id="admin-password-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-zinc-300"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-950/90 border border-red-700 rounded-xl text-red-200 text-xs flex items-center gap-2 animate-shake">
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              id="confirm-admin-login-btn"
              className="flex-1 py-2.5 px-4 bg-gradient-to-r from-red-900 via-red-600 to-red-900 hover:from-red-800 hover:to-red-500 text-white font-bold text-sm rounded-xl border border-red-500/80 shadow-[0_0_20px_rgba(220,38,38,0.5)] transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>เข้าสู่ระบบแอดมิน</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
