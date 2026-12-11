import {
  AGE_LABELS,
  BRAND_TIER_LABELS,
  CONDITION_LABELS,
  FairPriceResult,
  FairPriceStatus,
  Product,
} from '../../types/lemari';
import {
  AGE_MULTIPLIERS,
  BRAND_TIER_MULTIPLIERS,
  CONDITION_MULTIPLIERS,
} from '../../utils/fairPriceEngine';
import { formatRupiah } from '../../utils/format';
import { Modal } from '../ui';
import { FAIR_PRICE_STATUS_META, FairPriceBadge } from './FairPriceBadge';

interface FairPriceLearnModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Pick<Product, 'title' | 'retailPrice' | 'condition' | 'age' | 'brandTier'>;
  evaluation?: FairPriceResult;
}

const ALL_STATUSES: FairPriceStatus[] = [
  'steal_deal',
  'fair',
  'slightly_high',
  'overpriced',
];

function formatMultiplier(val: number): string {
  return val.toFixed(2).replace('.', ',');
}

export function FairPriceLearnModal({
  isOpen,
  onClose,
  product,
  evaluation,
}: FairPriceLearnModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cara label harga dihitung"
      description={
        product
          ? `Rincian estimasi untuk ${product.title}`
          : 'Rumus transparansi harga Lemari (#antigorenggoreng)'
      }
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        {product && evaluation ? (
          <div className="divide-y divide-lemari-border text-sm">
            <div className="flex items-center justify-between gap-4 py-2">
              <span className="text-lemari-text-2">Harga ritel baru</span>
              <span className="font-numeric font-medium text-lemari-text shrink-0">
                {formatRupiah(product.retailPrice)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 py-2">
              <span className="text-lemari-text-2">
                × Kondisi · {CONDITION_LABELS[product.condition]}
              </span>
              <span className="font-numeric text-lemari-text shrink-0">
                {formatMultiplier(CONDITION_MULTIPLIERS[product.condition])}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 py-2">
              <span className="text-lemari-text-2">
                × Usia · {AGE_LABELS[product.age]}
              </span>
              <span className="font-numeric text-lemari-text shrink-0">
                {formatMultiplier(AGE_MULTIPLIERS[product.age])}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 py-2">
              <span className="text-lemari-text-2">
                × Tier brand · {BRAND_TIER_LABELS[product.brandTier]}
              </span>
              <span className="font-numeric text-lemari-text shrink-0">
                {formatMultiplier(BRAND_TIER_MULTIPLIERS[product.brandTier])}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 pt-2.5 font-bold text-lemari-text">
              <span>= Estimasi wajar (±15%)</span>
              <span className="font-numeric shrink-0">{formatRupiah(evaluation.suggestedPrice)}</span>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-lemari-soft border border-lemari-border p-3.5 text-sm text-lemari-text-2 leading-relaxed">
            <p className="font-semibold text-lemari-text mb-1">
              Harga Ritel × Kondisi × Usia × Tier Brand
            </p>
            <p>
              Rentang harga wajar berada di <span className="font-numeric font-semibold">±15%</span>{' '}
              dari hasil estimasi. Harga di atas <span className="font-numeric font-semibold">+30%</span>{' '}
              ditandai sebagai indikasi gorengan.
            </p>
          </div>
        )}

        <div className="space-y-2 pt-1">
          <p className="text-xs font-bold uppercase tracking-wider text-lemari-muted">
            Arti Status Label
          </p>
          <div className="divide-y divide-lemari-border">
            {ALL_STATUSES.map((status) => {
              const meta = FAIR_PRICE_STATUS_META[status];
              return (
                <div
                  key={status}
                  className="flex items-center justify-between gap-3 py-2 text-xs sm:text-sm"
                >
                  <FairPriceBadge status={status} compact size="sm" />
                  <span className="font-numeric text-lemari-muted text-right">
                    {meta.rangeLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
