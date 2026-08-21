import React, { useState } from 'react';
import { soundManager } from '../utils/audio';
import { X, Flame, Bell, Copy, Check, Sparkles, AlertTriangle } from 'lucide-react';

interface ChantModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChantModal: React.FC<ChantModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const chantText = `นะโม ตัสสะ ภะคะวะโต อะระหะโต สัมมาสัมพุทธัสสะ (3 จบ)

เสสัง มังคะลัง ยาจามิ
ข้าพเจ้าขอคืนของอันเป็นมงคลนี้ เพื่อประโยชน์แก่การดำรงชีพ

(หรือแบบย่อสั้น: "เสสัง มังคะลา ยาจามะ" - ข้าพเจ้าขอลาของอันเป็นมงคลนี้ไปบริโภค ขอความสุขความเจริญจงมีแก่ข้าพเจ้า)`;

  const handleCopy = async () => {
    soundManager.playSacredChime();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(chantText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = chantText;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.warn('Failed to copy chant', err);
      // Fallback visual feedback
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePlayChime = () => {
    soundManager.playGongSound();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-lg bg-[#111113] border border-red-900/60 rounded-2xl shadow-[0_0_50px_rgba(139,0,0,0.4)] overflow-hidden text-zinc-200 p-6 md:p-8"
        id="sacred-chant-modal"
      >
        {/* Top glowing banner */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-red-600 to-transparent" />

        {/* Close Button */}
        <button
          onClick={onClose}
          id="close-chant-modal-btn"
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white rounded-full bg-zinc-900/80 border border-zinc-800 hover:border-red-800 transition-colors"
          aria-label="ปิดหน้าต่าง"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-red-950/60 border border-red-800/80 rounded-xl text-red-500 shadow-[0_0_15px_rgba(220,38,38,0.4)]">
            <Flame className="w-6 h-6 candle-flame" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-heading text-red-100 flex items-center gap-2">
              คำกล่าวลาของแก้บน / ของไหว้
            </h2>
            <p className="text-xs text-zinc-400">
              หยิบของมงคลอย่างสบายใจ ปลอดภัยจากสิ่งลี้ลับ ด้วยบทสวดโบราณ
            </p>
          </div>
        </div>

        {/* Sacred Content Card */}
        <div className="bg-black/70 border border-red-900/40 rounded-xl p-5 mb-6 relative">
          <div className="absolute top-3 right-3 flex items-center space-x-2">
            <button
              onClick={handlePlayChime}
              className="p-1.5 bg-zinc-900/90 border border-zinc-700 hover:border-red-600 rounded-lg text-zinc-300 hover:text-red-400 transition-colors flex items-center gap-1 text-xs"
              title="เคาะระฆังศาลเจ้า"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>เคาะระฆัง</span>
            </button>
            <button
              onClick={handleCopy}
              className="p-1.5 bg-zinc-900/90 border border-zinc-700 hover:border-red-600 rounded-lg text-zinc-300 hover:text-red-400 transition-colors flex items-center gap-1 text-xs"
              title="คัดลอกบทสวด"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอก'}</span>
            </button>
          </div>

          <div className="space-y-4 pr-16">
            <div>
              <span className="text-xs font-semibold text-red-400 uppercase tracking-wider block mb-1">
                ขั้นตอนที่ 1 : ตั้งนะโม
              </span>
              <p className="text-sm font-medium text-zinc-200 font-serif italic">
                &ldquo;นะโม ตัสสะ ภะคะวะโต อะระหะโต สัมมาสัมพุทธัสสะ&rdquo; <br/>
                <span className="text-xs text-zinc-400">(สวด 3 จบ ยกมือไหว้หรือพนมมือ)</span>
              </p>
            </div>

            <div className="pt-2 border-t border-zinc-800/80">
              <span className="text-xs font-semibold text-red-400 uppercase tracking-wider block mb-1">
                ขั้นตอนที่ 2 : กล่าวคาถาลาของมงคล (เสสัง)
              </span>
              <p className="text-base font-bold text-red-200 tracking-wide">
                &ldquo;เสสัง มังคะลัง ยาจามิ&rdquo;
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                คำแปล: &quot;ข้าพเจ้าขอลาของอันเป็นมงคลนี้ เพื่อประโยชน์แก่การดำรงชีพ&quot;
              </p>
            </div>
          </div>
        </div>

        {/* Etiquette Rules for Students */}
        <div className="space-y-2 mb-6 text-xs text-zinc-300">
          <div className="flex items-start space-x-2">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p>
              <strong>ของแก้บนถือเป็นของมงคล:</strong> เชื่อกันว่าทานแล้วจะส่งเสริมโชคลาภ สอบผ่านตามคนที่บนสำเร็จ
            </p>
          </div>
          <div className="flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p>
              <strong>กฎเหล็ก:</strong> รอให้ <em>ธูปดับสนิท</em> ก่อนหยิบ, หยิบพอดีทาน ไม่ทิ้งขยะเรี่ยราดที่ศาล, และ <em>ถ่ายรูปอัปเดตหลักฐานในแอป</em> ทุกครั้ง!
            </p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 bg-gradient-to-r from-red-950 via-red-900 to-red-950 hover:from-red-900 hover:to-red-800 text-white font-medium rounded-xl border border-red-700/60 shadow-[0_0_20px_rgba(220,38,38,0.3)] transition-all flex items-center justify-center gap-2 text-sm"
          >
            <span>รับทราบ & สาธุ 🙏</span>
          </button>
        </div>
      </div>
    </div>
  );
};
