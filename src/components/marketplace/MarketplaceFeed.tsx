import { useMemo, useState } from 'react';
import { PackageSearch } from 'lucide-react';
import { useLemariStore } from '../../store/useLemariStore';
import { evaluateFairPrice } from '../../utils/fairPriceEngine';
import { Button, Card } from '../ui';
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
    return unique.sort((a, b) => a.localeCompare(b));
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
    <section aria-labelledby="katalog-jelajah-heading" className="space-y-5">
      <div>
        <h2
          id="katalog-jelajah-heading"
          className="font-serif text-xl sm:text-2xl font-bold text-lemari-text"
        >
          Katalog Pilihan Lemari
        </h2>
        <p className="text-xs sm:text-sm text-lemari-muted mt-0.5">
          Setiap barang dilengkapi indikator transparansi harga agar belanja preloved
          lebih tenang.
        </p>
      </div>

      <MarketplaceFilters
        filters={filters}
        availableSizes={availableSizes}
        totalCount={items.length}
        filteredCount={filteredItems.length}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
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
        <Card padding="lg" className="text-center py-12">
          <div className="max-w-sm mx-auto space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-lemari-primary-tint text-lemari-primary flex items-center justify-center mx-auto">
              <PackageSearch className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-lemari-text">
              Belum ada barang yang cocok
            </h3>
            <p className="text-sm text-lemari-muted">
              Coba ubah kata kunci pencarian atau reset filter untuk melihat seluruh
              koleksi Lemari.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setFilters(INITIAL_FILTERS)}
            >
              Tampilkan Semua Barang
            </Button>
          </div>
        </Card>
      )}
    </section>
  );
}
