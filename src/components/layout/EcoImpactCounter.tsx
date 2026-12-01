import { Droplets, Leaf, Shirt } from 'lucide-react';
import { selectCommunityEcoImpact, useLemariStore } from '../../store/useLemariStore';
import { formatNumberID } from '../../utils/format';
import { Card } from '../ui';

export function EcoImpactCounter() {
  const communityBaseline = useLemariStore((s) => s.communityBaseline);
  const transactions = useLemariStore((s) => s.transactions);

  const ecoTotals = selectCommunityEcoImpact({ communityBaseline, transactions });

  return (
    <section
      aria-labelledby="jejak-hijau-heading"
      className="rounded-3xl bg-lemari-wood-tint/55 border border-lemari-oak/20 p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2
            id="jejak-hijau-heading"
            className="font-serif text-lg sm:text-xl font-semibold text-lemari-walnut"
          >
            Jejak Hijau Komunitas Lemari
          </h2>
          <p className="text-xs sm:text-sm text-lemari-walnut/90">
            Estimasi dampak kolektif dari setiap barang <em>preloved</em> yang berpindah
            tangan.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <Card padding="sm" className="flex items-start gap-3.5 border-lemari-oak/15">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-lemari-wood-tint text-lemari-walnut">
            <Shirt className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-lemari-muted">
              Pakaian Diberi Nyawa Kedua
            </p>
            <p className="mt-0.5 font-numeric text-lg sm:text-xl font-bold text-lemari-text">
              {formatNumberID(ecoTotals.itemsSaved)} helai
            </p>
            <p className="mt-0.5 text-[11px] text-lemari-muted leading-snug">
              Total transaksi mindful komunitas Lemari
            </p>
          </div>
        </Card>

        <Card padding="sm" className="flex items-start gap-3.5 border-lemari-oak/15">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-lemari-primary-tint text-lemari-primary">
            <Droplets className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-lemari-muted">
              Estimasi Air Dihemat
            </p>
            <p className="mt-0.5 font-numeric text-lg sm:text-xl font-bold text-lemari-text">
              {formatNumberID(ecoTotals.waterSavedLiters)} liter
            </p>
            <p className="mt-0.5 text-[11px] text-lemari-muted leading-snug">
              Setara pengurangan konsumsi produksi tekstil baru
            </p>
          </div>
        </Card>

        <Card padding="sm" className="flex items-start gap-3.5 border-lemari-oak/15">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-lemari-wood-tint text-lemari-walnut">
            <Leaf className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-lemari-muted">
              Estimasi Emisi Karbon Dicegah
            </p>
            <p className="mt-0.5 font-numeric text-lg sm:text-xl font-bold text-lemari-text">
              ~{formatNumberID(ecoTotals.co2SavedKg)} kg CO
              <sub className="text-[0.7em] font-semibold">2</sub>
            </p>
            <p className="mt-0.5 text-[11px] text-lemari-muted leading-snug">
              Kontribusi nyata melawan limbah fast fashion
            </p>
          </div>
        </Card>
      </div>
    </section>
  );
}
