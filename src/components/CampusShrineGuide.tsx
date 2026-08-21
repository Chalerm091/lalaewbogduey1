import React from 'react';
import { Shrine } from '../types';
import { soundManager } from '../utils/audio';
import { 
  X, MapPin, Sparkles, Flame, ShieldAlert, 
  ExternalLink, Info, CheckCircle2 
} from 'lucide-react';

interface CampusShrineGuideProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectShrine: (shrineName: string) => void;
  shrines?: Shrine[];
}

export const CampusShrineGuide: React.FC<CampusShrineGuideProps> = ({
  isOpen,
  onClose,
  onSelectShrine,
  shrines = [],
}) => {
  if (!isOpen) return null;

  const handleShrineClick = (name: string) => {
    soundManager.playSacredChime();
    onSelectShrine(name);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl bg-[#111114] border border-red-900/70 rounded-2xl shadow-[0_0_60px_rgba(139,0,0,0.5)] overflow-hidden text-zinc-200 my-8"
        id="shrine-guide-modal"
      >
        {/* Top glowing banner */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-red-600 to-transparent" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white rounded-full bg-zinc-900/80 border border-zinc-800 hover:border-red-800 transition-colors"
          aria-label="ปิด"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="p-6 border-b border-zinc-800/80">
          <div className="flex items-center space-x-2 text-xs font-semibold text-red-400 uppercase tracking-wider mb-1">
            <MapPin className="w-4 h-4 text-red-500" />
            <span>Campus Shrine Directory</span>
          </div>
          <h2 className="text-xl font-bold font-heading text-red-100">
            พิกัดศาลศักดิ์สิทธิ์ประจำมหาลัย ({shrines.length} จุด)
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            จุดรวมพลบนบานยอดฮิตและแหล่งของแก้บนมงคลของชาวนิสิต/นักศึกษา
          </p>
        </div>

        {/* Shrine List */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {shrines.length === 0 ? (
            <div className="text-center py-8 text-zinc-500">
              <MapPin className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
              <p>ยังไม่มีข้อมูลศาลในขณะนี้</p>
            </div>
          ) : (
            shrines.map((shrine) => (
              <div
                key={shrine.id}
                onClick={() => handleShrineClick(shrine.name)}
                className="bg-black/60 border border-zinc-800/80 hover:border-red-600/80 rounded-xl p-4 transition-all cursor-pointer group hover:bg-red-950/20"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h4 className="text-base font-bold text-zinc-100 group-hover:text-red-300 transition-colors flex items-center gap-2">
                      <Flame className="w-4 h-4 text-red-500 candle-flame" />
                      <span>{shrine.name}</span>
                    </h4>
                    <p className="text-xs text-red-400/90 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>{shrine.location_detail || shrine.zone}</span>
                    </p>
                    {typeof shrine.lat === 'number' && typeof shrine.lng === 'number' && (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700/60 text-[10px] text-zinc-300 font-mono">
                          📍 {shrine.lat.toFixed(5)}, {shrine.lng.toFixed(5)}
                        </span>
                      </div>
                    )}
                  </div>

                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-red-950/80 border border-red-800 text-red-300 font-semibold shrink-0">
                    {shrine.votiveHotspotLevel === 'sacred' ? '✨ ยอดนิยมอันดับ 1' : '🔥 ชุมทางแก้บน'}
                  </span>
                </div>

                {shrine.description && (
                  <p className="text-xs text-zinc-400 mb-3 leading-relaxed">
                    {shrine.description}
                  </p>
                )}

                {/* Popular offerings */}
                {shrine.popularOfferings && shrine.popularOfferings.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-zinc-900">
                    <span className="text-[11px] text-zinc-500">ของแก้บนยอดฮิต:</span>
                    {shrine.popularOfferings.map((item, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2 py-0.5 bg-zinc-900 text-zinc-300 rounded border border-zinc-800"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer Note */}
        <div className="p-4 bg-zinc-950 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
          <span className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-amber-500" />
            <span>คลิกที่ศาลเพื่อกรองดูของแก้บนเฉพาะจุดนั้นได้ทันที</span>
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg border border-zinc-800"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};
