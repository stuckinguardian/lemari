import { useMemo, useState } from 'react';
import { Tag } from 'lucide-react';
import { useLemariStore } from '../../store/useLemariStore';
import { evaluateFairPrice } from '../../utils/fairPriceEngine';
import { Button } from '../ui';
import {
  MarketplaceFilterState,
  MarketplaceFilters,
  PriceRangeKey,
} from './MarketplaceFilters';
import { ProductCard } from './ProductCard';

interface MarketplaceFeedProps {
  onSelectProduct: (productId: string) => void;
}

const INITIAL_FILTERS: MarketplaceFilterState = {
  search: '',
  category: 'all',
  size: 'all',
  condition: 'all',
  priceRange: 'all',
  fairOnly: false,
};

function matchesPriceRange(price: number, range: PriceRangeKey): boolean {
  switch (range) {
    case 'under_100k':
      return price < 100_000;
    case '100k_250k':
      return price >= 100_000 && price <= 250_000;
    case '250k_450k':
      return price > 250_000 && price <= 450_000;
    case 'over_450k':
      return price > 450_000;
    case 'all':
    default:
      return true;
  }
}

export function MarketplaceFeed({ onSelectProduct }: MarketplaceFeedProps) {
  const items = useLemariStore((s) => s.items);
  const [filters, setFilters] = useState<MarketplaceFilterState>(INITIAL_FILTERS);

  const itemsWithEvaluation = useMemo(
    () =>
      items.map((item) => ({
        item,
        evaluation: evaluateFairPrice({
          retailPrice: item.retailPrice,
          condition: item.condition,
          age: item.age,
          brandTier: item.brandTier,
          askingPrice: item.price,
        }),
      })),
    [items]
  );

  const availableSizes = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.size)));
    return unique.sort((a, b) => a.localeCompare(b, 'id', { numeric: true }));
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return itemsWithEvaluation.filter(({ item, evaluation }) => {
      if (query) {
        const haystack = `${item.title} ${item.brand}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (filters.category !== 'all' && item.category !== filters.category) {
        return false;
      }
      if (filters.size !== 'all' && item.size !== filters.size) {
        return false;
      }
      if (filters.condition !== 'all' && item.condition !== filters.condition) {
        return false;
      }
      if (!matchesPriceRange(item.price, filters.priceRange)) {
        return false;
      }
      if (filters.fairOnly && !evaluation.isFair) {
        return false;
      }
      return true;
    });
  }, [itemsWithEvaluation, filters]);

  return (
    <section aria-labelledby="katalog-jelajah-heading" className="space-y-4 sm:space-y-5">
      <div className="flex items-baseline gap-2.5">
        <h1
          id="katalog-jelajah-heading"
          className="font-display text-2xl sm:text-[28px] leading-tight text-lemari-text"
        >
          Jelajah
        </h1>
        <span className="font-numeric text-[13px] text-lemari-muted">
          {filteredItems.length === items.length
            ? `${filteredItems.length} barang`
            : `${filteredItems.length} dari ${items.length} barang`}
        </span>
      </div>

      <MarketplaceFilters
        filters={filters}
        availableSizes={availableSizes}
        filteredCount={filteredItems.length}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-6">
          {filteredItems.map(({ item, evaluation }) => (
            <ProductCard
              key={item.id}
              product={item}
              evaluation={evaluation}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      ) : (
        <div className="py-14 px-4 text-center flex flex-col items-center gap-2.5">
          <Tag className="w-9 h-9 text-lemari-muted/70 stroke-[1.5]" aria-hidden="true" />
          <h2 className="font-display text-xl text-lemari-text">
            Labelnya belum ketemu
          </h2>
          <p className="text-sm text-lemari-muted">
            Coba kata kunci lain atau hapus filter.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilters(INITIAL_FILTERS)}
            className="mt-1"
          >
            Reset filter
          </Button>
        </div>
      )}
    </section>
  );
}
