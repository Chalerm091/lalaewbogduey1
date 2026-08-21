import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { OfferingPost, ClaimProof, Shrine } from '../types';
import { formatRelativeTimeThai, formatFullDateTimeThai } from '../utils/date';
import { soundManager } from '../utils/audio';
import { getShrineCoordinates } from '../utils/shrineLocations';
import { ShrineViewerMap } from './ShrineViewerMap';
import { 
  MapPin, Clock, Flame, ChevronDown, ChevronUp, 
  CheckCircle2, AlertOctagon, Share2, Sparkles, 
  Image as ImageIcon, Eye, ArrowRight, User,
  Edit, Trash2, ShieldAlert, Crown, ChevronLeft, 
  ChevronRight, Map, ExternalLink, Compass
} from 'lucide-react';

interface OfferingCardProps {
  post: OfferingPost;
  onOpenClaimModal: (post: OfferingPost) => void;
  onOpenChantModal: () => void;
  onViewImage: (imageUrl: string, title: string) => void;
  onOpenEditModal: (post: OfferingPost) => void;
  onDeletePost: (postId: string) => void;
  onDeleteClaimProof?: (postId: string, proofId: string) => void;
  isAdmin?: boolean;
  shrines?: Shrine[];
}

export const OfferingCard: React.FC<OfferingCardProps> = ({
  post,
  onOpenClaimModal,
  onOpenChantModal,
  onViewImage,
  onOpenEditModal,
  onDeletePost,
  onDeleteClaimProof,
  isAdmin = false,
  shrines = [],
}) => {
  const [isShowingMap, setIsShowingMap] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const isAvailable = post.remainingCount > 0;
  const isAllGone = post.remainingCount === 0;
  const isRunningLow = post.remainingCount > 0 && post.remainingCount <= Math.max(1, Math.floor(post.initialCount * 0.25));

  const percentLeft = Math.round((post.remainingCount / post.initialCount) * 100);

  // Dynamic Shrine Coordinates for Map View (Prioritizes Admin-updated shrine from DB)
  const matchingShrine = shrines?.find(
    (s) => s.name === post.shrineName || (post.shrineName && s.name.includes(post.shrineName)) || (post.shrineName && post.shrineName.includes(s.name))
  );
  const effectiveLat = matchingShrine?.lat ?? post.lat;
  const effectiveLng = matchingShrine?.lng ?? post.lng;
  const coordinates = getShrineCoordinates(post.shrineName, effectiveLat, effectiveLng, shrines);

  const toggleMapView = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    soundManager.playSacredChime();
    setIsShowingMap((prev) => !prev);
  };

  const handleShare = async () => {
    soundManager.playSacredChime();
    const shareText = `👻 [ลาแล้วบอกด้วย] ${post.title} เหลืออีก ${post.remainingCount} ${post.unit} @ ${post.shrineName}`;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareText;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.warn('Failed to copy share text', err);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleDeleteClick = () => {
    soundManager.playGongSound();
    setIsConfirmingDelete(true);
  };

  const handleConfirmDelete = () => {
    soundManager.playGongSound();
    onDeletePost(post.id);
    setIsConfirmingDelete(false);
  };

  return (
    <div 
      className={`relative rounded-2xl overflow-hidden bg-[#111114] border transition-all duration-300 ${
        isAllGone 
          ? 'border-zinc-800/80 opacity-75 hover:opacity-100' 
          : 'border-red-900/60 eerie-card-glow'
      }`}
      id={`offering-card-${post.id}`}
    >
      {/* Top Status Accent Bar */}
      <div 
        className={`h-1 w-full ${
          isAllGone 
            ? 'bg-zinc-700' 
            : isRunningLow 
              ? 'bg-amber-600' 
              : 'bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.8)]'
        }`}
      />

      {/* Delete Confirmation Overlay */}
      {isConfirmingDelete && (
        <div className="absolute inset-0 z-30 bg-black/90 backdrop-blur-sm p-6 flex flex-col items-center justify-center text-center animate-in fade-in duration-200">
          <div className="w-12 h-12 rounded-full bg-red-950/80 border border-red-700 flex items-center justify-center text-red-400 mb-3 shadow-[0_0_20px_rgba(220,38,38,0.6)]">
            <Trash2 className="w-6 h-6 animate-bounce" />
          </div>
          <h4 className="text-base font-bold text-white mb-1">
            ยืนยันการลบโพสต์นี้?
          </h4>
          <p className="text-xs text-zinc-400 mb-4 max-w-xs line-clamp-2">
            &ldquo;{post.title}&rdquo; จะถูกลบออกจากระบบทันที
          </p>
          <div className="flex gap-2.5 w-full max-w-xs">
            <button
              onClick={() => setIsConfirmingDelete(false)}
              className="flex-1 py-2 px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-semibold rounded-xl transition-colors"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleConfirmDelete}
              id={`confirm-delete-btn-${post.id}`}
              className="flex-1 py-2 px-3 bg-red-700 hover:bg-red-600 text-white text-xs font-bold rounded-xl border border-red-500 shadow-[0_0_15px_rgba(220,38,38,0.6)] transition-all"
            >
              ลบโพสต์ทันที
            </button>
          </div>
        </div>
      )}

      {/* Card Header & Media Container (Photo vs Interactive Map Slider) */}
      <div className="relative aspect-video sm:aspect-4/3 w-full bg-black overflow-hidden group select-none">
        <AnimatePresence mode="wait" initial={false}>
          {!isShowingMap ? (
            <motion.div
              key="image-view"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full h-full"
            >
              <img
                src={post.imageUrl}
                alt={post.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                onClick={() => onViewImage(post.imageUrl, post.title)}
                referrerPolicy="no-referrer"
              />

              {/* Dark Vignette Overlay on Image */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-black/25 to-black/60 pointer-events-none" />

              {/* Remaining Count Bar Overlay on Image View */}
              <div className="absolute bottom-0 left-0 right-0 p-3 pt-6 bg-gradient-to-t from-[#111114] to-transparent pointer-events-none">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-zinc-300 font-medium">
                    คงเหลือ : <strong className={isAllGone ? 'text-zinc-500' : 'text-red-400 font-bold'}>{post.remainingCount}</strong> / {post.initialCount} {post.unit}
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    {percentLeft}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-zinc-900/90 rounded-full overflow-hidden border border-zinc-800/80">
                  <div 
                    className={`h-full transition-all duration-500 rounded-full ${
                      isAllGone 
                        ? 'bg-zinc-700 w-0' 
                        : isRunningLow 
                          ? 'bg-gradient-to-r from-amber-600 to-amber-400' 
                          : 'bg-gradient-to-r from-red-800 to-red-500 shadow-[0_0_8px_rgba(220,38,38,0.8)]'
                    }`}
                    style={{ width: `${percentLeft}%` }}
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="map-view"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full h-full bg-[#121316] flex flex-col"
            >
              {/* Interactive Sacred Shrine Leaflet Map with Real-time Re-centering & Markers */}
              <ShrineViewerMap
                key={`map-${post.id}-${coordinates.lat}-${coordinates.lng}`}
                lat={coordinates.lat}
                lng={coordinates.lng}
                shrineName={post.shrineName}
                locationDetail={post.shrineLocationDetail}
                className="w-full h-full"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* 1. Left Arrow Button (Float Over Left Center) */}
        <button
          type="button"
          onClick={toggleMapView}
          id={`prev-media-btn-${post.id}`}
          aria-label={isShowingMap ? 'สลับกลับดูรูปภาพของแก้บน' : 'สลับดูแผนที่พิกัดศาล'}
          title={isShowingMap ? 'สลับกลับไปดูรูปภาพของแก้บน' : 'สลับไปดูแผนที่พิกัดศาล'}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-2.5 rounded-full bg-black/70 hover:bg-red-950/90 text-zinc-200 hover:text-white border border-white/25 hover:border-red-500 shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all active:scale-90 group/arrow cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover/arrow:-translate-x-0.5" />
        </button>

        {/* 2. Right Arrow Button (Float Over Right Center) */}
        <button
          type="button"
          onClick={toggleMapView}
          id={`next-media-btn-${post.id}`}
          aria-label={isShowingMap ? 'สลับกลับดูรูปภาพของแก้บน' : 'สลับดูแผนที่พิกัดศาล'}
          title={isShowingMap ? 'สลับกลับไปดูรูปภาพของแก้บน' : 'สลับไปดูแผนที่พิกัดศาล'}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-2.5 rounded-full bg-black/70 hover:bg-red-950/90 text-zinc-200 hover:text-white border border-white/25 hover:border-red-500 shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all active:scale-90 group/arrow cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover/arrow:translate-x-0.5" />
        </button>

        {/* Top Badges & Controls */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10 pointer-events-none">
          {/* Status Badge */}
          <div className="flex items-center gap-1.5 pointer-events-auto">
            {isAllGone ? (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/90 border border-zinc-700 text-zinc-300 text-xs font-semibold backdrop-blur-md shadow-lg">
                <AlertOctagon className="w-3.5 h-3.5 text-zinc-400" />
                <span>หมดแล้ว - เจ้าที่รับคืน</span>
              </div>
            ) : isRunningLow ? (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-950/90 border border-amber-600/80 text-amber-300 text-xs font-semibold backdrop-blur-md shadow-[0_0_15px_rgba(217,119,6,0.3)] animate-pulse">
                <Sparkles className="w-3.5 h-3.5" />
                <span>ใกล้หมดแล้ว! (เหลือ {post.remainingCount} {post.unit})</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-950/90 border border-red-600/80 text-red-200 text-xs font-semibold backdrop-blur-md shadow-[0_0_15px_rgba(220,38,38,0.4)]">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping mr-0.5" />
                <span>ยังเหลือของ ({post.remainingCount}/{post.initialCount} {post.unit})</span>
              </div>
            )}
          </div>

          {/* Right Mode Toggle Pill Badge & Admin */}
          <div className="flex items-center gap-1.5 pointer-events-auto">
            {/* View Mode Indicator Pill */}
            <button
              onClick={toggleMapView}
              id={`toggle-map-pill-${post.id}`}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-md flex items-center gap-1 shadow-md transition-all cursor-pointer ${
                isShowingMap
                  ? 'bg-red-900/90 border-red-500 text-white shadow-[0_0_12px_rgba(220,38,38,0.5)]'
                  : 'bg-black/80 hover:bg-black/95 border-zinc-700/80 hover:border-red-500 text-zinc-300 hover:text-white'
              }`}
              title={isShowingMap ? 'คลิกเพื่อสลับกลับไปดูรูปภาพ' : 'คลิกเพื่อดูแผนที่พิกัด'}
            >
              {isShowingMap ? (
                <>
                  <Map className="w-3 h-3 text-red-300" />
                  <span>แผนที่ (2/2)</span>
                </>
              ) : (
                <>
                  <ImageIcon className="w-3 h-3 text-amber-400" />
                  <span>รูปภาพ (1/2)</span>
                </>
              )}
            </button>

            {isAdmin && (
              <span className="px-2 py-0.5 rounded-full bg-amber-950/90 border border-amber-600 text-amber-300 text-[10px] font-bold backdrop-blur-md flex items-center gap-0.5 shadow-sm">
                <Crown className="w-3 h-3" />
                <span>Admin</span>
              </span>
            )}
            {post.incenseFinished && !isShowingMap && (
              <span className="hidden sm:flex px-2.5 py-1 rounded-full bg-black/80 border border-amber-800/80 text-amber-300 text-[11px] backdrop-blur-md items-center gap-1">
                <Flame className="w-3 h-3 text-amber-400 candle-flame" />
                <span>ธูปดับแล้ว</span>
              </span>
            )}
            {post.isUrgent && !isShowingMap && (
              <span className="px-2.5 py-1 rounded-full bg-red-950/90 border border-red-700 text-red-300 text-[11px] backdrop-blur-md">
                ⚡ ด่วน
              </span>
            )}
          </div>
        </div>

        {/* Action Controls in Corner (View Image & Quick Action when in image view) */}
        {!isShowingMap && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 z-10">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onViewImage(post.imageUrl, post.title);
              }}
              className="p-1.5 rounded-lg bg-black/70 border border-zinc-800 hover:border-red-600 text-zinc-300 hover:text-white transition-colors backdrop-blur-md cursor-pointer"
              title="ดูรูปภาพขนาดเต็ม"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Dot Pagination indicators at bottom center */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10 pointer-events-none">
          <div 
            className={`h-1.5 rounded-full transition-all duration-300 ${
              !isShowingMap ? 'bg-red-500 w-3 shadow-[0_0_6px_#ef4444]' : 'bg-zinc-600/80 w-1.5'
            }`} 
          />
          <div 
            className={`h-1.5 rounded-full transition-all duration-300 ${
              isShowingMap ? 'bg-red-500 w-3 shadow-[0_0_6px_#ef4444]' : 'bg-zinc-600/80 w-1.5'
            }`} 
          />
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-5 space-y-4">
        {/* Title & Self-Management Controls */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold font-heading text-zinc-100 group-hover:text-red-300 transition-colors leading-snug flex-1">
              {post.title}
            </h3>

            {/* Edit & Delete Action Buttons */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => {
                  soundManager.playSacredChime();
                  onOpenEditModal(post);
                }}
                id={`edit-post-btn-${post.id}`}
                title="แก้ไขโพสต์นี้"
                className="p-1.5 rounded-lg bg-zinc-900/80 hover:bg-amber-950/80 border border-zinc-800 hover:border-amber-600 text-zinc-400 hover:text-amber-300 text-xs flex items-center gap-1 transition-all cursor-pointer"
              >
                <Edit className="w-3.5 h-3.5" />
                <span className="text-[11px] hidden sm:inline">แก้ไข</span>
              </button>

              <button
                onClick={handleDeleteClick}
                id={`delete-post-btn-${post.id}`}
                title="ลบโพสต์นี้"
                className="p-1.5 rounded-lg bg-zinc-900/80 hover:bg-red-950/80 border border-zinc-800 hover:border-red-600 text-zinc-400 hover:text-red-300 text-xs flex items-center gap-1 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="text-[11px] hidden sm:inline">ลบ</span>
              </button>
            </div>
          </div>

          {/* Shrine Location with Map Trigger Hint */}
          <div 
            onClick={toggleMapView}
            className="flex items-center gap-1.5 text-xs text-red-400/90 mt-1.5 cursor-pointer group/loc hover:text-red-300 transition-colors"
            title="คลิกเพื่อสลับดูแผนที่พิกัดศาล"
          >
            <MapPin className="w-3.5 h-3.5 shrink-0 text-red-500 group-hover/loc:scale-110 transition-transform" />
            <span className="font-medium text-zinc-300 group-hover/loc:text-red-200 underline decoration-dotted underline-offset-2">{post.shrineName}</span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400 line-clamp-1">{post.shrineLocationDetail}</span>
            <span className="text-[10px] text-zinc-500 group-hover/loc:text-red-400 ml-1">
              ({isShowingMap ? 'ดูรูป 📷' : 'ดูแผนที่ 🗺️'})
            </span>
          </div>
        </div>

        {/* Vow Reason / Backstory */}
        {post.vowReason && (
          <div className="bg-black/60 border border-red-950/80 rounded-xl p-3 text-xs text-zinc-300 relative">
            <span className="text-[10px] text-red-400/90 uppercase font-semibold block mb-0.5">
              เรื่องที่บนไว้ / เจ้าของฝากบอก :
            </span>
            <p className="italic text-zinc-300 font-light">&ldquo;{post.vowReason}&rdquo;</p>
          </div>
        )}

        {/* Poster & Timestamp */}
        <div className="flex items-center justify-between text-xs text-zinc-500 pt-1 border-t border-zinc-900">
          <div className="flex items-center gap-1 text-zinc-400">
            <User className="w-3 h-3 text-zinc-500" />
            <span className="line-clamp-1">{post.posterName}</span>
          </div>
          <div className="flex items-center gap-1" title={formatFullDateTimeThai(post.createdAt)}>
            <Clock className="w-3 h-3 text-zinc-500" />
            <span>{formatRelativeTimeThai(post.createdAt)}</span>
          </div>
        </div>

        {/* Core Actions */}
        <div className="space-y-2 pt-2">
          {/* Main Action: ไปหยิบมาแล้ว / อัปเดตสถานะ */}
          <button
            onClick={() => onOpenClaimModal(post)}
            disabled={isAllGone}
            id={`claim-btn-${post.id}`}
            className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isAllGone
                ? 'bg-zinc-900 border border-zinc-800 text-zinc-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-red-900 via-red-700 to-red-900 hover:from-red-800 hover:to-red-600 text-white border border-red-600/70 shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:shadow-[0_0_30px_rgba(220,38,38,0.6)]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-red-300" />
            <span>{isAllGone ? 'ของหมดแล้ว (เจ้าที่รับคืนแล้ว)' : 'ไปหยิบมาแล้ว / อัปเดตสถานะ'}</span>
          </button>

          {/* Secondary Tools: Chant guide + Share */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onOpenChantModal}
              className="py-2 px-3 rounded-lg bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-800 hover:border-red-900 text-zinc-400 hover:text-red-300 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-amber-500 candle-flame" />
              <span>วิธีกล่าวบทสวดลา</span>
            </button>
            <button
              onClick={handleShare}
              className="py-2 px-3 rounded-lg bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-800 hover:border-red-900 text-zinc-400 hover:text-red-300 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-zinc-400" />
              <span>{copiedLink ? 'คัดลอกลิ้งก์แล้ว' : 'แชร์บอกเพื่อน'}</span>
            </button>
          </div>
        </div>

        {/* Feature #4: History Log Timeline of Proof Photos */}
        <div className="pt-2 border-t border-zinc-900">
          <button
            onClick={() => setShowHistory(!showHistory)}
            id={`toggle-history-btn-${post.id}`}
            className="w-full py-2 px-3 rounded-lg bg-black/40 hover:bg-red-950/20 border border-zinc-800/80 hover:border-red-900/60 flex items-center justify-between text-xs text-zinc-300 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <ImageIcon className="w-3.5 h-3.5 text-red-400" />
              <span className="font-semibold">
                ประวัติคนหยิบ & รูปหลักฐาน ({post.claimHistory.length})
              </span>
            </div>
            <div className="flex items-center gap-1 text-zinc-500">
              <span className="text-[11px]">{showHistory ? 'ซ่อน' : 'เปิดดู'}</span>
              {showHistory ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </div>
          </button>

          {/* Expanded Timeline Log */}
          {showHistory && (
            <div className="mt-3 space-y-3 pl-2 border-l-2 border-red-950/80 ml-2 animate-in fade-in duration-200">
              {post.claimHistory.length === 0 ? (
                <div className="p-3 text-center bg-black/50 rounded-xl border border-zinc-900 text-xs text-zinc-500">
                  ยังไม่มีคนบันทึกการหยิบ เป็นคนแรกที่ไปลาของแก้บนได้เลย!
                </div>
              ) : (
                post.claimHistory.map((item, idx) => (
                  <div 
                    key={item.id || idx}
                    className="bg-black/70 border border-zinc-800/80 rounded-xl p-3 text-xs space-y-2 relative group/item"
                  >
                    {/* Timestamp & User & Admin Delete Claim button */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-zinc-200 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="line-clamp-1">{item.pickerName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-500 shrink-0" title={formatFullDateTimeThai(item.timestamp)}>
                          {formatRelativeTimeThai(item.timestamp)}
                        </span>
                        {(isAdmin || onDeleteClaimProof) && (
                          <button
                            onClick={() => {
                              if (window.confirm(`ต้องการลบประวัติการหยิบของ "${item.pickerName}" ใช่หรือไม่?`)) {
                                soundManager.playGongSound();
                                onDeleteClaimProof?.(post.id, item.id);
                              }
                            }}
                            title="ลบประวัติการหยิบนี้ (Admin/Manage)"
                            className="p-1 rounded text-zinc-500 hover:text-red-400 hover:bg-red-950/60 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Quantity taken & remaining */}
                    <div className="flex items-center gap-2 text-[11px] text-red-300">
                      <span className="px-2 py-0.5 bg-red-950/80 border border-red-900/60 rounded text-red-200 font-bold">
                        หยิบไป {item.quantityTaken} {post.unit}
                      </span>
                      <span className="text-zinc-500">
                        (เหลือที่ศาล {item.remainingAfter} {post.unit})
                      </span>
                    </div>

                    {/* Proof Photo Thumbnail */}
                    {item.proofPhotoUrl && (
                      <div className="relative rounded-lg overflow-hidden border border-red-900/40 group/proof cursor-pointer">
                        <img
                          src={item.proofPhotoUrl}
                          alt="หลักฐานการหยิบ"
                          className="w-full h-28 object-cover group-hover/proof:scale-105 transition-transform"
                          onClick={() => onViewImage(item.proofPhotoUrl, `หลักฐานการหยิบโดย ${item.pickerName}`)}
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/30 group-hover/proof:bg-transparent transition-colors flex items-end justify-end p-1.5">
                          <span className="text-[9px] bg-black/80 px-1.5 py-0.5 rounded text-zinc-300 border border-zinc-700">
                            คลิกดูรูปใหญ่ 🔍
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Note */}
                    {item.note && (
                      <p className="text-zinc-400 italic text-[11px] bg-zinc-950/60 p-2 rounded-lg border border-zinc-900">
                        &ldquo;{item.note}&rdquo;
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

