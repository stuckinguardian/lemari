import { useEffect, useRef, useState } from 'react';
import { Search, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  Category,
  CONDITION_LABELS,
  ItemCondition,
} from '../../types/lemari';
import { Button } from '../ui';

export type PriceRangeKey =
  | 'all'
  | 'under_100k'
  | '100k_250k'
  | '250k_450k'
  | 'over_450k';

export interface MarketplaceFilterState {
  search: string;
  category: Category | 'all';
  size: string;
  condition: ItemCondition | 'all';
  priceRange: PriceRangeKey;
  fairOnly: boolean;
}

interface MarketplaceFiltersProps {
  filters: MarketplaceFilterState;
  availableSizes: string[];
  filteredCount: number;
  onChange: (next: MarketplaceFilterState) => void;
  onReset: () => void;
}

const CATEGORIES: Array<Category | 'all'> = [
  'all',
  'atasan',
  'bawahan',
  'outerwear',
  'sepatu',
  'tas',
];

const PRICE_RANGE_OPTIONS: Array<{ value: PriceRangeKey; label: string }> = [
  { value: 'all', label: 'Semua Harga' },
  { value: 'under_100k', label: '< Rp 100.000' },
  { value: '100k_250k', label: 'Rp 100.000 – 250.000' },
  { value: '250k_450k', label: 'Rp 250.000 – 450.000' },
  { value: 'over_450k', label: '> Rp 450.000' },
];

export function MarketplaceFilters({
  filters,
  availableSizes,
  filteredCount,
  onChange,
  onReset,
}: MarketplaceFiltersProps) {
  const [panelOpen, setPanelOpen] = useState(false);
  const filterWrapperRef = useRef<HTMLDivElement | null>(null);

  const update = <K extends keyof MarketplaceFilterState>(
    key: K,
    value: MarketplaceFilterState[K]
  ) => {
    onChange({ ...filters, [key]: value });
  };

  // Count active filters shown in the Filter button badge
  const activePanelCount =
    (filters.size !== 'all' ? 1 : 0) +
    (filters.condition !== 'all' ? 1 : 0) +
    (filters.priceRange !== 'all' ? 1 : 0) +
    (filters.fairOnly ? 1 : 0);

  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (filters.search.trim() !== '') {
    activeChips.push({
      key: 'search',
      label: `Cari: "${filters.search.trim()}"`,
      onRemove: () => update('search', ''),
    });
  }
  if (filters.category !== 'all') {
    activeChips.push({
      key: 'category',
      label: CATEGORY_LABELS[filters.category],
      onRemove: () => update('category', 'all'),
    });
  }
  if (filters.fairOnly) {
    activeChips.push({
      key: 'fairOnly',
      label: 'Harga Wajar',
      onRemove: () => update('fairOnly', false),
    });
  }
  if (filters.size !== 'all') {
    activeChips.push({
      key: 'size',
      label: `Ukuran ${filters.size}`,
      onRemove: () => update('size', 'all'),
    });
  }
  if (filters.condition !== 'all') {
    activeChips.push({
      key: 'condition',
      label: CONDITION_LABELS[filters.condition],
      onRemove: () => update('condition', 'all'),
    });
  }
  if (filters.priceRange !== 'all') {
    const priceLabel =
      PRICE_RANGE_OPTIONS.find((o) => o.value === filters.priceRange)?.label ?? '';
    activeChips.push({
      key: 'priceRange',
      label: priceLabel,
      onRemove: () => update('priceRange', 'all'),
    });
  }

  // Close on Escape and outside click (for desktop popover)
  useEffect(() => {
    if (!panelOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPanelOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        filterWrapperRef.current &&
        !filterWrapperRef.current.contains(event.target as Node)
      ) {
        setPanelOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [panelOpen]);

  const filterPanelBody = (
    <div className="space-y-4">
      {/* Fair Price Toggle (full wording inside Filter panel only) */}
      <button
        type="button"
        role="switch"
        aria-checked={filters.fairOnly}
        onClick={() => update('fairOnly', !filters.fairOnly)}
        className={[
          'w-full min-h-[44px] flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left text-sm font-semibold transition-colors cursor-pointer',
          filters.fairOnly
            ? 'border-lemari-fair bg-lemari-fair-tint/60 text-lemari-fair'
            : 'border-lemari-border bg-white text-lemari-text hover:border-lemari-text',
        ].join(' ')}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Hanya Harga Wajar (#antigorenggoreng)</span>
        </span>
        <span
          className={[
            'w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0',
            filters.fairOnly
              ? 'bg-lemari-fair-solid justify-end'
              : 'bg-[#D5D5D0] justify-start',
          ].join(' ')}
          aria-hidden="true"
        >
          <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
        </span>
      </button>

      {/* Ukuran */}
      <div className="space-y-1.5">
        <label
          htmlFor="filter-ukuran-select"
          className="block text-xs font-bold uppercase tracking-wide text-lemari-muted"
        >
          Ukuran
        </label>
        <select
          id="filter-ukuran-select"
          value={filters.size}
          onChange={(e) => update('size', e.target.value)}
          className="w-full h-11 bg-white border border-lemari-border rounded-xl pl-3.5 pr-9 text-sm font-semibold text-lemari-text focus:outline-none focus:border-lemari-text cursor-pointer appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2210%22%20height%3D%226%22%3E%3Cpath%20d%3D%22M1%201l4%204%204-4%22%20stroke%3D%22%23686B71%22%20stroke-width%3D%221.5%22%20fill%3D%22none%22/%3E%3C/svg%3E')] bg-no-repeat bg-[right_12px_center]"
        >
          <option value="all">Semua Ukuran</option>
          {availableSizes.map((size) => (
            <option key={size} value={size}>
              Ukuran {size}
            </option>
          ))}
        </select>
      </div>

      {/* Kondisi */}
      <div className="space-y-1.5">
        <label
          htmlFor="filter-kondisi-select"
          className="block text-xs font-bold uppercase tracking-wide text-lemari-muted"
        >
          Kondisi
        </label>
        <select
          id="filter-kondisi-select"
          value={filters.condition}
          onChange={(e) => update('condition', e.target.value as ItemCondition | 'all')}
          className="w-full h-11 bg-white border border-lemari-border rounded-xl pl-3.5 pr-9 text-sm font-semibold text-lemari-text focus:outline-none focus:border-lemari-text cursor-pointer appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2210%22%20height%3D%226%22%3E%3Cpath%20d%3D%22M1%201l4%204%204-4%22%20stroke%3D%22%23686B71%22%20stroke-width%3D%221.5%22%20fill%3D%22none%22/%3E%3C/svg%3E')] bg-no-repeat bg-[right_12px_center]"
        >
          <option value="all">Semua Kondisi</option>
          {(Object.keys(CONDITION_LABELS) as ItemCondition[]).map((cond) => (
            <option key={cond} value={cond}>
              {CONDITION_LABELS[cond]}
            </option>
          ))}
        </select>
      </div>

      {/* Rentang Harga */}
      <div className="space-y-1.5">
        <label
          htmlFor="filter-harga-select"
          className="block text-xs font-bold uppercase tracking-wide text-lemari-muted"
        >
          Rentang Harga
        </label>
        <select
          id="filter-harga-select"
          value={filters.priceRange}
          onChange={(e) => update('priceRange', e.target.value as PriceRangeKey)}
          className="w-full h-11 bg-white border border-lemari-border rounded-xl pl-3.5 pr-9 text-sm font-semibold text-lemari-text focus:outline-none focus:border-lemari-text cursor-pointer appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2210%22%20height%3D%226%22%3E%3Cpath%20d%3D%22M1%201l4%204%204-4%22%20stroke%3D%22%23686B71%22%20stroke-width%3D%221.5%22%20fill%3D%22none%22/%3E%3C/svg%3E')] bg-no-repeat bg-[right_12px_center]"
        >
          {PRICE_RANGE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  const filterPanelFooter = (
    <div className="flex items-center gap-2.5 pt-3 border-t border-lemari-border">
      <Button
        variant="outline"
        size="md"
        onClick={onReset}
        className="min-h-[44px] shrink-0"
      >
        Reset
      </Button>
      <Button
        variant="primary"
        size="md"
        fullWidth
        onClick={() => setPanelOpen(false)}
        className="min-h-[44px] font-numeric"
      >
        Lihat {filteredCount} barang
      </Button>
    </div>
  );

  return (
    <div className="space-y-2.5" ref={filterWrapperRef}>
      {/* Row 1: Search Bar + Filter Button */}
      <div className="relative flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 text-lemari-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            placeholder="Cari barang atau brand"
            aria-label="Cari barang atau brand"
            className="w-full h-11 bg-lemari-soft border border-lemari-border rounded-[10px] pl-10 pr-10 text-sm text-lemari-text placeholder:text-lemari-muted focus:outline-none focus:border-lemari-text"
          />
          {filters.search ? (
            <button
              type="button"
              onClick={() => update('search', '')}
              aria-label="Hapus pencarian"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-md text-lemari-muted hover:text-lemari-text cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>

        <button
          type="button"
          aria-expanded={panelOpen}
          aria-controls="jelajah-filter-panel"
          onClick={() => setPanelOpen((prev) => !prev)}
          className={[
            'inline-flex items-center justify-center gap-2 min-h-[44px] h-11 px-3.5 rounded-[10px] border text-sm font-semibold transition-colors cursor-pointer shrink-0 font-numeric',
            panelOpen || activePanelCount > 0
              ? 'bg-lemari-text text-white border-lemari-text'
              : 'bg-white text-lemari-text border-lemari-border hover:border-lemari-text',
          ].join(' ')}
        >
          <SlidersHorizontal className="w-4 h-4 shrink-0" />
          <span>{activePanelCount > 0 ? `Filter · ${activePanelCount}` : 'Filter'}</span>
        </button>

        {/* Desktop Popover Panel (md+) */}
        {panelOpen ? (
          <div
            id="jelajah-filter-panel"
            role="dialog"
            aria-label="Filter katalog"
            className="hidden md:block absolute right-0 top-[calc(100%+8px)] z-50 w-80 bg-white border border-lemari-border rounded-2xl shadow-xl p-4 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-lemari-text">Filter Barang</span>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Tutup filter"
                className="w-9 h-9 -mr-1.5 flex items-center justify-center rounded-lg text-lemari-muted hover:text-lemari-text hover:bg-lemari-soft cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {filterPanelBody}
            {filterPanelFooter}
          </div>
        ) : null}
      </div>

      {/* Row 2: Scrollable Category Pills + Direct "Harga Wajar" Chip */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex items-center gap-1.5 overflow-x-auto pr-5 chips-scroll-fade min-w-0 flex-1">
          {CATEGORIES.map((category) => {
            const active = filters.category === category;
            const label = category === 'all' ? 'Semua' : CATEGORY_LABELS[category];
            return (
              <button
                key={category}
                type="button"
                onClick={() => update('category', category)}
                className={[
                  'min-h-[44px] h-11 px-3.5 rounded-lg text-[13px] font-semibold whitespace-nowrap border transition-colors cursor-pointer shrink-0',
                  active
                    ? 'bg-lemari-text text-white border-lemari-text'
                    : 'bg-white text-lemari-text-2 border-lemari-border hover:border-lemari-text',
                ].join(' ')}
              >
                {label}
              </button>
            );
          })}
        </div>

        <span className="h-5 w-px bg-lemari-border shrink-0" aria-hidden="true" />

        <button
          type="button"
          aria-pressed={filters.fairOnly}
          onClick={() => update('fairOnly', !filters.fairOnly)}
          className={[
            'inline-flex items-center gap-1.5 min-h-[44px] h-11 px-3 rounded-lg border text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0',
            filters.fairOnly
              ? 'bg-lemari-fair-tint text-lemari-fair border-lemari-fair'
              : 'bg-white text-lemari-text-2 border-lemari-border hover:border-lemari-text',
          ].join(' ')}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Harga Wajar</span>
        </button>
      </div>

      {/* Active Filter Chips (only when any filter is active) */}
      {activeChips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-full bg-lemari-soft border border-lemari-border text-xs font-semibold text-lemari-text hover:border-lemari-text cursor-pointer"
            >
              <span>{chip.label}</span>
              <X className="w-3.5 h-3.5 text-lemari-muted shrink-0" />
            </button>
          ))}
          <button
            type="button"
            onClick={onReset}
            className="min-h-[44px] px-2.5 text-xs font-semibold text-lemari-muted hover:text-lemari-text underline underline-offset-4 cursor-pointer"
          >
            Hapus semua
          </button>
        </div>
      ) : null}

      {/* Mobile Bottom Sheet (< md) */}
      {panelOpen ? (
        <div
          className="md:hidden fixed inset-0 z-50 flex items-end bg-lemari-text/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Filter katalog"
          onClick={() => setPanelOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-2xl border-t border-lemari-border p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-4 max-h-[85vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-lemari-text">Filter Barang</span>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Tutup filter"
                className="w-11 h-11 -mr-2 flex items-center justify-center rounded-lg text-lemari-muted hover:text-lemari-text cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterPanelBody}
            {filterPanelFooter}
          </div>
        </div>
      ) : null}
    </div>
  );
}
