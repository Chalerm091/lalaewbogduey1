import React, { useState, useEffect, useMemo } from 'react';
import { Shrine } from '../types';
import { shrineApi } from '../services/shrineApi';
import { soundManager } from '../utils/audio';
import { formatDate } from '../utils/date';
import { getShrineCoordinates, DEFAULT_CAMPUS_CENTER } from '../utils/shrineLocations';
import { DraggableShrineMap } from './DraggableShrineMap';
import { 
  X, Plus, Edit2, Trash2, Search, CheckCircle2, 
  AlertCircle, ShieldCheck, RefreshCw, MapPin, Eye, EyeOff,
  Flame, Sparkles, Filter, Info, Save, Power, Compass, Navigation
} from 'lucide-react';

interface AdminShrineManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShrinesUpdated?: () => void;
  onShrinesChanged?: () => void;
}

export const AdminShrineManagerModal: React.FC<AdminShrineManagerModalProps> = ({
  isOpen,
  onClose,
  onShrinesUpdated,
  onShrinesChanged,
}) => {
  const triggerShrinesUpdated = () => {
    onShrinesUpdated?.();
    onShrinesChanged?.();
  };
  const [shrines, setShrines] = useState<Shrine[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Form / Sub-modal state for Add / Edit
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingShrine, setEditingShrine] = useState<Shrine | null>(null);
  
  // Form fields
  const [formName, setFormName] = useState('');
  const [formLocationDetail, setFormLocationDetail] = useState('');
  const [formZone, setFormZone] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPopularOfferings, setFormPopularOfferings] = useState('');
  const [formIsActive, setFormIsActive] = useState(true);
  const [formHotspotLevel, setFormHotspotLevel] = useState<'high' | 'medium' | 'sacred'>('high');
  const [formLat, setFormLat] = useState<number>(DEFAULT_CAMPUS_CENTER.lat);
  const [formLng, setFormLng] = useState<number>(DEFAULT_CAMPUS_CENTER.lng);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation
  const [deletingShrine, setDeletingShrine] = useState<Shrine | null>(null);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Load all shrines from backend
  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await shrineApi.getAllShrines();
      setShrines(data);
    } catch (err) {
      console.error('Failed to load shrines', err);
      showToast('ไม่สามารถโหลดข้อมูลศาลได้', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  // Open create form
  const handleOpenCreate = () => {
    soundManager.playGongSound();
    setEditingShrine(null);
    setFormName('');
    setFormLocationDetail('');
    setFormZone('');
    setFormDescription('');
    setFormPopularOfferings('น้ำแดงแฟนต้า, พวงมาลัยดอกดาวเรือง, กล้วยน้ำว้า');
    setFormIsActive(true);
    setFormHotspotLevel('high');
    setFormLat(DEFAULT_CAMPUS_CENTER.lat);
    setFormLng(DEFAULT_CAMPUS_CENTER.lng);
    setFormError('');
    setIsFormOpen(true);
  };

  // Open edit form
  const handleOpenEdit = (shrine: Shrine) => {
    soundManager.playSacredChime();
    setEditingShrine(shrine);
    setFormName(shrine.name);
    setFormLocationDetail(shrine.location_detail || '');
    setFormZone(shrine.zone || shrine.location_detail || '');
    setFormDescription(shrine.description || '');
    setFormPopularOfferings(shrine.popularOfferings ? shrine.popularOfferings.join(', ') : '');
    setFormIsActive(shrine.is_active);
    setFormHotspotLevel(shrine.votiveHotspotLevel || 'high');
    const coords = getShrineCoordinates(shrine.name, shrine.lat, shrine.lng);
    setFormLat(coords.lat);
    setFormLng(coords.lng);
    setFormError('');
    setIsFormOpen(true);
  };

  // Submit create / edit
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFormError('กรุณาระบุชื่อศาล');
      return;
    }
    if (!formLocationDetail.trim()) {
      setFormError('กรุณาระบุจุดสังเกต/ตำแหน่งที่ตั้งของศาล');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    const offeringsArray = formPopularOfferings
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const validLat = typeof formLat === 'number' && !isNaN(formLat) ? formLat : undefined;
    const validLng = typeof formLng === 'number' && !isNaN(formLng) ? formLng : undefined;

    try {
      if (editingShrine) {
        // Update
        const updated = await shrineApi.updateShrine(editingShrine.id, {
          name: formName.trim(),
          location_detail: formLocationDetail.trim(),
          zone: (formZone || formLocationDetail).trim(),
          description: formDescription.trim(),
          popularOfferings: offeringsArray.length > 0 ? offeringsArray : ['น้ำแดง', 'พวงมาลัย'],
          is_active: formIsActive,
          votiveHotspotLevel: formHotspotLevel,
          lat: validLat,
          lng: validLng,
        });

        setShrines((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        showToast(`แก้ไขข้อมูล "${updated.name}" เรียบร้อยแล้ว`);
      } else {
        // Create
        const created = await shrineApi.createShrine({
          name: formName.trim(),
          location_detail: formLocationDetail.trim(),
          zone: (formZone || formLocationDetail).trim(),
          description: formDescription.trim(),
          popularOfferings: offeringsArray.length > 0 ? offeringsArray : ['น้ำแดงแฟนต้า', 'พวงมาลัย'],
          is_active: formIsActive,
          votiveHotspotLevel: formHotspotLevel,
          lat: validLat,
          lng: validLng,
        });

        setShrines((prev) => [created, ...prev]);
        showToast(`เพิ่มข้อมูลศาล "${created.name}" เข้าสู่ระบบเรียบร้อยแล้ว`);
      }

      soundManager.playSacredChime();
      setIsFormOpen(false);
      triggerShrinesUpdated();
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle quick active status (Soft delete / Activate)
  const handleToggleStatus = async (shrine: Shrine) => {
    try {
      const nextStatus = !shrine.is_active;
      const updated = await shrineApi.updateShrine(shrine.id, { is_active: nextStatus });
      setShrines((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      soundManager.playSacredChime();
      showToast(
        nextStatus 
          ? `เปิดใช้งานการแสดงผล "${shrine.name}" แล้ว` 
          : `ปิดการแสดงผล "${shrine.name}" (Soft Delete) แล้ว`,
        'info'
      );
      triggerShrinesUpdated();
    } catch (err) {
      showToast('ไม่สามารถเปลี่ยนสถานะได้', 'error');
    }
  };

  // Confirm delete (soft or permanent)
  const handleExecuteDelete = async (permanent: boolean) => {
    if (!deletingShrine) return;
    try {
      await shrineApi.deleteShrine(deletingShrine.id, permanent);
      if (permanent) {
        setShrines((prev) => prev.filter((s) => s.id !== deletingShrine.id));
        showToast(`ลบข้อมูลศาล "${deletingShrine.name}" ถาวรสำเร็จ`, 'info');
      } else {
        setShrines((prev) =>
          prev.map((s) => (s.id === deletingShrine.id ? { ...s, is_active: false } : s))
        );
        showToast(`เปลี่ยนสถานะศาล "${deletingShrine.name}" เป็นปิดใช้งาน (Soft Delete)`, 'info');
      }
      soundManager.playGongSound();
      setDeletingShrine(null);
      triggerShrinesUpdated();
    } catch (err) {
      showToast('เกิดข้อผิดพลาดในการลบศาล', 'error');
    }
  };

  // Filter logic
  const filteredShrines = useMemo(() => {
    return shrines.filter((s) => {
      if (statusFilter === 'active' && !s.is_active) return false;
      if (statusFilter === 'inactive' && s.is_active) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = s.name.toLowerCase().includes(q);
        const matchLoc = (s.location_detail || '').toLowerCase().includes(q);
        const matchZone = (s.zone || '').toLowerCase().includes(q);
        const matchDesc = (s.description || '').toLowerCase().includes(q);
        return matchName || matchLoc || matchZone || matchDesc;
      }
      return true;
    });
  }, [shrines, statusFilter, searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-5xl bg-[#111114] border border-red-900/80 rounded-2xl shadow-[0_0_60px_rgba(220,38,38,0.4)] overflow-hidden text-zinc-200 my-6 flex flex-col max-h-[92vh]"
        id="admin-shrine-manager-modal"
      >
        {/* Top Crimson Banner */}
        <div className="h-1.5 w-full bg-gradient-to-r from-red-950 via-red-600 to-red-950 shadow-[0_0_15px_rgba(220,38,38,0.8)] shrink-0" />

        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0 bg-zinc-950/60">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4 text-red-500" />
              <span>Admin Backend Control</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black font-heading text-red-100 flex items-center gap-2">
              <span>⛩️ ระบบจัดการข้อมูลศาล (Shrine Management System)</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              จัดการรายการศาลจริงในมหาวิทยาลัยแบบไดนามิก (เพิ่ม, แก้ไข, ลบ Soft Delete, เปิด/ปิดการแสดงผล)
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleOpenCreate}
              id="admin-add-shrine-btn"
              className="py-2 px-4 bg-gradient-to-r from-red-900 via-red-600 to-red-900 hover:from-red-800 hover:to-red-500 text-white text-xs sm:text-sm font-bold rounded-xl border border-red-500/80 shadow-[0_0_15px_rgba(220,38,38,0.5)] transition-all flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่มศาลใหม่</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-white rounded-full bg-zinc-900 border border-zinc-800 hover:border-red-700 transition-colors shrink-0"
              aria-label="ปิด"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast alert banner */}
        {toastMsg && (
          <div className={`px-4 py-2 text-xs font-semibold flex items-center justify-between transition-all ${
            toastMsg.type === 'error' 
              ? 'bg-red-950 border-b border-red-700 text-red-200' 
              : 'bg-emerald-950/90 border-b border-emerald-700 text-emerald-200'
          }`}>
            <span className="flex items-center gap-2">
              {toastMsg.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              {toastMsg.text}
            </span>
            <button onClick={() => setToastMsg(null)} className="text-xs opacity-75 hover:opacity-100">✕</button>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="p-4 bg-black/50 border-b border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {/* Search box */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อศาล, จุดสังเกต, โซนที่ตั้ง..."
              className="w-full pl-10 pr-4 py-2 bg-zinc-950 border border-zinc-800 focus:border-red-600 rounded-xl text-xs sm:text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none"
              id="admin-shrine-search-input"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-zinc-300"
              >
                ล้าง
              </button>
            )}
          </div>

          {/* Status Tabs */}
          <div className="flex items-center bg-zinc-950 border border-zinc-800 p-1 rounded-xl text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                statusFilter === 'all'
                  ? 'bg-zinc-800 text-white shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              ทั้งหมด ({shrines.length})
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                statusFilter === 'active'
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800 shadow'
                  : 'text-zinc-400 hover:text-emerald-400'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>เปิดใช้งาน ({shrines.filter((s) => s.is_active).length})</span>
            </button>
            <button
              onClick={() => setStatusFilter('inactive')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                statusFilter === 'inactive'
                  ? 'bg-zinc-800 text-amber-300 shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              ปิดใช้งาน/Soft Delete ({shrines.filter((s) => !s.is_active).length})
            </button>
          </div>

          <button
            onClick={loadData}
            title="รีเฟรชข้อมูล"
            className="p-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-200 rounded-xl transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Shrines Table Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {isLoading && shrines.length === 0 ? (
            <div className="py-16 text-center text-zinc-500">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-3 text-red-500" />
              <p className="text-sm">กำลังโหลดข้อมูลศาลจากระบบ API...</p>
            </div>
          ) : filteredShrines.length === 0 ? (
            <div className="py-16 text-center text-zinc-500 bg-zinc-950/40 rounded-2xl border border-dashed border-zinc-800">
              <MapPin className="w-10 h-10 mx-auto mb-3 text-zinc-600" />
              <p className="text-sm font-medium text-zinc-400">ไม่พบข้อมูลศาลที่ตรงกับเงื่อนไข</p>
              <p className="text-xs text-zinc-600 mt-1">ลองเปลี่ยนคำค้นหา หรือกดปุ่ม "เพิ่มศาลใหม่" ด้านบน</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-zinc-800/80 bg-black/40">
              <table className="w-full text-left text-xs sm:text-sm border-collapse" id="admin-shrines-table">
                <thead>
                  <tr className="bg-zinc-950/90 border-b border-zinc-800 text-zinc-400 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">ชื่อศาล (Name)</th>
                    <th className="py-3 px-4">จุดสังเกต / ตำแหน่งที่ตั้ง (Location Detail)</th>
                    <th className="py-3 px-4 text-center">สถานะ (Status)</th>
                    <th className="py-3 px-4 hidden md:table-cell">วันที่อัปเดต</th>
                    <th className="py-3 px-4 text-right">การจัดการ (Actions)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {filteredShrines.map((shrine) => (
                    <tr 
                      key={shrine.id}
                      className={`hover:bg-red-950/15 transition-colors ${
                        !shrine.is_active ? 'opacity-60 bg-zinc-950/30' : ''
                      }`}
                    >
                      {/* Name & ID */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-start gap-2.5">
                          <Flame className={`w-4 h-4 mt-0.5 shrink-0 ${shrine.is_active ? 'text-red-500' : 'text-zinc-600'}`} />
                          <div>
                            <div className="font-bold text-zinc-100 flex items-center gap-2">
                              <span>{shrine.name}</span>
                              {shrine.votiveHotspotLevel === 'sacred' && (
                                <span className="text-[10px] bg-red-950 border border-red-800 text-red-300 px-1.5 py-0.2 rounded">
                                  ศักดิ์สิทธิ์มาก
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-zinc-500 font-mono mt-0.5">
                              ID: {shrine.id}
                            </div>
                            {shrine.zone && shrine.zone !== shrine.location_detail && (
                              <div className="text-[11px] text-red-400/80 mt-0.5">
                                โซน: {shrine.zone}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Location Detail */}
                      <td className="py-3.5 px-4 text-zinc-300">
                        <div className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-medium">{shrine.location_detail || 'ไม่ได้ระบุ'}</span>
                            {/* Coordinates Badge */}
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700/70 text-[10px] text-zinc-300 font-mono">
                                📍 {shrine.lat ? shrine.lat.toFixed(5) : '15.11950'}, {shrine.lng ? shrine.lng.toFixed(5) : '104.90450'}
                              </span>
                            </div>
                            {shrine.description && (
                              <p className="text-[11px] text-zinc-500 mt-1 line-clamp-1">
                                {shrine.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Status & Quick Toggle */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(shrine)}
                          title="คลิกเพื่อสลับสถานะ เปิด/ปิด (Soft Delete)"
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all border ${
                            shrine.is_active
                              ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300 hover:bg-emerald-900'
                              : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:bg-zinc-800'
                          }`}
                        >
                          <Power className="w-3 h-3" />
                          <span>{shrine.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน (Soft)'}</span>
                        </button>
                      </td>

                      {/* Updated At */}
                      <td className="py-3.5 px-4 text-zinc-400 text-xs hidden md:table-cell font-mono">
                        {formatDate(shrine.updated_at || shrine.created_at)}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(shrine)}
                            className="p-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg border border-zinc-700 hover:border-zinc-600 transition-colors"
                            title="แก้ไขข้อมูลศาล"
                          >
                            <Edit2 className="w-4 h-4 text-amber-400" />
                          </button>
                          <button
                            onClick={() => setDeletingShrine(shrine)}
                            className="p-1.5 bg-red-950/50 hover:bg-red-900 text-red-400 hover:text-red-200 rounded-lg border border-red-900 hover:border-red-700 transition-colors"
                            title="ลบศาล (Soft / Hard Delete)"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-zinc-950 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400 shrink-0">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              ศาลที่สถานะ "เปิดใช้งาน" (is_active = true) จะปรากฏใน Dropdown ให้ผู้ใช้ทั่วไปเลือกทันที
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 rounded-xl border border-zinc-800 transition-colors"
          >
            ปิดหน้าต่าง
          </button>
        </div>

        {/* ========================================================================= */}
        {/* SUB-MODAL: Add / Edit Shrine Form */}
        {/* ========================================================================= */}
        {isFormOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-150">
            <div 
              className="relative w-full max-w-lg bg-[#141418] border border-red-800/90 rounded-2xl shadow-[0_0_50px_rgba(220,38,38,0.5)] overflow-hidden text-zinc-200"
              id="shrine-form-modal"
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-red-950 via-red-600 to-red-950" />

              <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
                <h3 className="text-lg font-bold font-heading text-red-100 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-red-500" />
                  <span>{editingShrine ? 'แก้ไขข้อมูลศาล' : 'เพิ่มข้อมูลศาลใหม่'}</span>
                </h3>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="p-1.5 text-zinc-400 hover:text-white rounded-full bg-zinc-900 border border-zinc-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    ชื่อศาล (Shrine Name) <span className="text-red-500">*</span> :
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="เช่น ศาลเจ้าพ่อขุนแผน, ศาลท้าวมหาพรหมตึก 5..."
                    className="w-full px-3.5 py-2.5 bg-black border border-zinc-800 focus:border-red-600 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none"
                    id="form-shrine-name-input"
                  />
                </div>

                {/* Location Detail */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    จุดสังเกต / ตำแหน่งที่ตั้ง (Location Detail) <span className="text-red-500">*</span> :
                  </label>
                  <input
                    type="text"
                    required
                    value={formLocationDetail}
                    onChange={(e) => setFormLocationDetail(e.target.value)}
                    placeholder="เช่น หน้าตึกวิศวกรรมศาสตร์ ใต้ร่มต้นไทรใหญ่..."
                    className="w-full px-3.5 py-2.5 bg-black border border-zinc-800 focus:border-red-600 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none"
                    id="form-shrine-location-input"
                  />
                </div>

                {/* Zone */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    โซน / คณะ (Zone / Faculty) :
                  </label>
                  <input
                    type="text"
                    value={formZone}
                    onChange={(e) => setFormZone(e.target.value)}
                    placeholder="เช่น ลานกิจกรรมหน้าหอใน, โซนคณะวิทยาศาสตร์..."
                    className="w-full px-3.5 py-2.5 bg-black border border-zinc-800 focus:border-red-600 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    รายละเอียด / ประวัติความเป็นมา :
                  </label>
                  <textarea
                    rows={2}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="เช่น นิยมบนเรื่องเกรด A, เรื่องความรัก, สอบใบประกอบวิชาชีพ..."
                    className="w-full px-3.5 py-2.5 bg-black border border-zinc-800 focus:border-red-600 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none resize-none"
                  />
                </div>

                {/* ========================================================================= */}
                {/* DRAGGABLE MAP & COORDINATES SECTION (Two-way Binding) */}
                {/* ========================================================================= */}
                <div className="p-3.5 bg-zinc-950/90 rounded-2xl border border-red-900/60 space-y-3">
                  <DraggableShrineMap
                    lat={formLat}
                    lng={formLng}
                    shrineName={formName}
                    onLocationChange={(newLat, newLng) => {
                      setFormLat(newLat);
                      setFormLng(newLng);
                    }}
                    height="230px"
                  />

                  {/* Two-Way Binding Inputs: Latitude & Longitude */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1 flex items-center justify-between">
                        <span>Latitude (ละติจูด) <span className="text-red-500">*</span></span>
                        <span className="text-[10px] text-zinc-500 font-mono">N</span>
                      </label>
                      <input
                        type="number"
                        step="any"
                        required
                        value={isNaN(formLat) ? '' : formLat}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          setFormLat(isNaN(val) ? 0 : val);
                        }}
                        placeholder="15.1195"
                        className="w-full px-3 py-2 bg-black border border-zinc-800 focus:border-red-600 rounded-xl text-xs font-mono text-zinc-100 placeholder-zinc-700 focus:outline-none"
                        id="form-shrine-lat-input"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1 flex items-center justify-between">
                        <span>Longitude (ลองจิจูด) <span className="text-red-500">*</span></span>
                        <span className="text-[10px] text-zinc-500 font-mono">E</span>
                      </label>
                      <input
                        type="number"
                        step="any"
                        required
                        value={isNaN(formLng) ? '' : formLng}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          setFormLng(isNaN(val) ? 0 : val);
                        }}
                        placeholder="104.9045"
                        className="w-full px-3 py-2 bg-black border border-zinc-800 focus:border-red-600 rounded-xl text-xs font-mono text-zinc-100 placeholder-zinc-700 focus:outline-none"
                        id="form-shrine-lng-input"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-0.5 border-t border-zinc-900">
                    <span className="flex items-center gap-1 text-zinc-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                      <span>ลากหมุดบนแผนที่ หรือพิมพ์แก้ตัวเลข หมุดจะซิงก์ตรงกันอัตโนมัติ</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playSacredChime();
                        setFormLat(DEFAULT_CAMPUS_CENTER.lat);
                        setFormLng(DEFAULT_CAMPUS_CENTER.lng);
                      }}
                      className="text-red-400 hover:text-red-300 transition-colors underline cursor-pointer"
                    >
                      รีเซ็ตพิกัดกลาง
                    </button>
                  </div>
                </div>

                {/* Popular Offerings */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    ของแก้บนยอดฮิต (คั่นด้วยเครื่องหมายจุลภาค , ) :
                  </label>
                  <input
                    type="text"
                    value={formPopularOfferings}
                    onChange={(e) => setFormPopularOfferings(e.target.value)}
                    placeholder="เช่น น้ำแดง, ไข่ต้ม 99 ฟอง, พวงมาลัย"
                    className="w-full px-3.5 py-2.5 bg-black border border-zinc-800 focus:border-red-600 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none"
                  />
                </div>

                {/* Hotspot Sacred Level */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    ระดับความศักดิ์สิทธิ์ / ยอดนิยม :
                  </label>
                  <select
                    value={formHotspotLevel}
                    onChange={(e) => setFormHotspotLevel(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-black border border-zinc-800 focus:border-red-600 rounded-xl text-sm text-zinc-200 focus:outline-none"
                  >
                    <option value="sacred">✨ ศักดิ์สิทธิ์มาก / ยอดนิยมอันดับ 1</option>
                    <option value="high">🔥 ชุมทางแก้บนยอดฮิต</option>
                    <option value="medium">📍 ศาลประจำจุด / หอพัก</option>
                  </select>
                </div>

                {/* Active Switch */}
                <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-zinc-200 block">สถานะการแสดงผล (is_active)</span>
                    <span className="text-[11px] text-zinc-500">หากปิดไว้ จะไม่แสดงใน Dropdown ของผู้ใช้</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formIsActive}
                      onChange={(e) => setFormIsActive(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                  </label>
                </div>

                {formError && (
                  <div className="p-3 bg-red-950/90 border border-red-700 rounded-xl text-red-200 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Buttons */}
                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="w-1/3 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-xs font-medium text-zinc-400"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    id="save-shrine-form-btn"
                    className="flex-1 py-2.5 px-4 bg-gradient-to-r from-red-900 via-red-600 to-red-900 hover:from-red-800 hover:to-red-500 text-white font-bold text-sm rounded-xl border border-red-500/80 shadow-[0_0_20px_rgba(220,38,38,0.5)] transition-all flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingShrine ? 'บันทึกการแก้ไข' : 'ยืนยันเพิ่มศาล'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SUB-MODAL: Delete Confirmation */}
        {/* ========================================================================= */}
        {deletingShrine && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-150">
            <div className="relative w-full max-w-md bg-[#141418] border border-red-800 rounded-2xl shadow-[0_0_50px_rgba(220,38,38,0.6)] overflow-hidden text-zinc-200 p-6">
              <div className="w-12 h-12 rounded-2xl bg-red-950 border border-red-700 flex items-center justify-center text-red-400 mb-4 mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-center text-zinc-100">
                ต้องการลบข้อมูลศาลนี้ใช่หรือไม่?
              </h3>
              <p className="text-xs text-center text-zinc-400 mt-1 mb-5">
                ศาล: <strong className="text-red-300">{deletingShrine.name}</strong> ({deletingShrine.location_detail})
              </p>

              <div className="space-y-2.5">
                {/* Soft Delete Option */}
                <button
                  onClick={() => handleExecuteDelete(false)}
                  className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-amber-300 font-semibold text-xs rounded-xl border border-amber-900/60 flex items-center justify-center gap-2"
                >
                  <EyeOff className="w-4 h-4" />
                  <span>ปิดการใช้งานชั่วคราว (Soft Delete - แนะนำ)</span>
                </button>

                {/* Permanent Delete Option */}
                <button
                  onClick={() => handleExecuteDelete(true)}
                  className="w-full py-2.5 px-4 bg-red-950 hover:bg-red-900 text-red-200 font-semibold text-xs rounded-xl border border-red-700 flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>ลบออกจากฐานข้อมูลถาวร (Permanent Delete)</span>
                </button>

                <button
                  onClick={() => setDeletingShrine(null)}
                  className="w-full py-2 text-xs text-zinc-500 hover:text-zinc-300"
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
