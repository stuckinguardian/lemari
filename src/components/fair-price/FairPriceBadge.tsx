import { FairPriceResult, FairPriceStatus } from '../../types/lemari';
import { BadgeSize } from '../ui';

interface FairPriceBadgeProps {
  evaluation?: FairPriceResult;
  status?: FairPriceStatus;
  size?: BadgeSize;
  compact?: boolean;
  className?: string;
}

export const FAIR_PRICE_STATUS_META: Record<
  FairPriceStatus,
  {
    shortLabel: string;
    fullLabel: string;
    rangeLabel: string;
    tooltip: string;
    bgClass: string;
    textClass: string;
    barClass: string;
  }
> = {
  steal_deal: {
    shortLabel: 'Steal',
    fullLabel: 'Steal Deal',
    rangeLabel: '< 85% dari estimasi',
    tooltip: 'Di bawah 85% estimasi harga wajar',
    bgClass: 'bg-lemari-steal-tint',
    textClass: 'text-lemari-steal',
    barClass: 'bg-lemari-steal',
  },
  fair: {
    shortLabel: 'Wajar',
    fullLabel: 'Harga Wajar',
    rangeLabel: '85–115% dari estimasi',
    tooltip: 'Dalam rentang ±15% estimasi harga wajar',
    bgClass: 'bg-lemari-fair-tint',
    textClass: 'text-lemari-fair',
    barClass: 'bg-lemari-fair-solid',
  },
  slightly_high: {
    shortLabel: 'Agak tinggi',
    fullLabel: 'Agak Tinggi',
    rangeLabel: '116–130% dari estimasi',
    tooltip: '16–30% di atas estimasi harga wajar',
    bgClass: 'bg-lemari-high-tint',
    textClass: 'text-lemari-high',
    barClass: 'bg-lemari-high-solid',
  },
  overpriced: {
    shortLabel: 'Digoreng',
    fullLabel: 'Indikasi Gorengan',
    rangeLabel: '> 130% dari estimasi',
    tooltip: 'Lebih dari 30% di atas estimasi harga wajar',
    bgClass: 'bg-lemari-over-tint',
    textClass: 'text-lemari-over',
    barClass: 'bg-lemari-over-solid',
  },
};

export function FairPriceBadge({
  evaluation,
  status,
  size = 'sm',
  compact = false,
  className = '',
}: FairPriceBadgeProps) {
  const resolvedStatus = status ?? evaluation?.status ?? 'fair';
  const meta = FAIR_PRICE_STATUS_META[resolvedStatus];
  const label = compact ? meta.shortLabel : meta.fullLabel;

  return (
    <span
      title={meta.tooltip}
      aria-label={`${label}. ${meta.tooltip}`}
      className={[
        'lemari-hangtag',
        size === 'md' ? 'lemari-hangtag--md' : '',
        meta.bgClass,
        meta.textClass,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {label}
    </span>
  );
}
