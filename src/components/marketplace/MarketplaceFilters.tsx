import { Search, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  Category,
  CONDITION_LABELS,
  ItemCondition,
} from '../../types/lemari';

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
  { value: 'all', label: 'Harga' },
  { value: 'under_100k', label: '< Rp 100.000' },
  { value: '100k_250k', label: 'Rp 100.000 – 250.000' },
  { value: '250k_450k', label: 'Rp 250.000 – 450.000' },
  { value: 'over_450k', label: '> Rp 450.000' },
];

export function MarketplaceFilters({
  filters,
  availableSizes,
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
    <div className="space-y-2.5">
      {/* Search Bar */}
      <div className="relative">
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
          className="w-full h-10 bg-lemari-soft border border-lemari-border rounded-[10px] pl-10 pr-9 text-sm text-lemari-text placeholder:text-lemari-muted focus:outline-none focus:border-lemari-text"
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

      {/* Category Chips + Fair Toggle & Compact Selects */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pr-5 chips-scroll-fade min-w-0">
          {CATEGORIES.map((category) => {
            const active = filters.category === category;
            const label = category === 'all' ? 'Semua' : CATEGORY_LABELS[category];
            return (
              <button
                key={category}
                type="button"
                onClick={() => update('category', category)}
                className={[
                  'h-8.5 px-3 rounded-lg text-[13px] font-semibold whitespace-nowrap border transition-colors cursor-pointer shrink-0',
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

        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <button
            type="button"
            role="switch"
            aria-checked={filters.fairOnly}
            onClick={() => update('fairOnly', !filters.fairOnly)}
            className={[
              'inline-flex items-center gap-2 h-8.5 px-2.5 rounded-lg border text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer min-w-0 max-w-full',
              filters.fairOnly
                ? 'border-lemari-fair text-lemari-fair bg-white'
                : 'border-lemari-border text-lemari-text-2 bg-white hover:border-lemari-text',
            ].join(' ')}
          >
            <span
              className={[
                'w-7 h-4 rounded-full p-0.5 transition-colors flex items-center shrink-0',
                filters.fairOnly ? 'bg-lemari-fair-solid justify-end' : 'bg-[#D5D5D0] justify-start',
              ].join(' ')}
              aria-hidden="true"
            >
              <span className="w-3 h-3 rounded-full bg-white" />
            </span>
            <span className="truncate">Hanya Harga Wajar (#antigorenggoreng)</span>
          </button>

          <select
            aria-label="Filter ukuran"
            value={filters.size}
            onChange={(e) => update('size', e.target.value)}
            className="h-8.5 bg-white border border-lemari-border rounded-lg pl-2.5 pr-7 text-xs sm:text-[13px] font-semibold text-lemari-text-2 focus:outline-none focus:border-lemari-text cursor-pointer appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2210%22%20height%3D%226%22%3E%3Cpath%20d%3D%22M1%201l4%204%204-4%22%20stroke%3D%22%23686B71%22%20stroke-width%3D%221.5%22%20fill%3D%22none%22/%3E%3C/svg%3E')] bg-no-repeat bg-[right_9px_center]"
          >
            <option value="all">Ukuran</option>
            {availableSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter kondisi"
            value={filters.condition}
            onChange={(e) => update('condition', e.target.value as ItemCondition | 'all')}
            className="h-8.5 bg-white border border-lemari-border rounded-lg pl-2.5 pr-7 text-xs sm:text-[13px] font-semibold text-lemari-text-2 focus:outline-none focus:border-lemari-text cursor-pointer appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2210%22%20height%3D%226%22%3E%3Cpath%20d%3D%22M1%201l4%204%204-4%22%20stroke%3D%22%23686B71%22%20stroke-width%3D%221.5%22%20fill%3D%22none%22/%3E%3C/svg%3E')] bg-no-repeat bg-[right_9px_center]"
          >
            <option value="all">Kondisi</option>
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
            className="h-8.5 bg-white border border-lemari-border rounded-lg pl-2.5 pr-7 text-xs sm:text-[13px] font-semibold text-lemari-text-2 focus:outline-none focus:border-lemari-text cursor-pointer appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2210%22%20height%3D%226%22%3E%3Cpath%20d%3D%22M1%201l4%204%204-4%22%20stroke%3D%22%23686B71%22%20stroke-width%3D%221.5%22%20fill%3D%22none%22/%3E%3C/svg%3E')] bg-no-repeat bg-[right_9px_center]"
          >
            {PRICE_RANGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {hasActiveFilter ? (
            <button
              type="button"
              onClick={onReset}
              className="h-8.5 px-2 text-xs font-semibold text-lemari-muted hover:text-lemari-text underline underline-offset-4 cursor-pointer"
            >
              Reset
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
