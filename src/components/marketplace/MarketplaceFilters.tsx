import { RotateCcw, Search, ShieldCheck, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  Category,
  CONDITION_LABELS,
  ItemCondition,
} from '../../types/lemari';
import { Button } from '../ui';

export type PriceRangeKey = 'all' | 'under_100k' | '100k_250k' | '250k_450k' | 'over_450k';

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
  totalCount: number;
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
  { value: '100k_250k', label: 'Rp 100.000 – Rp 250.000' },
  { value: '250k_450k', label: 'Rp 250.000 – Rp 450.000' },
  { value: 'over_450k', label: '> Rp 450.000' },
];

export function MarketplaceFilters({
  filters,
  availableSizes,
  totalCount,
  filteredCount,
  onChange,
  onReset,
}: MarketplaceFiltersProps) {
  const hasActiveFilter =
    filters.search.trim() !== '' ||
    filters.category !== 'all' ||
    filters.size !== 'all' ||
    filters.condition !== 'all' ||
    filters.priceRange !== 'all' ||
    filters.fairOnly;

  const update = <K extends keyof MarketplaceFilterState>(
    key: K,
    value: MarketplaceFilterState[K]
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="space-y-4">
      {/* Search Bar & Fair Price Toggle */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-lemari-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            placeholder="Cari nama barang atau brand (misal: Uniqlo, Compass, Zara)..."
            aria-label="Cari barang atau brand"
            className="w-full bg-lemari-surface border border-lemari-border rounded-xl pl-10 pr-9 py-2.5 text-sm text-lemari-text placeholder:text-lemari-muted focus:outline-none focus:border-lemari-primary"
          />
          {filters.search ? (
            <button
              type="button"
              onClick={() => update('search', '')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-lemari-muted hover:text-lemari-text cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={filters.fairOnly}
          onClick={() => update('fairOnly', !filters.fairOnly)}
          className={[
            'inline-flex items-center justify-between md:justify-center gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer shrink-0 min-w-0 max-w-full',
            filters.fairOnly
              ? 'bg-lemari-primary text-white border-lemari-primary shadow-xs'
              : 'bg-lemari-surface text-lemari-text border-lemari-border hover:border-lemari-oak/45 hover:bg-lemari-wood-tint/35',
          ].join(' ')}
        >
          <span className="inline-flex items-center gap-2 min-w-0 text-left">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span className="truncate">Hanya Harga Wajar (#antigorenggoreng)</span>
          </span>
          <span
            className={[
              'w-8 h-4.5 rounded-full p-0.5 transition-colors flex items-center shrink-0',
              filters.fairOnly ? 'bg-white/25 justify-end' : 'bg-lemari-border justify-start',
            ].join(' ')}
            aria-hidden="true"
          >
            <span
              className={[
                'w-3.5 h-3.5 rounded-full transition-transform',
                filters.fairOnly ? 'bg-white' : 'bg-lemari-surface',
              ].join(' ')}
            />
          </span>
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((category) => {
          const active = filters.category === category;
          const label = category === 'all' ? 'Semua Kategori' : CATEGORY_LABELS[category];
          return (
            <button
              key={category}
              type="button"
              onClick={() => update('category', category)}
              className={[
                'px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap border transition-colors cursor-pointer',
                active
                  ? 'bg-lemari-primary text-white border-lemari-primary'
                  : 'bg-lemari-surface text-lemari-muted border-lemari-border hover:text-lemari-text hover:border-lemari-primary/35',
              ].join(' ')}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Compact Attribute Selects + Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2 min-w-0">
          <select
            aria-label="Filter ukuran"
            value={filters.size}
            onChange={(e) => update('size', e.target.value)}
            className="w-full sm:w-auto min-w-0 bg-lemari-surface border border-lemari-border rounded-xl px-2.5 sm:px-3 py-2 text-xs sm:text-sm text-lemari-text focus:outline-none focus:border-lemari-primary"
          >
            <option value="all">Semua Ukuran</option>
            {availableSizes.map((size) => (
              <option key={size} value={size}>
                Ukuran {size}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter kondisi"
            value={filters.condition}
            onChange={(e) => update('condition', e.target.value as ItemCondition | 'all')}
            className="w-full sm:w-auto min-w-0 bg-lemari-surface border border-lemari-border rounded-xl px-2.5 sm:px-3 py-2 text-xs sm:text-sm text-lemari-text focus:outline-none focus:border-lemari-primary"
          >
            <option value="all">Semua Kondisi</option>
            {(Object.keys(CONDITION_LABELS) as ItemCondition[]).map((cond) => (
              <option key={cond} value={cond}>
                {CONDITION_LABELS[cond]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter rentang harga"
            value={filters.priceRange}
            onChange={(e) => update('priceRange', e.target.value as PriceRangeKey)}
            className="w-full sm:w-auto min-w-0 bg-lemari-surface border border-lemari-border rounded-xl px-2.5 sm:px-3 py-2 text-xs sm:text-sm text-lemari-text focus:outline-none focus:border-lemari-primary"
          >
            {PRICE_RANGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-lemari-muted">
          <span className="font-numeric">
            Menampilkan <strong className="text-lemari-text">{filteredCount}</strong> dari{' '}
            {totalCount} barang
          </span>
          {hasActiveFilter ? (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={onReset}
            >
              Reset
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
