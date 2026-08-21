import React, { useState, useRef, useEffect } from 'react';
import { OfferingPost, ClaimProof } from '../types';
import { soundManager } from '../utils/audio';
import { formatFullDateTimeThai } from '../utils/date';
import { 
  X, Camera, Upload, CheckCircle2, AlertCircle, Sparkles, 
  MapPin, ShieldAlert, Image as ImageIcon, Trash2
} from 'lucide-react';

interface ClaimModalProps {
  post: OfferingPost | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmClaim: (postId: string, proof: ClaimProof, newRemainingCount: number) => void;
  defaultPickerName?: string;
}

export const ClaimModal: React.FC<ClaimModalProps> = ({
  post,
  isOpen,
  onClose,
  onConfirmClaim,
  defaultPickerName = '',
}) => {
  const [pickerName, setPickerName] = useState(defaultPickerName || '');
  const [quantityTaken, setQuantityTaken] = useState(1);
  const [newRemainingCount, setNewRemainingCount] = useState(0);
  const [proofPhotoUrl, setProofPhotoUrl] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentTimestamp, setCurrentTimestamp] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Initialize or reset state when modal opens
  useEffect(() => {
    if (post && isOpen) {
      const remaining = post.remainingCount;
      const initialTake = remaining > 0 ? 1 : 0;
      setQuantityTaken(initialTake);
      setNewRemainingCount(Math.max(0, remaining - initialTake));
      setPickerName(defaultPickerName || '');
      setProofPhotoUrl('');
      setNote('');
      setErrorMsg('');
      setCurrentTimestamp(new Date().toISOString());
      setIsCameraActive(false);
    }
  }, [post, isOpen, defaultPickerName]);

  // Clean up camera stream when modal closes
  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  if (!isOpen || !post) return null;

  // Handle quantity taken change and auto update remaining count
  const handleQuantityTakenChange = (val: number) => {
    const safeVal = Math.max(1, Math.min(post.remainingCount, val));
    setQuantityTaken(safeVal);
    setNewRemainingCount(Math.max(0, post.remainingCount - safeVal));
  };

  // Handle manual remaining count override if student sees others already took some
  const handleManualRemainingChange = (val: number) => {
    const safeVal = Math.max(0, Math.min(post.remainingCount, val));
    setNewRemainingCount(safeVal);
  };

  // Handle file upload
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
        setProofPhotoUrl(event.target?.result as string);
        setErrorMsg('');
      };
      reader.readAsDataURL(file);
    }
  };

  // Start live webcam / phone camera
  const startCamera = async () => {
    try {
      setErrorMsg('');
      if (!navigator?.mediaDevices?.getUserMedia) {
        setErrorMsg('อุปกรณ์หรือเบราว์เซอร์นี้ไม่รองรับการเปิดกล้องโดยตรง กรุณาอัปโหลดไฟล์รูปภาพแทน');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setIsCameraActive(true);
    } catch {
      setErrorMsg('ไม่สามารถเปิดกล้องได้ กรุณาอัปโหลดไฟล์รูปภาพแทน');
      setIsCameraActive(false);
    }
  };

  // Capture frame from active camera
  const capturePhoto = () => {
    if (videoRef.current) {
      soundManager.playCameraClick();
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setProofPhotoUrl(dataUrl);
      }
      // Stop camera tracks
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      setIsCameraActive(false);
    }
  };

  const cancelCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setIsCameraActive(false);
  };

  // Quick preset sample proof photo (in case user testing in emulator or desktop without file)
  const useSampleProofPhoto = () => {
    soundManager.playCameraClick();
    const sampleProofImages = [
      'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80',
    ];
    const picked = sampleProofImages[Math.floor(Math.random() * sampleProofImages.length)];
    setProofPhotoUrl(picked);
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofPhotoUrl) {
      setErrorMsg('⚠️ จำเป็นต้องอัปโหลด "รูปถ่ายหลักฐาน" การหยิบ เพื่อความโปร่งใสในคอมมูนิตี้');
      return;
    }

    if (quantityTaken <= 0) {
      setErrorMsg('กรุณาระบุจำนวนที่หยิบไปอย่างน้อย 1');
      return;
    }

    setIsSubmitting(true);
    soundManager.playGongSound();

    const proof: ClaimProof = {
      id: `proof-${Date.now()}`,
      pickerName: pickerName.trim() || 'นิสิตผู้หิวโหย (ไม่ประสงค์ออกนาม)',
      quantityTaken,
      timestamp: currentTimestamp || new Date().toISOString(),
      proofPhotoUrl,
      note: note.trim() || undefined,
      remainingAfter: newRemainingCount,
    };

    setTimeout(() => {
      onConfirmClaim(post.id, proof, newRemainingCount);
      setIsSubmitting(false);
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl bg-[#111114] border border-red-900/70 rounded-2xl shadow-[0_0_60px_rgba(139,0,0,0.5)] overflow-hidden text-zinc-200 my-8"
        id="claim-modal-container"
      >
        {/* Top glowing edge */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-800 via-red-500 to-red-800" />

        {/* Close Button */}
        <button
          onClick={onClose}
          id="close-claim-modal-btn"
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white rounded-full bg-zinc-900/80 border border-zinc-800 hover:border-red-700 transition-colors z-10"
          aria-label="ปิดหน้าต่าง"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="p-6 pb-4 border-b border-zinc-800/80">
          <div className="flex items-center space-x-2 text-xs font-semibold text-red-400 uppercase tracking-wider mb-1">
            <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
            <span>ยืนยันการหยิบของแก้บน & อัปเดตสถานะศาล</span>
          </div>
          <h2 className="text-xl font-bold font-heading text-red-100 line-clamp-1">
            {post.title}
          </h2>
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 mt-1">
            <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <span className="line-clamp-1">{post.shrineName} • {post.shrineLocationDetail}</span>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Timestamp Indicator */}
          <div className="flex items-center justify-between px-3.5 py-2 bg-red-950/40 border border-red-900/50 rounded-xl text-xs">
            <span className="text-zinc-400">บันทึกเวลาอัตโนมัติ:</span>
            <span className="font-semibold text-red-300 font-mono">
              {formatFullDateTimeThai(currentTimestamp || new Date().toISOString())}
            </span>
          </div>

          {/* Core Feature: Required Live Photo Proof Upload */}
          <div>
            <label className="block text-sm font-semibold text-zinc-200 mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-red-300">
                <Camera className="w-4 h-4 text-red-500" />
                รูปถ่ายหลักฐานการหยิบ (บังคับ)*
              </span>
              <span className="text-xs text-zinc-400 font-normal">
                ถ่ายให้เห็นของที่หยิบหรือสภาพโต๊ะล่าสุด
              </span>
            </label>

            {/* Photo preview or uploader */}
            {!proofPhotoUrl && !isCameraActive && (
              <div 
                className="border-2 border-dashed border-red-900/60 hover:border-red-500 rounded-xl p-5 text-center bg-black/40 hover:bg-red-950/20 transition-all cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
                id="proof-upload-dropzone"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  id="claim-photo-input"
                />
                <div className="w-12 h-12 mx-auto rounded-full bg-red-950/60 border border-red-800/80 flex items-center justify-center text-red-400 group-hover:scale-110 transition-transform mb-3 shadow-[0_0_15px_rgba(220,38,38,0.2)]">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-zinc-300 group-hover:text-white mb-1">
                  คลิกเพื่อถ่ายรูป / เลือกภาพถ่ายหลักฐาน
                </p>
                <p className="text-xs text-zinc-500 mb-3">
                  รองรับไฟล์ JPG, PNG หรือถ่ายสดจากกล้องมือถือ
                </p>

                <div className="flex items-center justify-center gap-2 pt-2 border-t border-zinc-800/80">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      startCamera();
                    }}
                    className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-red-700 text-xs text-zinc-300 hover:text-white rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5 text-red-400" />
                    <span>เปิดกล้องถ่ายสด</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      useSampleProofPhoto();
                    }}
                    className="px-3 py-1.5 bg-red-950/50 hover:bg-red-900/60 border border-red-800/60 text-xs text-red-300 rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>ใช้ภาพจำลอง (ทดสอบ)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Live Camera View */}
            {isCameraActive && (
              <div className="relative rounded-xl overflow-hidden border border-red-700 bg-black aspect-video flex flex-col items-center justify-center">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <div className="absolute bottom-3 left-0 right-0 flex items-center justify-center gap-3 bg-black/60 backdrop-blur-md p-2">
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-[0_0_15px_rgba(220,38,38,0.6)]"
                  >
                    <Camera className="w-4 h-4" />
                    <span>กดชัตเตอร์ถ่ายรูป</span>
                  </button>
                  <button
                    type="button"
                    onClick={cancelCamera}
                    className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs rounded-lg"
                  >
                    ยกเลิก
                  </button>
                </div>
              </div>
            )}

            {/* Uploaded Photo Preview */}
            {proofPhotoUrl && (
              <div className="relative rounded-xl overflow-hidden border border-red-800/80 bg-black group max-h-56">
                <img
                  src={proofPhotoUrl}
                  alt="รูปหลักฐานการหยิบของแก้บน"
                  className="w-full h-48 object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end justify-between p-3">
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-black/70 px-2.5 py-1 rounded-md border border-emerald-900/60">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>มีรูปหลักฐานพร้อมบันทึก</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProofPhotoUrl('');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="p-1.5 bg-red-950/90 hover:bg-red-800 text-red-200 rounded-lg border border-red-700 text-xs flex items-center gap-1 transition-colors"
                    title="ลบรูปและเลือกใหม่"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>เปลี่ยนรูป</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Counts inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-950/60 border border-zinc-800/80 p-4 rounded-xl">
            {/* Quantity Taken */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                จำนวนที่หยิบไป ({post.unit}) :
              </label>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => handleQuantityTakenChange(quantityTaken - 1)}
                  disabled={quantityTaken <= 1}
                  className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 hover:border-red-600 disabled:opacity-30 disabled:hover:border-zinc-700 font-bold text-lg flex items-center justify-center"
                >
                  -
                </button>
                <input
                  type="number"
                  min={1}
                  max={post.remainingCount}
                  value={quantityTaken}
                  onChange={(e) => handleQuantityTakenChange(parseInt(e.target.value) || 1)}
                  className="w-full text-center py-2 bg-black border border-red-900/50 focus:border-red-500 rounded-lg text-red-200 font-bold text-lg focus:outline-none"
                  id="claim-quantity-taken-input"
                />
                <button
                  type="button"
                  onClick={() => handleQuantityTakenChange(quantityTaken + 1)}
                  disabled={quantityTaken >= post.remainingCount}
                  className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 hover:border-red-600 disabled:opacity-30 disabled:hover:border-zinc-700 font-bold text-lg flex items-center justify-center"
                >
                  +
                </button>
              </div>
              <span className="text-[11px] text-zinc-500 block mt-1">
                เดิมคงเหลือ {post.remainingCount} {post.unit}
              </span>
            </div>

            {/* Remaining Count after claim */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center justify-between">
                <span>จำนวนที่เหลืออยู่ที่ศาลจริง :</span>
                {newRemainingCount === 0 && (
                  <span className="text-[10px] text-red-400 font-bold uppercase">หมดแล้ว!</span>
                )}
              </label>
              <input
                type="number"
                min={0}
                max={post.initialCount}
                value={newRemainingCount}
                onChange={(e) => handleManualRemainingChange(parseInt(e.target.value) || 0)}
                className={`w-full py-2 px-3 bg-black border rounded-lg font-bold text-lg focus:outline-none text-center ${
                  newRemainingCount === 0 
                    ? 'border-red-600 text-red-400 bg-red-950/20' 
                    : 'border-zinc-700 text-emerald-400 focus:border-emerald-500'
                }`}
                id="claim-remaining-count-input"
              />
              <span className="text-[11px] text-zinc-500 block mt-1">
                {newRemainingCount === 0 
                  ? 'สถานะจะเปลี่ยนเป็น "หมดแล้ว - เจ้าที่รับคืน"' 
                  : `เหลือให้เพื่อนคนถัดไป ${newRemainingCount} ${post.unit}`}
              </span>
            </div>
          </div>

          {/* User Alias and Note */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                ชื่อเล่น / นามแฝงผู้หยิบ :
              </label>
              <input
                type="text"
                value={pickerName}
                onChange={(e) => setPickerName(e.target.value)}
                placeholder="เช่น เด็กหอ 4 คอแห้ง, เมทห้อง 501 (เว้นว่างได้)"
                className="w-full py-2 px-3 bg-black border border-zinc-800 focus:border-red-600 rounded-lg text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none"
                id="claim-picker-name-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                คำขอบคุณเจ้าของบน / อวยพร / โน้ตสภาพศาล :
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="เช่น ขอบคุณพี่มากครับ ขอให้ได้เกรด A ตามที่บนไว้! สวดเสสังแล้ว 🙏"
                className="w-full py-2 px-3 bg-black border border-zinc-800 focus:border-red-600 rounded-lg text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none"
                id="claim-note-input"
              />
            </div>
          </div>

          {/* Error message */}
          {errorMsg && (
            <div className="p-3 bg-red-950/80 border border-red-700 rounded-xl text-red-200 text-xs flex items-center gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Bottom Actions */}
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
              disabled={isSubmitting}
              id="confirm-claim-submit-btn"
              className="flex-1 py-2.5 px-4 bg-gradient-to-r from-red-800 via-red-600 to-red-800 hover:from-red-700 hover:to-red-500 text-white font-bold text-sm rounded-xl border border-red-500/60 shadow-[0_0_25px_rgba(220,38,38,0.5)] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isSubmitting ? 'กำลังบันทึกหลักฐาน...' : 'ยืนยันการหยิบ & อัปเดตสถานะ'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
