import { useState } from 'react';
import { FairPriceResult, FairPriceStatus, Product } from '../../types/lemari';
import { formatRupiah } from '../../utils/format';
import { FAIR_PRICE_STATUS_META } from './FairPriceBadge';
import { FairPriceLearnModal } from './FairPriceLearnModal';

interface PriceMeterProps {
  evaluation: FairPriceResult;
  askingPrice: number;
  retailPrice: number;
  audience?: 'buyer' | 'seller';
  productMeta?: Pick<Product, 'title' | 'retailPrice' | 'condition' | 'age' | 'brandTier'>;
}

const ZONES: Array<{ status: FairPriceStatus; widthClass: string }> = [
  { status: 'steal_deal', widthClass: 'w-[25%]' },
  { status: 'fair', widthClass: 'w-[35%]' },
  { status: 'slightly_high', widthClass: 'w-[20%]' },
  { status: 'overpriced', widthClass: 'w-[20%]' },
];

function getMarkerLeftPercent(askingPrice: number, suggestedPrice: number): number {
  if (suggestedPrice <= 0) return 50;
  const ratio = askingPrice / suggestedPrice;
  let percent: number;
  if (ratio <= 0.85) {
    percent = ((Math.max(0.4, ratio) - 0.4) / 0.45) * 25;
  } else if (ratio <= 1.15) {
    percent = 25 + ((ratio - 0.85) / 0.3) * 35;
  } else if (ratio <= 1.3) {
    percent = 60 + ((ratio - 1.15) / 0.15) * 20;
  } else {
    percent = 80 + ((Math.min(1.75, ratio) - 1.3) / 0.45) * 20;
  }
  return Math.max(3, Math.min(97, Math.round(percent * 10) / 10));
}

function getVerdict(evaluation: FairPriceResult, audience: 'buyer' | 'seller'): string {
  const absPct = Math.abs(evaluation.markupPercent);
  const signed = `${evaluation.markupPercent > 0 ? '+' : evaluation.markupPercent < 0 ? '−' : '±'}${absPct}%`;

  if (evaluation.status === 'steal_deal') {
    return audience === 'seller'
      ? `${absPct}% di bawah label wajar — berpeluang cepat laku`
      : `${absPct}% di bawah label wajar`;
  }
  if (evaluation.status === 'fair') {
    return `Masih dalam label wajar (${signed})`;
  }
  return `${signed} di atas label wajar`;
}

export function PriceMeter({
  evaluation,
  askingPrice,
  retailPrice,
  audience = 'buyer',
  productMeta,
}: PriceMeterProps) {
  const [learnOpen, setLearnOpen] = useState(false);

  const markerLeft = getMarkerLeftPercent(askingPrice, evaluation.suggestedPrice);
  const verdict = getVerdict(evaluation, audience);
  const meta = FAIR_PRICE_STATUS_META[evaluation.status];

  return (
    <section aria-label="Label harga wajar" className="space-y-3">
      {/* Hangtag with String + Punched Hole + Tear-Off Stub */}
      <div className="relative pl-6">
        <svg
          className="pointer-events-none absolute left-0 top-1/2 -translate-y-10 w-11 h-11 overflow-visible z-10"
          viewBox="0 0 44 44"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M43 40 C 31 37, 14 26, 2 6" className="text-lemari-text" />
        </svg>

        <div className="lemari-meter-out">
          <div className="lemari-meter-in grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto]">
            <span className="lemari-meter-hole" aria-hidden="true" />

            {/* Left / Main Section */}
            <div className="py-3.5 pr-3.5 pl-8.5 min-w-0">
              <p className="font-display text-xs text-lemari-muted">
                Label harga wajar · #antigorenggoreng
              </p>
              <p className="mt-1 font-numeric text-base sm:text-[17px] font-bold text-lemari-text">
                {formatRupiah(evaluation.minFairPrice)} –{' '}
                {formatRupiah(evaluation.maxFairPrice)}
              </p>

              {/* 4-Zone Bar */}
              <div className="relative mt-3 h-1.5 flex gap-0.5" aria-hidden="true">
                {ZONES.map((z) => {
                  const zoneMeta = FAIR_PRICE_STATUS_META[z.status];
                  const isActive = evaluation.status === z.status;
                  return (
                    <span
                      key={z.status}
                      className={`${z.widthClass} rounded-[2px] ${
                        isActive ? zoneMeta.barClass : zoneMeta.bgClass
                      }`}
                    />
                  );
                })}
                <span
                  style={{ left: `${markerLeft}%` }}
                  className="absolute -top-[5px] w-[3px] h-4 bg-lemari-text rounded-[2px] -translate-x-1/2 ring-2 ring-white transition-all duration-200"
                />
              </div>
            </div>

            {/* Right / Tear-Off Stub */}
            <div
              className={`border-t sm:border-t-0 sm:border-l-[1.5px] border-dashed border-lemari-text px-4 py-3 pl-8.5 sm:pl-4 flex sm:flex-col items-baseline sm:items-start justify-between sm:justify-center gap-1 sm:min-w-[132px] ${meta.bgClass}`}
            >
              <div>
                <span className="font-display text-[11.5px] text-lemari-muted block">
                  Harga jual
                </span>
                <span className="font-numeric text-base sm:text-[17px] font-bold text-lemari-text">
                  {formatRupiah(askingPrice)}
                </span>
              </div>
              <span className={`font-display text-sm ${meta.textClass}`}>
                {meta.shortLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Verdict + Pelajari Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <span className={`font-semibold ${meta.textClass}`}>{verdict}</span>
        <button
          type="button"
          onClick={() => setLearnOpen(true)}
          className="font-semibold text-lemari-text underline underline-offset-4 hover:text-lemari-text-2 cursor-pointer"
        >
          Pelajari hitungannya
        </button>
      </div>

      <FairPriceLearnModal
        isOpen={learnOpen}
        onClose={() => setLearnOpen(false)}
        product={
          productMeta ?? {
            title: 'Estimasi Barang',
            retailPrice,
            condition: 'good',
            age: '1_to_2y',
            brandTier: 'local_mid',
          }
        }
        evaluation={evaluation}
      />
    </section>
  );
}
