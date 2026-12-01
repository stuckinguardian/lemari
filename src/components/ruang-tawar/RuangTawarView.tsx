import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  CheckCircle2,
  Gavel,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { useLemariStore } from '../../store/useLemariStore';
import { RuangTawarMechanism } from '../../types/lemari';
import { isAuctionEnded } from '../../utils/ruangTawar';
import { Button, Card } from '../ui';
import { RuangTawarCard } from './RuangTawarCard';
import { RuangTawarDetail } from './RuangTawarDetail';

export type RuangTawarSubTab = 'all' | 'bid_ask' | 'auction';

interface RuangTawarViewProps {
  initialSubTab?: RuangTawarSubTab;
  justPublishedTitle?: string | null;
  onDismissPublished?: () => void;
  onCreateListing: (mechanism: RuangTawarMechanism) => void;
}

export function RuangTawarView({
  initialSubTab = 'all',
  justPublishedTitle,
  onDismissPublished,
  onCreateListing,
}: RuangTawarViewProps) {
  const ruangTawarItems = useLemariStore((s) => s.ruangTawarItems);
  const finalizeAuction = useLemariStore((s) => s.finalizeAuction);

  const [subTab, setSubTab] = useState<RuangTawarSubTab>(initialSubTab);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  // Finalize any auction whose endsAt has already passed on mount
  useEffect(() => {
    for (const item of ruangTawarItems) {
      if (item.mechanism === 'auction' && !item.auctionEnded && isAuctionEnded(item)) {
        finalizeAuction(item.id);
      }
    }
  }, [ruangTawarItems, finalizeAuction]);

  const selectedItem = selectedItemId
    ? ruangTawarItems.find((item) => item.id === selectedItemId) ?? null
    : null;

  const { activeItems, completedItems, counts } = useMemo(() => {
    const matchesTab = (mechanism: RuangTawarMechanism) =>
      subTab === 'all' || subTab === mechanism;

    const isDone = (item: (typeof ruangTawarItems)[number]) =>
      Boolean(item.isSold) ||
      (item.mechanism === 'auction' && isAuctionEnded(item));

    const active = ruangTawarItems.filter(
      (item) => !isDone(item) && matchesTab(item.mechanism)
    );
    const completed = ruangTawarItems.filter(
      (item) => isDone(item) && matchesTab(item.mechanism)
    );

    const activeAll = ruangTawarItems.filter((item) => !isDone(item));
    return {
      activeItems: active,
      completedItems: completed,
      counts: {
        all: activeAll.length,
        bid_ask: activeAll.filter((i) => i.mechanism === 'bid_ask').length,
        auction: activeAll.filter((i) => i.mechanism === 'auction').length,
      },
    };
  }, [ruangTawarItems, subTab]);

  if (selectedItem) {
    return (
      <RuangTawarDetail
        item={selectedItem}
        onBack={() => setSelectedItemId(null)}
      />
    );
  }

  const tabs: Array<{
    key: RuangTawarSubTab;
    label: string;
    count: number;
    icon: typeof Sparkles;
  }> = [
    { key: 'all', label: 'Semua Kurasi', count: counts.all, icon: Sparkles },
    { key: 'bid_ask', label: 'Bursa Tawar', count: counts.bid_ask, icon: ArrowRightLeft },
    { key: 'auction', label: 'Lelang Singkat', count: counts.auction, icon: Gavel },
  ];

  const handleOpenSell = () => {
    onCreateListing(subTab === 'auction' ? 'auction' : 'bid_ask');
  };

  return (
    <section className="space-y-5 sm:space-y-6">
      {justPublishedTitle ? (
        <div className="rounded-2xl bg-lemari-primary-tint border border-lemari-primary/25 px-4 py-3 flex items-center justify-between gap-3 text-sm text-lemari-primary">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span className="truncate">
              <strong>{justPublishedTitle}</strong> berhasil dipasang di Ruang Tawar!
            </span>
          </div>
          {onDismissPublished ? (
            <button
              type="button"
              onClick={onDismissPublished}
              aria-label="Tutup pemberitahuan"
              className="p-1 rounded-lg hover:bg-lemari-primary/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Compact Dark Walnut Header */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-lemari-walnut to-[#463026] text-white p-5 sm:p-6 border border-lemari-oak/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-xl min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 text-white border border-white/20 leading-none">
              <Gavel className="w-3.5 h-3.5 shrink-0" />
              <span>Ruang Tawar</span>
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
              Bursa Tawar &amp; Lelang
            </h1>
            <p className="text-xs sm:text-sm text-lemari-wood-tint/90 leading-relaxed">
              Pasang tawaran atau ikut lelang untuk barang vintage dan langka. Harga
              ditentukan peminatnya.
            </p>
          </div>

          <Button
            type="button"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={handleOpenSell}
            className="bg-lemari-bg text-lemari-walnut hover:bg-lemari-wood-tint border-transparent font-semibold shrink-0 self-start sm:self-center"
          >
            Pasang Barang
          </Button>
        </div>
      </div>

      {/* Sub-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Mekanisme Ruang Tawar"
          className="flex flex-wrap items-center gap-2"
        >
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(t.key)}
                className={[
                  'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-lemari-walnut text-white border-lemari-walnut shadow-xs'
                    : 'bg-lemari-surface text-lemari-walnut border-lemari-oak/25 hover:bg-lemari-wood-tint/60',
                ].join(' ')}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
                <span
                  className={[
                    'font-numeric text-[11px] px-1.5 py-0.5 rounded-full leading-none',
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-lemari-wood-tint text-lemari-walnut',
                  ].join(' ')}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Items Grid */}
      {activeItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {activeItems.map((item) => (
            <RuangTawarCard
              key={item.id}
              item={item}
              onSelect={(id) => {
                setSelectedItemId(id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onAuctionExpire={(id) => finalizeAuction(id)}
            />
          ))}
        </div>
      ) : (
        <Card padding="lg" className="text-center py-10 border-lemari-oak/25">
          <div className="max-w-sm mx-auto space-y-2.5">
            <h2 className="font-serif text-lg font-semibold text-lemari-text">
              Belum ada item aktif di kategori ini
            </h2>
            <p className="text-sm text-lemari-muted">
              Semua barang kurasi pada tab ini sudah terjual atau lelangnya telah
              berakhir.
            </p>
            {subTab !== 'all' ? (
              <Button variant="secondary" size="sm" onClick={() => setSubTab('all')}>
                Lihat Semua Kurasi
              </Button>
            ) : null}
          </div>
        </Card>
      )}

      {/* Matched / Ended Items Archive */}
      {completedItems.length > 0 ? (
        <div className="space-y-4 pt-2">
          <hr className="border-lemari-oak/20" />
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-lemari-walnut">
              Terjual &amp; Lelang Berakhir
            </h2>
            <span className="font-numeric text-xs text-lemari-muted">
              {completedItems.length} item
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 opacity-90">
            {completedItems.map((item) => (
              <RuangTawarCard
                key={item.id}
                item={item}
                onSelect={(id) => {
                  setSelectedItemId(id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
