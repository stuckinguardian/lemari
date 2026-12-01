import { Sparkles, Wand2 } from 'lucide-react';
import { BrandTier, ItemAge, ItemCondition } from '../../types/lemari';
import {
  calculateSuggestedFairPrice,
  evaluateFairPrice,
} from '../../utils/fairPriceEngine';
import { formatRupiah } from '../../utils/format';
import { PriceMeter } from '../fair-price/PriceMeter';
import { Badge, Button, Card } from '../ui';

interface LiveFairPriceWidgetProps {
  retailPrice: number;
  askingPrice: number;
  brandTier: BrandTier;
  condition: ItemCondition;
  age: ItemAge;
  onUseRecommendedPrice: (recommendedPrice: number) => void;
}

export function LiveFairPriceWidget({
  retailPrice,
  askingPrice,
  brandTier,
  condition,
  age,
  onUseRecommendedPrice,
}: LiveFairPriceWidgetProps) {
  const hasValidRetail = Number.isFinite(retailPrice) && retailPrice > 0;

  if (!hasValidRetail) {
    return (
      <Card padding="md" className="space-y-3 bg-lemari-surface">
        <div className="flex items-center gap-2">
          <Badge variant="brand" icon={<Sparkles className="w-3.5 h-3.5" />}>
            Live Fair Price Engine
          </Badge>
        </div>
        <h3 className="font-serif text-lg font-semibold text-lemari-text">
          Rekomendasi Harga Lemari
        </h3>
        <p className="text-xs sm:text-sm text-lemari-muted leading-relaxed">
          Isi <strong>Brand Tier</strong>, <strong>Kondisi</strong>,{' '}
          <strong>Usia Barang</strong>, dan{' '}
          <strong>Estimasi Harga Beli Baru</strong> untuk melihat rentang harga wajar
          secara langsung.
        </p>
      </Card>
    );
  }

  const suggestion = calculateSuggestedFairPrice({
    retailPrice,
    condition,
    age,
    brandTier,
  });

  const hasValidAsking = Number.isFinite(askingPrice) && askingPrice > 0;
  const evaluation = hasValidAsking
    ? evaluateFairPrice({
        retailPrice,
        condition,
        age,
        brandTier,
        askingPrice,
      })
    : null;

  return (
    <Card padding="md" className="space-y-4 bg-lemari-surface">
      <div className="flex items-center justify-between gap-2">
        <Badge variant="brand" icon={<Sparkles className="w-3.5 h-3.5" />}>
          Live Fair Price Engine
        </Badge>
        <span className="text-[11px] text-lemari-muted font-numeric">
          Faktor: {suggestion.conditionMultiplier.toFixed(2)} ×{' '}
          {suggestion.ageMultiplier.toFixed(1)} ×{' '}
          {suggestion.brandTierMultiplier.toFixed(2)}
        </span>
      </div>

      <div className="rounded-2xl bg-lemari-primary-tint/75 border border-lemari-primary/20 p-4 space-y-2.5">
        <p className="text-xs font-medium text-lemari-primary">
          Rekomendasi Harga Lemari:
        </p>
        <p className="font-numeric text-xl sm:text-2xl font-bold text-lemari-text">
          {formatRupiah(suggestion.minFairPrice)} – {formatRupiah(suggestion.maxFairPrice)}
        </p>
        <p className="text-xs text-lemari-muted">
          Titik tengah ideal:{' '}
          <strong className="text-lemari-text font-numeric">
            {formatRupiah(suggestion.suggestedPrice)}
          </strong>
        </p>

        <Button
          type="button"
          variant="primary"
          size="sm"
          fullWidth
          leftIcon={<Wand2 className="w-4 h-4" />}
          onClick={() => onUseRecommendedPrice(suggestion.suggestedPrice)}
        >
          Gunakan Harga Rekomendasi ({formatRupiah(suggestion.suggestedPrice)})
        </Button>
      </div>

      {evaluation ? (
        <PriceMeter
          evaluation={evaluation}
          askingPrice={askingPrice}
          retailPrice={retailPrice}
          audience="seller"
        />
      ) : (
        <p className="text-xs text-lemari-muted">
          Masukkan harga jualmu atau klik tombol di atas untuk melihat posisi Price Meter.
        </p>
      )}
    </Card>
  );
}
