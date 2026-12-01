import { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  Droplets,
  Gavel,
  Handshake,
  Leaf,
  MapPin,
  PackageOpen,
  Plus,
  Receipt,
  RotateCcw,
  Shirt,
  ShoppingBag,
  Tag,
} from 'lucide-react';
import {
  selectPersonalEcoImpact,
  useLemariStore,
} from '../../store/useLemariStore';
import { useToastStore } from '../../store/useToastStore';
import { CATEGORY_LABELS } from '../../types/lemari';
import {
  formatNumberID,
  formatRupiah,
  formatShortDateID,
} from '../../utils/format';
import { isAuctionEnded } from '../../utils/ruangTawar';
import { EcoImpactCounter } from '../layout/EcoImpactCounter';
import { CountdownTimer } from '../ruang-tawar/CountdownTimer';
import { Badge, Button, Card, Modal } from '../ui';

interface ProfileViewProps {
  onOpenMarketplaceItem: (productId: string) => void;
  onOpenRuangTawarItem: (itemId: string) => void;
  onNavigateToSell: () => void;
  onNavigateToJelajah: () => void;
  onNavigateToRuangTawar: () => void;
}

type OwnListingRow = {
  id: string;
  kind: 'fixed' | 'bid_ask' | 'auction';
  kindLabel: string;
  title: string;
  brand: string;
  categoryLabel: string;
  size: string;
  imageUrl: string;
  priceLabel: string;
  priceValue: number;
  statusLabel: 'Aktif' | 'Terjual' | 'Lelang Selesai';
  statusVariant: 'fair' | 'walnut' | 'neutral';
  endsAt?: string;
  auctionEnded?: boolean;
};

export function ProfileView({
  onOpenMarketplaceItem,
  onOpenRuangTawarItem,
  onNavigateToSell,
  onNavigateToJelajah,
  onNavigateToRuangTawar,
}: ProfileViewProps) {
  const currentUser = useLemariStore((s) => s.currentUser);
  const items = useLemariStore((s) => s.items);
  const ruangTawarItems = useLemariStore((s) => s.ruangTawarItems);
  const offers = useLemariStore((s) => s.offers);
  const transactions = useLemariStore((s) => s.transactions);
  const resetDemoData = useLemariStore((s) => s.resetDemoData);
  const showToast = useToastStore((s) => s.showToast);

  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [historyTab, setHistoryTab] = useState<'pembelian' | 'penjualan'>(
    'pembelian'
  );

  const personalEco = useMemo(
    () => selectPersonalEcoImpact({ transactions }),
    [transactions]
  );

  const initials = useMemo(() => {
    const parts = currentUser.name.trim().split(/\s+/);
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
  }, [currentUser.name]);

  // 1. User's own listings across all 3 types
  const ownListings = useMemo<OwnListingRow[]>(() => {
    const fixedRows: OwnListingRow[] = items
      .filter((item) => item.seller.id === currentUser.id)
      .map((item) => ({
        id: item.id,
        kind: 'fixed',
        kindLabel: 'Harga Tetap',
        title: item.title,
        brand: item.brand,
        categoryLabel: CATEGORY_LABELS[item.category],
        size: item.size,
        imageUrl: item.imageUrl,
        priceLabel: 'Harga Jual',
        priceValue: item.price,
        statusLabel: item.isSold ? 'Terjual' : 'Aktif',
        statusVariant: item.isSold ? 'walnut' : 'fair',
      }));

    const ruangTawarRows: OwnListingRow[] = ruangTawarItems
      .filter((item) => item.seller.id === currentUser.id)
      .map((item) => {
        if (item.mechanism === 'bid_ask') {
          return {
            id: item.id,
            kind: 'bid_ask',
            kindLabel: 'Bursa Tawar',
            title: item.title,
            brand: item.brand,
            categoryLabel: CATEGORY_LABELS[item.category],
            size: item.size,
            imageUrl: item.imageUrl,
            priceLabel: item.isSold ? 'Harga Match' : 'Ask Terendah',
            priceValue: item.finalPrice ?? item.lowestAsk ?? 0,
            statusLabel: item.isSold ? 'Terjual' : 'Aktif',
            statusVariant: item.isSold ? 'walnut' : 'fair',
          };
        }

        const ended = isAuctionEnded(item);
        return {
          id: item.id,
          kind: 'auction',
          kindLabel: 'Lelang',
          title: item.title,
          brand: item.brand,
          categoryLabel: CATEGORY_LABELS[item.category],
          size: item.size,
          imageUrl: item.imageUrl,
          priceLabel: ended
            ? 'Harga Akhir'
            : item.bids.length > 0
              ? 'Bid Saat Ini'
              : 'Harga Awal',
          priceValue:
            item.finalPrice ?? item.currentBid ?? item.startingPrice ?? 50_000,
          statusLabel: ended
            ? item.isSold
              ? 'Terjual'
              : 'Lelang Selesai'
            : 'Aktif',
          statusVariant: ended ? (item.isSold ? 'walnut' : 'neutral') : 'fair',
          endsAt: item.endsAt,
          auctionEnded: item.auctionEnded,
        };
      });

    return [...ruangTawarRows, ...fixedRows];
  }, [items, ruangTawarItems, currentUser.id]);

  // 2. User's active Ruang Tawar bids (Bursa Tawar + Lelang)
  const userRuangTawarBids = useMemo(() => {
    return ruangTawarItems
      .filter((item) => item.seller.id !== currentUser.id)
      .map((item) => {
        const myBids = item.bids.filter(
          (b) => b.bidderId === currentUser.id || b.bidderName === currentUser.name
        );
        if (myBids.length === 0) return null;

        const myHighest = Math.max(...myBids.map((b) => b.amount));
        const topBid = item.bids[0];
        const isLeading =
          Boolean(topBid) &&
          (topBid.bidderId === currentUser.id ||
            topBid.bidderName === currentUser.name) &&
          topBid.amount === myHighest;
        const auctionEnded =
          item.mechanism === 'auction' && isAuctionEnded(item);

        return {
          item,
          myHighest,
          isLeading,
          auctionEnded,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [ruangTawarItems, currentUser.id, currentUser.name]);

  // 3. User's Tawar Tipis offers (pending)
  const userOffers = useMemo(() => {
    return offers
      .filter(
        (off) =>
          off.buyerId === currentUser.id || off.buyerName === currentUser.name
      )
      .map((off) => ({
        offer: off,
        product: items.find((p) => p.id === off.productId),
      }));
  }, [offers, items, currentUser.id, currentUser.name]);

  const purchaseHistory = useMemo(
    () => transactions.filter((tx) => (tx.role ?? 'buyer') === 'buyer'),
    [transactions]
  );

  const salesHistory = useMemo(
    () => transactions.filter((tx) => tx.role === 'seller'),
    [transactions]
  );

  const visibleHistory =
    historyTab === 'pembelian' ? purchaseHistory : salesHistory;

  const totalBidsAndOffers = userRuangTawarBids.length + userOffers.length;

  const handleConfirmReset = () => {
    resetDemoData();
    setResetModalOpen(false);
    showToast('Data demo berhasil direset ke kondisi awal.', 'success');
  };

  return (
    <section className="space-y-6 sm:space-y-8">
      {/* Profile Header Card */}
      <Card padding="lg" className="border-lemari-oak/25">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-lemari-primary text-white flex items-center justify-center font-serif text-xl sm:text-2xl font-bold shrink-0 shadow-xs">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="brand">Profil &amp; Jejak Hijau</Badge>
                <span className="inline-flex items-center gap-1 text-xs text-lemari-muted">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{currentUser.city}</span>
                </span>
              </div>
              <h1 className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-lemari-text truncate">
                {currentUser.name}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-lemari-muted font-numeric">
                {purchaseHistory.length} dibeli · {salesHistory.length} terjual ·{' '}
                {ownListings.length} barang dipasang · {totalBidsAndOffers} bid/tawaran
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<RotateCcw className="w-4 h-4" />}
            onClick={() => setResetModalOpen(true)}
            className="self-start sm:self-center shrink-0"
          >
            Reset data demo
          </Button>
        </div>
      </Card>

      {/* Personal Eco-Impact (Estimasi) */}
      <section aria-labelledby="jejak-hijau-pribadi-heading" className="space-y-3">
        <div>
          <h2
            id="jejak-hijau-pribadi-heading"
            className="font-serif text-lg sm:text-xl font-semibold text-lemari-text"
          >
            Jejak Hijau Pribadimu (Estimasi)
          </h2>
          <p className="text-xs sm:text-sm text-lemari-muted">
            Angka estimasi dampak lingkungan dari barang <em>preloved</em> yang kamu beli
            di Lemari.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <Card padding="sm" className="flex items-start gap-3.5 border-lemari-oak/20">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-lemari-wood-tint text-lemari-walnut">
              <Shirt className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-lemari-muted">
                Pembelian Preloved (Estimasi)
              </p>
              <p className="mt-0.5 font-numeric text-lg sm:text-xl font-bold text-lemari-text">
                {formatNumberID(personalEco.itemsCount)} barang
              </p>
              <p className="mt-0.5 text-[11px] text-lemari-muted font-numeric">
                Dari {personalEco.boughtCount} pembelianmu di Lemari
              </p>
            </div>
          </Card>

          <Card padding="sm" className="flex items-start gap-3.5 border-lemari-oak/20">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-lemari-primary-tint text-lemari-primary">
              <Droplets className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-lemari-muted">
                Estimasi Air Dihemat
              </p>
              <p className="mt-0.5 font-numeric text-lg sm:text-xl font-bold text-lemari-text">
                ~{formatNumberID(personalEco.waterLiters)} liter
              </p>
              <p className="mt-0.5 text-[11px] text-lemari-muted leading-snug">
                Estimasi berdasarkan kategori barang
              </p>
            </div>
          </Card>

          <Card padding="sm" className="flex items-start gap-3.5 border-lemari-oak/20">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-lemari-wood-tint text-lemari-walnut">
              <Leaf className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-lemari-muted">
                Estimasi Emisi Dicegah
              </p>
              <p className="mt-0.5 font-numeric text-lg sm:text-xl font-bold text-lemari-text">
                ~{formatNumberID(personalEco.co2Kg)} kg CO
                <sub className="text-[0.7em] font-semibold">2</sub>
              </p>
              <p className="mt-0.5 text-[11px] text-lemari-muted leading-snug">
                Estimasi penghematan karbon produksi baru
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* Community Eco-Impact */}
      <EcoImpactCounter />

      <hr className="border-lemari-oak/20" />

      {/* Own Listings Across All 3 Types */}
      <section aria-labelledby="listing-saya-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="listing-saya-heading"
              className="font-serif text-lg sm:text-xl font-semibold text-lemari-text"
            >
              Barang Jualan Saya
            </h2>
            <p className="text-xs sm:text-sm text-lemari-muted">
              Semua barang yang kamu pasang di Jelajah, Bursa Tawar, dan Lelang.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={onNavigateToSell}
          >
            Pasang Barang
          </Button>
        </div>

        {ownListings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {ownListings.map((row) => (
              <Card
                key={`${row.kind}-${row.id}`}
                padding="sm"
                interactive
                onClick={() => {
                  if (row.kind === 'fixed') {
                    onOpenMarketplaceItem(row.id);
                  } else {
                    onOpenRuangTawarItem(row.id);
                  }
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (row.kind === 'fixed') {
                      onOpenMarketplaceItem(row.id);
                    } else {
                      onOpenRuangTawarItem(row.id);
                    }
                  }
                }}
                className="flex items-center gap-3.5 cursor-pointer"
              >
                <div className="w-16 h-20 rounded-xl overflow-hidden bg-lemari-bg border border-lemari-border shrink-0">
                  <img
                    src={row.imageUrl}
                    alt={row.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant={row.kind === 'fixed' ? 'brand' : 'walnut'}
                      size="sm"
                      icon={
                        row.kind === 'fixed' ? (
                          <Tag className="w-3 h-3" />
                        ) : row.kind === 'bid_ask' ? (
                          <ArrowRightLeft className="w-3 h-3" />
                        ) : (
                          <Gavel className="w-3 h-3" />
                        )
                      }
                    >
                      {row.kindLabel}
                    </Badge>
                    <Badge variant={row.statusVariant} size="sm">
                      {row.statusLabel}
                    </Badge>
                  </div>

                  <p className="font-sans text-sm font-semibold text-lemari-text truncate">
                    {row.title}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-lemari-muted truncate">
                      {row.brand} · {row.size}
                    </span>
                    <span className="font-numeric font-bold text-lemari-text shrink-0">
                      {formatRupiah(row.priceValue)}
                    </span>
                  </div>

                  {row.kind === 'auction' && row.endsAt && row.statusLabel === 'Aktif' ? (
                    <div>
                      <CountdownTimer
                        endsAt={row.endsAt}
                        isEnded={row.auctionEnded}
                        variant="badge"
                      />
                    </div>
                  ) : null}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card padding="lg" className="text-center py-10 border-dashed">
            <div className="max-w-sm mx-auto space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-lemari-wood-tint text-lemari-walnut flex items-center justify-center mx-auto">
                <PackageOpen className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-semibold text-lemari-text">
                Belum ada barang yang kamu pasang
              </h3>
              <p className="text-xs sm:text-sm text-lemari-muted">
                Punya pakaian terawat yang jarang dipakai? Mulai jual di Jelajah atau
                pasang koleksi vintage di Ruang Tawar.
              </p>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={onNavigateToSell}
              >
                Jual Barang Pertamamu
              </Button>
            </div>
          </Card>
        )}
      </section>

      {/* Active Bids & Tawar Tipis Offers */}
      <section aria-labelledby="bid-penawaran-heading" className="space-y-4">
        <div>
          <h2
            id="bid-penawaran-heading"
            className="font-serif text-lg sm:text-xl font-semibold text-lemari-text"
          >
            Bid &amp; Penawaran Aktif
          </h2>
          <p className="text-xs sm:text-sm text-lemari-muted">
            Pantau posisi bid kamu di Bursa Tawar &amp; Lelang serta status Tawar Tipis.
          </p>
        </div>

        {totalBidsAndOffers > 0 ? (
          <div className="space-y-3">
            {/* Ruang Tawar Bids */}
            {userRuangTawarBids.map(({ item, myHighest, isLeading, auctionEnded }) => {
              const statusBadge =
                item.mechanism === 'auction'
                  ? auctionEnded
                    ? isLeading && item.isSold
                      ? { label: 'Menang Lelang', variant: 'fair' as const }
                      : { label: 'Lelang Berakhir', variant: 'neutral' as const }
                    : isLeading
                      ? { label: 'Memimpin', variant: 'fair' as const }
                      : { label: 'Terkalahkan', variant: 'warning' as const }
                  : item.isSold
                    ? item.winnerName === currentUser.name
                      ? { label: 'Match Terbeli', variant: 'fair' as const }
                      : { label: 'Sudah Terjual', variant: 'neutral' as const }
                    : isLeading
                      ? { label: 'Bid Tertinggi', variant: 'fair' as const }
                      : { label: 'Terkalahkan', variant: 'warning' as const };

              return (
                <Card
                  key={`bid-${item.id}`}
                  padding="sm"
                  interactive
                  onClick={() => onOpenRuangTawarItem(item.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenRuangTawarItem(item.id);
                    }
                  }}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-lemari-bg border border-lemari-border shrink-0">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="walnut"
                          size="sm"
                          icon={
                            item.mechanism === 'auction' ? (
                              <Gavel className="w-3 h-3" />
                            ) : (
                              <ArrowRightLeft className="w-3 h-3" />
                            )
                          }
                        >
                          {item.mechanism === 'auction' ? 'Lelang' : 'Bursa Tawar'}
                        </Badge>
                        <Badge variant={statusBadge.variant} size="sm">
                          {statusBadge.label}
                        </Badge>
                      </div>
                      <p className="text-sm font-semibold text-lemari-text truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-lemari-muted font-numeric">
                        Bid kamu: <strong className="text-lemari-text">{formatRupiah(myHighest)}</strong> ·{' '}
                        {item.mechanism === 'auction' ? (
                          <>
                            Tertinggi saat ini:{' '}
                            <strong className="text-lemari-text">
                              {formatRupiah(item.currentBid ?? myHighest)}
                            </strong>
                          </>
                        ) : (
                          <>
                            Ask: <strong className="text-lemari-text">{item.lowestAsk ? formatRupiah(item.lowestAsk) : '-'}</strong>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {item.mechanism === 'auction' && item.endsAt ? (
                    <div className="self-start sm:self-center shrink-0">
                      <CountdownTimer
                        endsAt={item.endsAt}
                        isEnded={auctionEnded}
                        variant="badge"
                      />
                    </div>
                  ) : null}
                </Card>
              );
            })}

            {/* Tawar Tipis Offers */}
            {userOffers.map(({ offer, product }) => (
              <Card
                key={offer.id}
                padding="sm"
                interactive={Boolean(product)}
                onClick={() => {
                  if (product) onOpenMarketplaceItem(product.id);
                }}
                role={product ? 'button' : undefined}
                tabIndex={product ? 0 : undefined}
                onKeyDown={(e) => {
                  if (product && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onOpenMarketplaceItem(product.id);
                  }
                }}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  product ? 'cursor-pointer' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {product ? (
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-lemari-bg border border-lemari-border shrink-0">
                      <img
                        src={product.imageUrl}
                        alt={offer.productTitle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant="brand"
                        size="sm"
                        icon={<Handshake className="w-3 h-3" />}
                      >
                        Tawar Tipis
                      </Badge>
                      <Badge variant="warning" size="sm">
                        Menunggu Penjual
                      </Badge>
                    </div>
                    <p className="text-sm font-semibold text-lemari-text truncate">
                      {offer.productTitle}
                    </p>
                    <p className="text-xs text-lemari-muted font-numeric">
                      Penawaran kamu:{' '}
                      <strong className="text-lemari-text">
                        {formatRupiah(offer.offerAmount)}
                      </strong>{' '}
                      (dari {formatRupiah(offer.originalPrice)})
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card padding="lg" className="text-center py-10 border-dashed">
            <div className="max-w-sm mx-auto space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-lemari-primary-tint text-lemari-primary flex items-center justify-center mx-auto">
                <Gavel className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-semibold text-lemari-text">
                Belum ada bid atau penawaran aktif
              </h3>
              <p className="text-xs sm:text-sm text-lemari-muted">
                Coba ajukan Tawar Tipis di katalog Jelajah atau pasang bid untuk
                barang kurasi di Ruang Tawar.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<ShoppingBag className="w-4 h-4" />}
                  onClick={onNavigateToJelajah}
                >
                  Jelajah Katalog
                </Button>
                <Button
                  variant="accent"
                  size="sm"
                  leftIcon={<Gavel className="w-4 h-4" />}
                  onClick={onNavigateToRuangTawar}
                >
                  Buka Ruang Tawar
                </Button>
              </div>
            </div>
          </Card>
        )}
      </section>

      {/* Riwayat Pembelian & Penjualan */}
      <section aria-labelledby="riwayat-transaksi-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2
              id="riwayat-transaksi-heading"
              className="font-serif text-lg sm:text-xl font-semibold text-lemari-text"
            >
              Riwayat Transaksi
            </h2>
            <p className="text-xs sm:text-sm text-lemari-muted">
              Catatan pembelian dan penjualanmu di Jelajah maupun Ruang Tawar.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter riwayat transaksi"
            className="inline-flex items-center gap-1.5 bg-lemari-surface border border-lemari-border rounded-xl p-1 self-start sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={historyTab === 'pembelian'}
              onClick={() => setHistoryTab('pembelian')}
              className={[
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer',
                historyTab === 'pembelian'
                  ? 'bg-lemari-primary text-white shadow-xs'
                  : 'text-lemari-muted hover:text-lemari-text hover:bg-lemari-wood-tint/40',
              ].join(' ')}
            >
              <span>Pembelian</span>
              <span
                className={[
                  'font-numeric text-[11px] px-1.5 py-0.5 rounded-full leading-none',
                  historyTab === 'pembelian'
                    ? 'bg-white/20 text-white'
                    : 'bg-lemari-bg text-lemari-text',
                ].join(' ')}
              >
                {purchaseHistory.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={historyTab === 'penjualan'}
              onClick={() => setHistoryTab('penjualan')}
              className={[
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer',
                historyTab === 'penjualan'
                  ? 'bg-lemari-walnut text-white shadow-xs'
                  : 'text-lemari-muted hover:text-lemari-text hover:bg-lemari-wood-tint/40',
              ].join(' ')}
            >
              <span>Penjualan</span>
              <span
                className={[
                  'font-numeric text-[11px] px-1.5 py-0.5 rounded-full leading-none',
                  historyTab === 'penjualan'
                    ? 'bg-white/20 text-white'
                    : 'bg-lemari-bg text-lemari-text',
                ].join(' ')}
              >
                {salesHistory.length}
              </span>
            </button>
          </div>
        </div>

        {visibleHistory.length > 0 ? (
          <div className="space-y-3">
            {visibleHistory.map((tx) => {
              const marketplaceMatch =
                tx.source === 'marketplace'
                  ? items.find((p) => p.id === tx.itemId)
                  : undefined;
              const ruangTawarMatch =
                tx.source === 'ruang-tawar'
                  ? ruangTawarItems.find((r) => r.id === tx.itemId)
                  : undefined;
              const canOpenDetail = Boolean(marketplaceMatch || ruangTawarMatch);
              const photo =
                tx.imageUrl ??
                marketplaceMatch?.imageUrl ??
                ruangTawarMatch?.imageUrl;
              const sourceLabel =
                tx.sourceType ??
                (tx.source === 'marketplace' ? 'Beli Langsung' : 'Bursa Tawar');
              const sourceVariant =
                sourceLabel === 'Beli Langsung'
                  ? 'brand'
                  : sourceLabel === 'Lelang'
                    ? 'terracotta'
                    : 'walnut';

              const handleOpen = () => {
                if (marketplaceMatch) {
                  onOpenMarketplaceItem(marketplaceMatch.id);
                } else if (ruangTawarMatch) {
                  onOpenRuangTawarItem(ruangTawarMatch.id);
                }
              };

              return (
                <Card
                  key={tx.id}
                  padding="sm"
                  interactive={canOpenDetail}
                  onClick={canOpenDetail ? handleOpen : undefined}
                  role={canOpenDetail ? 'button' : undefined}
                  tabIndex={canOpenDetail ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (canOpenDetail && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      handleOpen();
                    }
                  }}
                  className={`flex items-center gap-3.5 ${
                    canOpenDetail ? 'cursor-pointer' : ''
                  }`}
                >
                  <div className="w-14 h-16 rounded-xl overflow-hidden bg-lemari-bg border border-lemari-border shrink-0 flex items-center justify-center">
                    {photo ? (
                      <img
                        src={photo}
                        alt={tx.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Shirt className="w-6 h-6 text-lemari-muted/60" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={sourceVariant} size="sm">
                        {sourceLabel}
                      </Badge>
                      <span className="font-numeric text-[11px] text-lemari-muted">
                        {formatShortDateID(tx.createdAt)}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-lemari-text truncate">
                      {tx.title}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-lemari-muted truncate">{tx.brand}</span>
                      <span className="font-numeric font-bold text-lemari-text shrink-0">
                        {formatRupiah(tx.amount)}
                      </span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card padding="lg" className="text-center py-10 border-dashed">
            <div className="max-w-sm mx-auto space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-lemari-wood-tint text-lemari-walnut flex items-center justify-center mx-auto">
                <Receipt className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-lg font-semibold text-lemari-text">
                {historyTab === 'pembelian'
                  ? 'Belum ada riwayat pembelian'
                  : 'Belum ada riwayat penjualan'}
              </h3>
              <p className="text-xs sm:text-sm text-lemari-muted">
                {historyTab === 'pembelian'
                  ? 'Barang yang kamu beli lewat Beli Langsung, Beli di Harga Ask, atau menang lelang akan tercatat di sini.'
                  : 'Barang milikmu yang terjual di Jelajah, Bursa Tawar, atau Lelang akan muncul di sini.'}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={
                  historyTab === 'pembelian'
                    ? onNavigateToJelajah
                    : onNavigateToSell
                }
              >
                {historyTab === 'pembelian' ? 'Jelajah Katalog' : 'Pasang Barang'}
              </Button>
            </div>
          </Card>
        )}
      </section>

      {/* Reset Demo Data Confirmation Modal */}
      <Modal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset Data Demo?"
        description="Tindakan ini menghapus semua perubahan sesi demo di browser kamu."
        footer={
          <>
            <Button variant="ghost" onClick={() => setResetModalOpen(false)}>
              Batal
            </Button>
            <Button variant="accent" onClick={handleConfirmReset}>
              Ya, Reset Data Demo
            </Button>
          </>
        }
      >
        <p className="text-sm text-lemari-text leading-relaxed">
          Seluruh barang yang baru diunggah, bid di Ruang Tawar, penawaran Tawar
          Tipis, dan transaksi demo akan dihapus dari{' '}
          <code className="text-xs bg-lemari-bg px-1.5 py-0.5 rounded border border-lemari-border">
            localStorage
          </code>{' '}
          lalu dikembalikan ke data awal Lemari.
        </p>
      </Modal>
    </section>
  );
}
