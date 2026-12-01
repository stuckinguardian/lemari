import { ArrowRight, Gavel, Plus, ShieldCheck } from 'lucide-react';
import { Badge, Button } from '../ui';

interface MindfulBannerProps {
  onSellClick: () => void;
  onRuangTawarClick: () => void;
}

export function MindfulBanner({
  onSellClick,
  onRuangTawarClick,
}: MindfulBannerProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-lemari-surface border border-lemari-border p-6 sm:p-8 lg:p-10">
      <div
        className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-lemari-primary-tint/70 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 right-24 w-56 h-56 rounded-full bg-lemari-accent-tint/70 blur-2xl"
        aria-hidden="true"
      />

      <div className="relative max-w-2xl">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <Badge variant="brand" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
            Mindful Preloved Fashion
          </Badge>
          <Badge variant="terracotta">#antigorenggoreng</Badge>
        </div>

        <h1 className="font-serif text-2xl sm:text-4xl font-bold text-lemari-text leading-tight tracking-tight">
          Nyawa Kedua untuk Pakaianmu, dengan Harga yang Masuk Akal.
        </h1>

        <p className="mt-3 text-sm sm:text-base text-lemari-muted leading-relaxed">
          Lemari menjaga ekosistem <em>preloved</em> tetap sehat dan transparan lewat{' '}
          <span className="font-medium text-lemari-text">Fair Price Engine</span>—tanpa
          markup berlebihan. Temukan barang terawat beserta ceritanya, atau beri lemari
          kamu ruang bernapas baru.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={onSellClick}
          >
            Mulai Jual Barang
          </Button>
          <Button
            variant="outline"
            size="md"
            leftIcon={<Gavel className="w-4 h-4 text-lemari-accent" />}
            rightIcon={<ArrowRight className="w-4 h-4" />}
            onClick={onRuangTawarClick}
          >
            Intip Ruang Tawar
          </Button>
        </div>
      </div>
    </section>
  );
}
