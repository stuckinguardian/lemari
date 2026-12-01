import { FairPriceResult } from '../../types/lemari';
import { formatRupiah } from '../../utils/format';
import { FairPriceBadge } from './FairPriceBadge';

interface PriceMeterProps {
  evaluation: FairPriceResult;
  askingPrice: number;
  retailPrice: number;
  audience?: 'buyer' | 'seller';
}

function getMarkerLeftPercent(askingPrice: number, suggestedPrice: number): number {
  if (suggestedPrice <= 0) return 50;
  const ratio = askingPrice / suggestedPrice;
  // Map 4 continuous zones across 0-100%:
  // [0..25%] -> ratio 0.40..0.85 (Steal Deal)
  // [25..60%] -> ratio 0.85..1.15 (Harga Wajar Verified)
  // [60..80%] -> ratio 1.15..1.30 (Agak Tinggi)
  // [80..100%] -> ratio 1.30..1.75 (Indikasi Harga Gorengan)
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

function getFeedbackMessage(
  evaluation: FairPriceResult,
  audience: 'buyer' | 'seller'
): string {
  const { status, markupPercent } = evaluation;
  if (status === 'steal_deal') {
    return audience === 'seller'
      ? 'Hargamu sangat ramah di bawah batas bawah rentang wajar. Barang berpeluang cepat laku sebagai Steal Deal!'
      : 'Harga jauh lebih ramah dibanding estimasi wajarnya—kesempatan Steal Deal yang langka.';
  }
  if (status === 'fair') {
    return audience === 'seller'
      ? 'Harga jualmu masuk rentang rekomendasi Lemari (±15%) dan berhak mendapat badge Harga Wajar Verified.'
      : 'Harga jual berada dalam rentang wajar (±15%) sesuai kondisi, usia, dan tier brand barang.';
  }
  if (status === 'slightly_high') {
    return audience === 'seller'
      ? `Harga sekitar +${markupPercent}% di atas estimasi tengah. Menurunkan sedikit ke rentang hijau dapat meningkatkan kepercayaan pembeli.`
      : `Harga sekitar +${markupPercent}% di atas estimasi wajar. Kamu masih bisa mencoba fitur Tawar Tipis (maks. -15%).`;
  }
  return audience === 'seller'
    ? `Peringatan halus #antigorenggoreng: harga +${markupPercent}% di atas rekomendasi. Pertimbangkan memakai Harga Rekomendasi agar tetap selaras etos Lemari.`
    : `Terdeteksi +${markupPercent}% di atas estimasi harga wajar (#antigorenggoreng). Pembeli diimbau mempertimbangkan kembali sebelum membeli.`;
}

export function PriceMeter({
  evaluation,
  askingPrice,
  retailPrice,
  audience = 'buyer',
}: PriceMeterProps) {
  const markerLeft = getMarkerLeftPercent(askingPrice, evaluation.suggestedPrice);
  const feedback = getFeedbackMessage(evaluation, audience);

  const markerRingClass =
    evaluation.color === 'green'
      ? 'border-lemari-primary bg-white'
      : evaluation.color === 'yellow'
        ? 'border-[#C67D1A] bg-white'
        : 'border-lemari-accent bg-white';

  return (
    <div className="rounded-2xl bg-lemari-bg border border-lemari-border p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-lemari-muted">
            Transparansi Harga (#antigorenggoreng)
          </p>
          <p className="text-sm font-semibold text-lemari-text mt-0.5 font-numeric">
            Harga Jual: {formatRupiah(askingPrice)}
          </p>
        </div>
        <FairPriceBadge evaluation={evaluation} size="md" />
      </div>

      {/* 4-segment Price Meter bar */}
      <div className="space-y-1.5">
        <div className="relative pt-2 pb-1">
          <div className="h-2.5 w-full rounded-full overflow-hidden flex gap-0.5 bg-lemari-border">
            <div className="w-[25%] bg-[#5B8A72]" title="Steal Deal (<85%)" />
            <div className="w-[35%] bg-lemari-primary" title="Harga Wajar (85%-115%)" />
            <div className="w-[20%] bg-[#E0A44A]" title="Agak Tinggi (>115%-130%)" />
            <div className="w-[20%] bg-lemari-accent" title="Indikasi Harga Gorengan (>130%)" />
          </div>
          <span
            style={{ left: `${markerLeft}%` }}
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-[3px] shadow-sm transition-all duration-200 ${markerRingClass}`}
            aria-hidden="true"
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-lemari-muted gap-2">
          <span>Steal Deal</span>
          <span className="font-numeric text-center">
            Wajar ({formatRupiah(evaluation.minFairPrice)} –{' '}
            {formatRupiah(evaluation.maxFairPrice)})
          </span>
          <span>Gorengan</span>
        </div>
      </div>

      {/* Comparison Details */}
      <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
        <div className="rounded-xl bg-lemari-surface border border-lemari-border px-3 py-2">
          <span className="text-lemari-muted block">Estimasi Harga Ritel Baru</span>
          <span className="font-semibold text-lemari-text font-numeric">
            {formatRupiah(retailPrice)}
          </span>
        </div>
        <div className="rounded-xl bg-lemari-surface border border-lemari-border px-3 py-2">
          <span className="text-lemari-muted block">Rekomendasi Tengah Lemari</span>
          <span className="font-semibold text-lemari-primary font-numeric">
            {formatRupiah(evaluation.suggestedPrice)}
          </span>
        </div>
      </div>

      <p className="text-xs text-lemari-muted leading-relaxed">{feedback}</p>
    </div>
  );
}
