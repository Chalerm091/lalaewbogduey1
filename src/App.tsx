import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { OfferingPost, ClaimProof, OfferingCategory, Shrine, AudioSettings } from './types';
import { INITIAL_OFFERING_POSTS, CAMPUS_SHRINES } from './data/seedOfferings';
import { shrineApi } from './services/shrineApi';
import { audioSettingsApi, DEFAULT_AUDIO_SETTINGS } from './services/audioSettingsApi';
import { SpookyBackground } from './components/SpookyBackground';
import { Header } from './components/Header';
import { OfferingCard } from './components/OfferingCard';
import { OfferingFilters } from './components/OfferingFilters';
import { CreateOfferingModal } from './components/CreateOfferingModal';
import { EditOfferingModal } from './components/EditOfferingModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminShrineManagerModal } from './components/AdminShrineManagerModal';
import { AdminAudioSettingsModal } from './components/AdminAudioSettingsModal';
import { ClaimModal } from './components/ClaimModal';
import { ChantModal } from './components/ChantModal';
import { CampusShrineGuide } from './components/CampusShrineGuide';
import { ImageViewerModal } from './components/ImageViewerModal';
import { WelcomeScreen } from './components/WelcomeScreen';
import { BackgroundAudioControl } from './components/BackgroundAudioControl';
import { soundManager } from './utils/audio';
import { 
  Flame, Sparkles, Ghost, ShieldCheck, RefreshCw, 
  HelpCircle, PlusCircle, CheckCircle2, AlertCircle, Crown, MapPin
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'lalaew_bokduay_posts_v1';
const ADMIN_STORAGE_KEY = 'lalaew_bokduay_admin_active';
const USER_NAME_STORAGE_KEY = 'lalaew_bokduay_user_name';

export default function App() {
  // Load posts from localStorage or initialize with seed data
  const [posts, setPosts] = useState<OfferingPost[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return INITIAL_OFFERING_POSTS;
  });

  // User Name State (Persisted in localStorage)
  const [currentUserName, setCurrentUserName] = useState<string>(() => {
    try {
      return localStorage.getItem(USER_NAME_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  // Dynamic Shrines State
  const [shrines, setShrines] = useState<Shrine[]>(CAMPUS_SHRINES);
  const [isLoadingShrines, setIsLoadingShrines] = useState(false);

  // Dynamic Audio Settings State
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(DEFAULT_AUDIO_SETTINGS);

  // Admin Mode State (Persisted in localStorage)
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ADMIN_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Load Shrines from API with fallback
  const loadShrines = useCallback(async () => {
    setIsLoadingShrines(true);
    try {
      const data = await shrineApi.getActiveShrines();
      if (data && data.length > 0) {
        setShrines(data);
      }
    } catch (err) {
      console.warn('Failed to load shrines from server, using local data', err);
    } finally {
      setIsLoadingShrines(false);
    }
  }, []);

  // Load Audio Settings from API with fallback
  const loadAudioSettings = useCallback(async () => {
    try {
      const settings = await audioSettingsApi.getSettings();
      if (settings) {
        setAudioSettings(settings);
      }
    } catch (err) {
      console.warn('Failed to load audio settings, using default/cached:', err);
    }
  }, []);

  useEffect(() => {
    loadShrines();
    loadAudioSettings();

    // Listen to real-time custom event for immediate cache invalidation and UI re-render
    const handleShrineDataUpdated = () => {
      loadShrines();
    };

    window.addEventListener('shrine-data-updated', handleShrineDataUpdated);
    return () => {
      window.removeEventListener('shrine-data-updated', handleShrineDataUpdated);
    };
  }, [loadShrines, loadAudioSettings]);

  // Save posts to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(posts));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [posts]);

  // Save admin state
  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, isAdmin ? 'true' : 'false');
    } catch (e) {
      console.error('Failed to save admin state', e);
    }
  }, [isAdmin]);

  // Save user name state
  useEffect(() => {
    try {
      if (currentUserName) {
        localStorage.setItem(USER_NAME_STORAGE_KEY, currentUserName);
      }
    } catch (e) {
      console.error('Failed to save user name', e);
    }
  }, [currentUserName]);

  // Welcome Screen & Background Audio State
  const [hasEntered, setHasEntered] = useState<boolean>(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);

  // Modal States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isShrineManagerOpen, setIsShrineManagerOpen] = useState(false);
  const [isAudioSettingsModalOpen, setIsAudioSettingsModalOpen] = useState(false);
  const [isChantModalOpen, setIsChantModalOpen] = useState(false);
  const [isShrineGuideOpen, setIsShrineGuideOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<OfferingPost | null>(null);
  const [activeClaimPost, setActiveClaimPost] = useState<OfferingPost | null>(null);
  
  // Image Viewer Modal
  const [viewImageData, setViewImageData] = useState<{ url: string; title: string } | null>(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShrine, setSelectedShrine] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'depleted'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'remaining' | 'urgent'>('newest');

  // Feedback Notification banner
  const [notification, setNotification] = useState<{ msg: string; type: 'success' | 'info' | 'admin' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'info' | 'admin' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Handle Enter from Welcome Screen with user name
  const handleEnterShrine = (userNameEntered: string) => {
    const validName = userNameEntered.trim() || 'ผู้มีจิตศรัทธา';
    setCurrentUserName(validName);
    try {
      localStorage.setItem(USER_NAME_STORAGE_KEY, validName);
    } catch {}
    setHasEntered(true);
    setIsAudioPlaying(true);
    showToast(`ยินดีต้อนรับคุณ "${validName}" เข้าสู่ศาลจำลอง ขอให้สมหวังดั่งใจปรารถนา สาธุ 🙏`, 'success');
  };

  // Handle Go Home / Reset to Main Page Feed
  const handleGoHome = () => {
    // Reset filters & search
    setSearchQuery('');
    setSelectedShrine('all');
    setSelectedCategory('all');
    setStatusFilter('all');
    setSortBy('newest');

    // Close any open modals
    setIsCreateModalOpen(false);
    setIsEditModalOpen(false);
    setIsAdminModalOpen(false);
    setIsShrineManagerOpen(false);
    setIsAudioSettingsModalOpen(false);
    setIsChantModalOpen(false);
    setIsShrineGuideOpen(false);
    setActiveClaimPost(null);
    setViewImageData(null);

    // Scroll window smoothly to the top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Sync URL path if changed
    if (window.location.pathname !== '/' || window.location.search || window.location.hash) {
      try {
        window.history.pushState(null, '', '/');
      } catch {}
    }

    showToast('กลับสู่หน้าหลักเรียบร้อยแล้ว', 'info');
  };

  // Handle Back to Welcome Screen & Audio Reset
  const handleNavigateBack = () => {
    // 1. Close any open modals
    setIsCreateModalOpen(false);
    setIsEditModalOpen(false);
    setIsAdminModalOpen(false);
    setIsShrineManagerOpen(false);
    setIsChantModalOpen(false);
    setIsShrineGuideOpen(false);
    setActiveClaimPost(null);
    setViewImageData(null);

    // 2. Stop & Reset background audio
    setIsAudioPlaying(false);

    // 3. Return to Welcome Screen (Pure client-side state transition)
    setHasEntered(false);

    // 4. Reset filters & scroll to top
    setSearchQuery('');
    setSelectedShrine('all');
    setSelectedCategory('all');
    setStatusFilter('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    showToast('กลับสู่หน้าต้อนรับ (Welcome Screen)', 'info');
  };

  // Reset to default sample campus data
  const handleResetData = () => {
    if (window.confirm('ต้องการรีเซ็ตข้อมูลเป็นรายการตัวอย่างของมหาลัยใช่หรือไม่?')) {
      setPosts(INITIAL_OFFERING_POSTS);
      showToast('รีเซ็ตรายการของแก้บนเรียบร้อยแล้ว', 'info');
      soundManager.playSacredChime();
    }
  };

  // Handle New Post Creation
  const handleCreatePost = (newPost: OfferingPost) => {
    setPosts((prev) => [newPost, ...prev]);
    showToast(`ลงประกาศของแก้บน "${newPost.title}" เรียบร้อยแล้ว! สาธุ 🙏`);
  };

  // Handle Edit Post
  const handleOpenEditModal = (post: OfferingPost) => {
    setEditingPost(post);
    setIsEditModalOpen(true);
  };

  const handleUpdatePost = (updatedPost: OfferingPost) => {
    setPosts((prev) => prev.map((p) => (p.id === updatedPost.id ? updatedPost : p)));
    showToast(`บันทึกการแก้ไข "${updatedPost.title}" เรียบร้อยแล้ว!`);
  };

  // Handle Delete Post
  const handleDeletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    showToast('ลบโพสต์ของแก้บนออกจากระบบเรียบร้อยแล้ว');
  };

  // Handle Delete Claim Proof (Admin or Management)
  const handleDeleteClaimProof = (postId: string, proofId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const removedProof = p.claimHistory.find((c) => c.id === proofId);
          const newHistory = p.claimHistory.filter((c) => c.id !== proofId);
          // Optionally recover remaining count if appropriate
          const recoveredCount = removedProof ? Math.min(p.initialCount, p.remainingCount + removedProof.quantityTaken) : p.remainingCount;
          return {
            ...p,
            remainingCount: recoveredCount,
            claimHistory: newHistory,
          };
        }
        return p;
      })
    );
    showToast('ลบประวัติการหยิบเรียบร้อยแล้ว และคืนยอดคงเหลือให้ศาล');
  };

  // Handle Admin Mode
  const handleAdminLoginSuccess = () => {
    setIsAdmin(true);
    showToast('👑 เข้าสู่โหมดแอดมิน (Admin Mode) สำเร็จ! มีสิทธิ์แก้ไข/ลบข้อมูลทั้งหมด 100%', 'admin');
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    showToast('ออกจากโหมดแอดมินเรียบร้อยแล้ว', 'info');
  };

  // Handle Claim & Status Update
  const handleConfirmClaim = (postId: string, proof: ClaimProof, newRemainingCount: number) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const updatedHistory = [proof, ...p.claimHistory];
          return {
            ...p,
            remainingCount: newRemainingCount,
            claimHistory: updatedHistory,
          };
        }
        return p;
      })
    );
    showToast(`บันทึกการหยิบและอัปเดตสถานะสำเร็จ (เหลือ ${newRemainingCount} ชิ้น)`);
  };

  // Filter & Sort Logic
  const filteredPosts = useMemo(() => {
    return posts
      .filter((post) => {
        // Search Query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = post.title.toLowerCase().includes(q);
          const matchShrine = post.shrineName.toLowerCase().includes(q);
          const matchDetail = post.shrineLocationDetail.toLowerCase().includes(q);
          const matchReason = post.vowReason.toLowerCase().includes(q);
          const matchPoster = post.posterName.toLowerCase().includes(q);
          if (!matchTitle && !matchShrine && !matchDetail && !matchReason && !matchPoster) {
            return false;
          }
        }

        // Shrine Filter
        if (selectedShrine !== 'all' && post.shrineName !== selectedShrine) {
          return false;
        }

        // Category Filter
        if (selectedCategory !== 'all' && post.category !== selectedCategory) {
          return false;
        }

        // Status Filter
        if (statusFilter === 'available' && post.remainingCount <= 0) {
          return false;
        }
        if (statusFilter === 'depleted' && post.remainingCount > 0) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === 'remaining') {
          return b.remainingCount - a.remainingCount;
        }
        if (sortBy === 'urgent') {
          if (a.isUrgent && !b.isUrgent) return -1;
          if (!a.isUrgent && b.isUrgent) return 1;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return 0;
      });
  }, [posts, searchQuery, selectedShrine, selectedCategory, statusFilter, sortBy]);

  const availableCount = posts.filter((p) => p.remainingCount > 0).length;
  const totalClaimsCount = posts.reduce((sum, p) => sum + p.claimHistory.length, 0);

  return (
    <div className="relative min-h-screen bg-[#0a0a0a] text-zinc-100 selection:bg-red-900 selection:text-white flex flex-col justify-between">
      {/* Subtle Eerie Canvas Atmosphere */}
      <SpookyBackground />

      {/* 1. Hidden Secret Admin Trigger Button (Fixed Top-Right) */}
      <button
        onClick={() => {
          soundManager.playGongSound();
          setIsAdminModalOpen(true);
        }}
        id="hidden-admin-dots-btn"
        title=".."
        aria-label="Secret Admin Access"
        className="fixed top-3 right-4 z-[9999] text-[#333333] hover:text-zinc-400 opacity-40 hover:opacity-100 cursor-pointer font-black text-xs tracking-widest px-2 py-1 select-none transition-opacity focus:outline-none"
        style={{
          position: 'fixed',
          top: '12px',
          right: '16px',
          zIndex: 9999,
          color: '#333333',
        }}
      >
        ..
      </button>

      {/* Floating Toast Notification */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className={`flex items-center gap-2.5 px-4 py-3 border rounded-xl text-white text-xs font-semibold shadow-[0_0_30px_rgba(220,38,38,0.7)] backdrop-blur-md ${
            notification.type === 'admin' 
              ? 'bg-amber-950/95 border-amber-500 text-amber-200 shadow-[0_0_30px_rgba(217,119,6,0.6)]' 
              : 'bg-red-950/95 border-red-600'
          }`}>
            {notification.type === 'admin' ? (
              <Crown className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{notification.msg}</span>
          </div>
        </div>
      )}

      {/* Main App Container */}
      <div className="relative z-10 flex-1 flex flex-col">
        {/* Header with Admin toggle dots and admin banner */}
        <Header
          onGoHome={handleGoHome}
          onNavigateBack={handleNavigateBack}
          onOpenCreateModal={() => setIsCreateModalOpen(true)}
          onOpenChantModal={() => setIsChantModalOpen(true)}
          onOpenShrineGuideModal={() => setIsShrineGuideOpen(true)}
          onOpenAdminModal={() => setIsAdminModalOpen(true)}
          onOpenShrineManagerModal={() => setIsShrineManagerOpen(true)}
          onOpenAudioSettingsModal={() => setIsAudioSettingsModalOpen(true)}
          onLogoutAdmin={handleAdminLogout}
          isAdmin={isAdmin}
          availableCount={availableCount}
          userName={currentUserName}
        />

        {/* Hero Concept & Campus Vibe Banner */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-8 w-full flex-1 space-y-6">
          {/* Quick Supernatural Community Stats Bar */}
          <section 
            aria-label="สถิติของแก้บนในมหาลัย"
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-black/60 border border-red-950/70 p-3.5 rounded-2xl backdrop-blur-md"
          >
            <div className="flex items-center space-x-3 p-2">
              <div className="p-2.5 bg-red-950/80 border border-red-800/80 rounded-xl text-red-400">
                <Flame className="w-4 h-4 candle-flame" />
              </div>
              <div>
                <span className="text-[11px] text-zinc-400 block">ศาลที่มีของพร้อมลา</span>
                <span className="text-base font-bold text-red-200 font-mono">{availableCount} จุด</span>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-2">
              <div className="p-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-zinc-400 block">มีรูปหลักฐานยืนยัน</span>
                <span className="text-base font-bold text-emerald-300 font-mono">{totalClaimsCount} ครั้ง</span>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-2">
              <div className="p-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-amber-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-zinc-400 block">จุดศาลทั้งหมดในระบบ</span>
                <span className="text-base font-bold text-zinc-200 font-mono">{shrines.length} ศาล</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-2">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400">
                  <Ghost className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[11px] text-zinc-400 block">เจ้าที่รับคืน (หมด)</span>
                  <span className="text-base font-bold text-zinc-400 font-mono">{posts.length - availableCount} โพสต์</span>
                </div>
              </div>
            </div>
          </section>

          {/* Filters, Search & Categories */}
          <section aria-label="ตัวกรองและค้นหา">
            <OfferingFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedShrine={selectedShrine}
              onShrineChange={setSelectedShrine}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              totalCount={posts.length}
              availableCount={availableCount}
              shrines={shrines}
            />
          </section>

          {/* Active Filter Chips Notification */}
          {(selectedShrine !== 'all' || selectedCategory !== 'all' || searchQuery) && (
            <div className="flex items-center justify-between text-xs px-3 py-2 bg-red-950/30 border border-red-900/40 rounded-xl text-zinc-300">
              <div className="flex items-center gap-2">
                <span className="text-red-400 font-semibold">กำลังกรอง:</span>
                {selectedShrine !== 'all' && (
                  <span className="px-2 py-0.5 bg-red-900/60 rounded text-red-200">{selectedShrine}</span>
                )}
                {selectedCategory !== 'all' && (
                  <span className="px-2 py-0.5 bg-red-900/60 rounded text-red-200">{selectedCategory}</span>
                )}
                {searchQuery && (
                  <span className="px-2 py-0.5 bg-zinc-800 rounded text-zinc-300">&ldquo;{searchQuery}&rdquo;</span>
                )}
              </div>
              <button
                onClick={() => {
                  setSelectedShrine('all');
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="text-xs text-red-400 hover:text-red-300 underline"
              >
                ล้างตัวกรองทั้งหมด
              </button>
            </div>
          )}

          {/* Offerings Feed Grid */}
          <section aria-label="รายการของแก้บน">
            {filteredPosts.length === 0 ? (
              <div className="text-center py-16 px-4 bg-[#111114]/80 border border-zinc-800 rounded-2xl max-w-lg mx-auto space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-red-950/40 border border-red-800 flex items-center justify-center text-red-500">
                  <Ghost className="w-8 h-8 animate-bounce" />
                </div>
                <h3 className="text-lg font-bold text-zinc-200">
                  ไม่พบรายการของแก้บนตามที่ค้นหา
                </h3>
                <p className="text-xs text-zinc-400">
                  ลองเปลี่ยนคำค้นหา หรือเป็นคนแรกที่โพสต์แบ่งปันของแก้บนที่ศาล
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedShrine('all');
                      setSelectedCategory('all');
                      setStatusFilter('all');
                    }}
                    className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs rounded-xl border border-zinc-800"
                  >
                    ล้างการค้นหา
                  </button>
                  <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="px-4 py-2 bg-red-800 hover:bg-red-700 text-white text-xs font-bold rounded-xl border border-red-600 shadow-[0_0_15px_rgba(220,38,38,0.4)]"
                  >
                    + โพสต์ของแก้บนใหม่
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {filteredPosts.map((post) => (
                  <OfferingCard
                    key={post.id}
                    post={post}
                    onOpenClaimModal={(p) => setActiveClaimPost(p)}
                    onOpenChantModal={() => setIsChantModalOpen(true)}
                    onViewImage={(url, title) => setViewImageData({ url, title })}
                    onOpenEditModal={handleOpenEditModal}
                    onDeletePost={handleDeletePost}
                    onDeleteClaimProof={handleDeleteClaimProof}
                    isAdmin={isAdmin}
                    shrines={shrines}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Quick Floating Action Button for Mobile */}
          <div className="fixed bottom-6 right-6 z-40 sm:hidden">
            <button
              onClick={() => {
                soundManager.playGongSound();
                setIsCreateModalOpen(true);
              }}
              className="p-4 bg-gradient-to-tr from-red-900 to-red-600 text-white rounded-full shadow-[0_0_30px_rgba(220,38,38,0.7)] border border-red-400 flex items-center justify-center active:scale-95 transition-transform"
              aria-label="โพสต์ของแก้บน"
            >
              <PlusCircle className="w-6 h-6" />
            </button>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-zinc-900 bg-black/90 py-6 px-4 text-center text-xs text-zinc-500 space-y-2 mt-12">
          <div className="flex items-center justify-center space-x-2 text-zinc-400">
            <Flame className="w-3.5 h-3.5 text-red-500 candle-flame" />
            <span>ลาแล้วบอกด้วย — ชุมชนแบ่งปันของแก้บนศาลมหาลัยด้วยความเคารพ</span>
          </div>
          <p className="text-[11px] text-zinc-600 max-w-xl mx-auto">
            ของแก้บนถือเป็นของมงคลทานได้เมื่อเสร็จสิ้นพิธีและธูปดับสนิท กรุณาถ่ายรูปอัปเดตทุกครั้งหลังหยิบเพื่อความโปร่งใส
          </p>
          <div className="pt-2 flex items-center justify-center gap-4 text-[11px]">
            <button 
              onClick={handleResetData}
              className="text-zinc-500 hover:text-red-400 flex items-center gap-1 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              <span>รีเซ็ตข้อมูลตัวอย่าง</span>
            </button>
            <span>•</span>
            <button 
              onClick={() => setIsChantModalOpen(true)}
              className="text-zinc-500 hover:text-red-400 flex items-center gap-1 transition-colors"
            >
              <HelpCircle className="w-3 h-3" />
              <span>คาถาลาของแก้บน</span>
            </button>
          </div>
        </footer>
      </div>

      {/* Modals */}
      <CreateOfferingModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreatePost={handleCreatePost}
        shrines={shrines}
        defaultPosterName={currentUserName}
      />

      <EditOfferingModal
        post={editingPost}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingPost(null);
        }}
        onUpdatePost={handleUpdatePost}
        shrines={shrines}
      />

      <AdminLoginModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      {isAdmin && (
        <>
          <AdminShrineManagerModal
            isOpen={isShrineManagerOpen}
            onClose={() => setIsShrineManagerOpen(false)}
            onShrinesUpdated={() => {
              loadShrines();
              showToast('อัปเดตข้อมูลรายการศาลเรียบร้อยแล้ว');
            }}
            onShrinesChanged={() => {
              loadShrines();
              showToast('อัปเดตข้อมูลรายการศาลเรียบร้อยแล้ว');
            }}
          />

          <AdminAudioSettingsModal
            isOpen={isAudioSettingsModalOpen}
            onClose={() => setIsAudioSettingsModalOpen(false)}
            currentSettings={audioSettings}
            onSettingsUpdated={(newSettings) => {
              setAudioSettings(newSettings);
              showToast('อัปเดตการตั้งค่าระบบไฟล์เสียงเรียบร้อยแล้ว!');
            }}
          />
        </>
      )}

      <ClaimModal
        post={activeClaimPost}
        isOpen={!!activeClaimPost}
        onClose={() => setActiveClaimPost(null)}
        onConfirmClaim={handleConfirmClaim}
        defaultPickerName={currentUserName}
      />

      <ChantModal
        isOpen={isChantModalOpen}
        onClose={() => setIsChantModalOpen(false)}
      />

      <CampusShrineGuide
        isOpen={isShrineGuideOpen}
        onClose={() => setIsShrineGuideOpen(false)}
        shrines={shrines}
        onSelectShrine={(shrineName) => {
          setSelectedShrine(shrineName);
          showToast(`แสดงของแก้บนที่ ${shrineName}`, 'info');
        }}
      />

      <ImageViewerModal
        isOpen={!!viewImageData}
        onClose={() => setViewImageData(null)}
        imageUrl={viewImageData?.url || ''}
        title={viewImageData?.title || ''}
      />

      {/* Background Audio Player & Controller */}
      <BackgroundAudioControl
        hasEntered={hasEntered}
        isPlaying={isAudioPlaying}
        onToggle={() => setIsAudioPlaying((prev) => !prev)}
        audioSettings={audioSettings}
      />

      {/* Full-screen Welcome Screen Overlay */}
      <WelcomeScreen
        isOpen={!hasEntered}
        onEnter={handleEnterShrine}
        audioSettings={audioSettings}
        defaultUserName={currentUserName}
      />
    </div>
  );
}

