import React from 'react';
import { OfferingCategory, Shrine } from '../types';
import { Search, Filter, Sparkles, MapPin, Tag } from 'lucide-react';

interface OfferingFiltersProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedShrine: string;
  onShrineChange: (shrine: string) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  statusFilter: 'all' | 'available' | 'depleted';
  onStatusFilterChange: (status: 'all' | 'available' | 'depleted') => void;
  sortBy: 'newest' | 'remaining' | 'urgent';
  onSortByChange: (sort: 'newest' | 'remaining' | 'urgent') => void;
  totalCount: number;
  availableCount: number;
  shrines?: Shrine[];
}

export const OfferingFilters: React.FC<OfferingFiltersProps> = ({
  searchQuery,
  onSearchChange,
  selectedShrine,
  onShrineChange,
  selectedCategory,
  onCategoryChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  totalCount,
  availableCount,
  shrines = [],
}) => {
  const categories: { key: string; label: string }[] = [
    { key: 'all', label: 'ทั้งหมด' },
    { key: 'beverage', label: '🥤 น้ำแดง/เครื่องดื่ม' },
    { key: 'savory', label: '🥩 ไข่ต้ม/อาหารคาว' },
    { key: 'fruit', label: '🍊 ผลไม้' },
    { key: 'dessert', label: '🍡 ของหวาน' },
    { key: 'other', label: '✨ อื่นๆ' },
  ];

  return (
    <div className="bg-[#111114]/90 border border-red-950/80 rounded-2xl p-4 md:p-5 shadow-[0_4px_30px_rgba(0,0,0,0.8)] backdrop-blur-md space-y-4">
      {/* Top row: Search input & Status toggle */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Search Bar */}
        <div className="md:col-span-7 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาชื่อของแก้บน, ศาล, อาหาร, วิชาที่บน..."
            className="w-full pl-10 pr-4 py-2.5 bg-black border border-zinc-800 focus:border-red-600 rounded-xl text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none transition-colors"
            id="search-offerings-input"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-zinc-300"
            >
              ล้าง
            </button>
          )}
        </div>

        {/* Status Toggle Buttons */}
        <div className="md:col-span-5 flex items-center bg-black/80 border border-zinc-800/80 p-1 rounded-xl">
          <button
            onClick={() => onStatusFilterChange('all')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === 'all'
                ? 'bg-zinc-800 text-white shadow'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            ทั้งหมด ({totalCount})
          </button>
          <button
            onClick={() => onStatusFilterChange('available')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 ${
              statusFilter === 'available'
                ? 'bg-red-950 text-red-200 border border-red-800 shadow-[0_0_10px_rgba(220,38,38,0.3)]'
                : 'text-zinc-400 hover:text-red-300'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>ยังมีของ ({availableCount})</span>
          </button>
          <button
            onClick={() => onStatusFilterChange('depleted')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === 'depleted'
                ? 'bg-zinc-800 text-zinc-300 shadow'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            หมดแล้ว ({totalCount - availableCount})
          </button>
        </div>
      </div>

      {/* Second row: Shrine Selector + Category Pills + Sorting */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-900">
        {/* Shrine Location Dropdown */}
        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
          <select
            value={selectedShrine}
            onChange={(e) => onShrineChange(e.target.value)}
            className="py-1.5 px-3 bg-black border border-zinc-800 focus:border-red-600 rounded-lg text-xs text-zinc-300 focus:outline-none max-w-[260px] truncate"
            id="shrine-filter-select"
          >
            <option value="all">📍 ทุกศาลในมหาลัย ({shrines.length} จุด)</option>
            {shrines.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name} {s.zone || s.location_detail ? `(${s.zone || s.location_detail})` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto py-1 max-w-full">
          {categories.map((c) => (
            <button
              key={c.key}
              onClick={() => onCategoryChange(c.key)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all whitespace-nowrap ${
                selectedCategory === c.key
                  ? 'bg-red-900/60 border-red-600 text-red-100 shadow-[0_0_10px_rgba(220,38,38,0.3)]'
                  : 'bg-black/50 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          <Filter className="w-3.5 h-3.5 text-zinc-500" />
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as any)}
            className="py-1 px-2.5 bg-black border border-zinc-800 focus:border-red-600 rounded-lg text-xs text-zinc-300 focus:outline-none"
            id="sort-by-select"
          >
            <option value="newest">🕒 ล่าสุด</option>
            <option value="remaining">📦 เหลือเยอะสุด</option>
            <option value="urgent">⚡ ด่วน/ของสด</option>
          </select>
        </div>
      </div>
    </div>
  );
};
