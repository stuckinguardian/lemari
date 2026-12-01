import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRightLeft,
  CheckCircle2,
  Gavel,
  Handshake,
  Leaf,
  MapPin,
  Quote,
  Shirt,
  ShoppingBag,
  Star,
  Trophy,
} from 'lucide-react';
import { useLemariStore } from '../../store/useLemariStore';
import {
  CATEGORY_LABELS,
  CONDITION_LABELS,
  RuangTawarItem,
} from '../../types/lemari';
import { calculateEcoImpact } from '../../utils/fairPriceEngine';
import { formatNumberID, formatRupiah } from '../../utils/format';
import {
  getMinimumNextAuctionBid,
  isAuctionEnded,
} from '../../utils/ruangTawar';
import { Badge, Button, Card, Modal } from '../ui';
import { CountdownTimer } from './CountdownTimer';

interface RuangTawarDetailProps {
  item: RuangTawarItem;
  onBack: () => void;
}

export function RuangTawarDetail({ item, onBack }: RuangTawarDetailProps) {
  const currentUser = useLemariStore((s) => s.currentUser);
  const placeBid = useLemariStore((s) => s.placeBid);
  const acceptHighestBid = useLemariStore((s) => s.acceptHighestBid);
  const buyAtAsk = useLemariStore((s) => s.buyAtAsk);
  const finalizeAuction = useLemariStore((s) => s.finalizeAuction);

  const isOwnListing = item.seller.id === currentUser.id;

  const [imgFailed, setImgFailed] = useState(false);
  const [bidInput, setBidInput] = useState<string>(() => {
    if (item.mechanism === 'auction') {
      return String(getMinimumNextAuctionBid(item));
    }
    const base = item.highestBid ?? 0;
    const suggested = item.lowestAsk
      ? Math.min(item.lowestAsk - 10_000, base + 50_000)
      : base + 50_000;
    return String(Math.max(10_000, suggested));
  });
  const [bidError, setBidError] = useState<string | null>(null);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);

  const [askModalOpen, setAskModalOpen] = useState(false);
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);

  const auctionEnded =
    item.mechanism === 'auction' && isAuctionEnded(item);
  const ecoImpact = calculateEcoImpact(item.category);

  // Sync auction minimum bid suggestion when currentBid changes
  useEffect(() => {
    if (item.mechanism === 'auction') {
      setBidInput(String(getMinimumNextAuctionBid(item)));
    }
  }, [item.mechanism, item.currentBid, item.bids.length, item.minIncrement, item.startingPrice]);

  // Ensure an already-expired auction finalizes cleanly on detail view
  useEffect(() => {
    if (item.mechanism === 'auction' && !item.auctionEnded && isAuctionEnded(item)) {
      finalizeAuction(item.id);
    }
  }, [item.id, item.mechanism, item.auctionEnded, finalizeAuction]);

  const handleSubmitBid = (e: React.FormEvent) => {
    e.preventDefault();
    setBidError(null);
    setInlineNotice(null);

    const parsed = Number(bidInput.replace(/\D/g, ''));
    const res = placeBid(item.id, parsed);
    if (!res.ok) {
      setBidError(res.error ?? 'Penawaran bid tidak valid.');
      return;
    }

    setInlineNotice(
      `Bid sebesar ${formatRupiah(parsed)} berhasil dipasang dan tersimpan!`
    );
  };

  const handleQuickAuctionBid = (increment: number) => {
    setBidError(null);
    setInlineNotice(null);
    const base =
      item.bids.length > 0 && item.currentBid !== undefined
        ? item.currentBid
        : (item.startingPrice ?? 50_000) - (item.minIncrement ?? 10_000);
    const nextAmount = base + increment;
    const res = placeBid(item.id, nextAmount);
    if (!res.ok) {
      setBidError(res.error ?? 'Gagal memasang bid.');
      return;
    }
    setInlineNotice(
      `Bid cepat ${formatRupiah(nextAmount)} berhasil dipasang!`
    );
  };

  const handleConfirmBuyAtAsk = () => {
    setBidError(null);
    const tx = buyAtAsk(item.id);
    setAskModalOpen(false);
    if (tx) {
      setInlineNotice(
        `Instant match! Kamu membeli barang ini di harga Ask ${formatRupiah(tx.amount)}.`
      );
    }
  };

  const handleConfirmAcceptHighestBid = () => {
    setBidError(null);
    const tx = acceptHighestBid(item.id);
    setAcceptModalOpen(false);
    if (tx) {
      setInlineNotice(
        `Penawaran tertinggi ${formatRupiah(tx.amount)} diterima! Transaksi tercatat.`
      );
    }
  };

  const minAuctionBid = getMinimumNextAuctionBid(item);
  const minIncrement = item.minIncrement ?? 10_000;

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-lemari-walnut hover:text-lemari-text transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Ruang Tawar</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Photo + Story + Jejak Hijau */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-lemari-wood-tint/50 border border-lemari-oak/25">
            {!imgFailed && item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.title}
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-lemari-walnut/60 gap-2">
                <Shirt className="w-12 h-12 opacity-50" />
                <span className="text-sm">{item.brand}</span>
              </div>
            )}

            {(item.isSold || auctionEnded) ? (
              <div className="absolute inset-0 bg-lemari-walnut/60 flex items-center justify-center p-4">
                <Badge variant="overlay" size="md" className="uppercase tracking-wide font-semibold px-4 py-1.5 text-sm">
                  {item.mechanism === 'auction' && !item.isSold
                    ? 'Lelang Berakhir'
                    : 'Terjual / Match'}
                </Badge>
              </div>
            ) : null}
          </div>

          {/* Cerita Barang + Seller */}
          <Card padding="md" className="space-y-4 border-lemari-oak/20">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-lemari-wood-tint text-lemari-walnut flex items-center justify-center shrink-0">
                <Quote className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h2 className="font-serif text-lg font-semibold text-lemari-text">
                  Cerita Barang Kurasi
                </h2>
                <p className="text-sm text-lemari-text/90 italic leading-relaxed">
                  &ldquo;{item.story}&rdquo;
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-lemari-oak/20 flex flex-wrap items-center justify-between gap-2 text-xs text-lemari-muted">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-lemari-text">
                  {item.seller.name}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {item.seller.city}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-medium text-lemari-text font-numeric">
                <Star className="w-3.5 h-3.5 text-lemari-accent fill-lemari-accent" />
                {item.seller.rating.toFixed(1)}
              </span>
            </div>
          </Card>
        </div>

        {/* Right: Mechanism Interactive Panel */}
        <div className="lg:col-span-7 space-y-5">
          <Card padding="lg" className="space-y-5 border-lemari-oak/25">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {item.mechanism === 'bid_ask' ? (
                  <Badge
                    variant="walnut"
                    icon={<ArrowRightLeft className="w-3.5 h-3.5" />}
                  >
                    Bursa Tawar · Bid/Ask
                  </Badge>
                ) : (
                  <Badge
                    variant="terracotta"
                    icon={<Gavel className="w-3.5 h-3.5" />}
                  >
                    Lelang Singkat
                  </Badge>
                )}
                <Badge variant="neutral">{item.brand}</Badge>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-lemari-text leading-tight">
                {item.title}
              </h1>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl bg-lemari-bg border border-lemari-border p-2.5">
                <span className="text-lemari-muted block">Kategori</span>
                <span className="font-semibold text-lemari-text">
                  {CATEGORY_LABELS[item.category]}
                </span>
              </div>
              <div className="rounded-xl bg-lemari-bg border border-lemari-border p-2.5">
                <span className="text-lemari-muted block">Ukuran</span>
                <span className="font-semibold text-lemari-text">{item.size}</span>
              </div>
              <div className="rounded-xl bg-lemari-bg border border-lemari-border p-2.5">
                <span className="text-lemari-muted block">Kondisi</span>
                <span className="font-semibold text-lemari-text">
                  {CONDITION_LABELS[item.condition]}
                </span>
              </div>
            </div>

            {/* Jejak Hijau Micro-Badge */}
            <div className="rounded-2xl bg-lemari-wood-tint/60 border border-lemari-oak/20 px-4 py-3 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-lemari-walnut text-white flex items-center justify-center shrink-0 mt-0.5">
                <Leaf className="w-4 h-4" />
              </div>
              <div className="text-xs sm:text-sm text-lemari-text leading-relaxed">
                <span className="font-semibold text-lemari-walnut block">
                  Jejak Hijau Barang Ini
                </span>
                Dengan menyelamatkan barang ini, kamu menghemat ~
                <strong className="font-numeric">
                  {formatNumberID(ecoImpact.waterLiters)} liter
                </strong>{' '}
                air &amp; ~
                <strong className="font-numeric">
                  {formatNumberID(ecoImpact.co2Kg)} kg
                </strong>{' '}
                CO<sub className="text-[0.7em]">2</sub>.
              </div>
            </div>

            {/* Inline Confirmation Message */}
            {inlineNotice ? (
              <div className="rounded-xl bg-lemari-primary-tint border border-lemari-primary/25 p-3.5 flex items-center gap-2.5 text-xs sm:text-sm text-lemari-primary font-medium">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{inlineNotice}</span>
              </div>
            ) : null}

            {/* Mechanism 1: Bursa Tawar (StockX-style Bid/Ask) */}
            {item.mechanism === 'bid_ask' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-lemari-bg border border-lemari-border p-4">
                    <span className="text-xs font-medium text-lemari-muted block">
                      Ask Terendah (Harga Jual Penjual)
                    </span>
                    <span className="mt-1 font-numeric text-xl sm:text-2xl font-bold text-lemari-text block">
                      {item.lowestAsk ? formatRupiah(item.lowestAsk) : '-'}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-lemari-accent-tint/70 border border-lemari-accent/25 p-4">
                    <span className="text-xs font-medium text-lemari-walnut block">
                      Bid Tertinggi (Penawaran Pembeli)
                    </span>
                    <span className="mt-1 font-numeric text-xl sm:text-2xl font-bold text-lemari-accent block">
                      {item.highestBid ? formatRupiah(item.highestBid) : 'Belum ada bid'}
                    </span>
                  </div>
                </div>

                {item.isSold ? (
                  <div className="rounded-2xl bg-lemari-wood-tint/70 border border-lemari-oak/30 p-4 space-y-1">
                    <p className="text-sm font-semibold text-lemari-walnut flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-lemari-accent" />
                      <span>
                        {item.matchedType === 'ask_bought'
                          ? 'Terjual Instan di Harga Ask'
                          : 'Bid Tertinggi Diterima Penjual'}
                      </span>
                    </p>
                    <p className="text-xs text-lemari-text font-numeric">
                      Pembeli: <strong>{item.winnerName ?? '-'}</strong> · Harga Akhir:{' '}
                      <strong>
                        {item.finalPrice ? formatRupiah(item.finalPrice) : '-'}
                      </strong>
                    </p>
                  </div>
                ) : isOwnListing ? (
                  <div className="rounded-2xl bg-lemari-wood-tint/60 border border-lemari-oak/25 p-4 space-y-3">
                    <p className="text-xs sm:text-sm text-lemari-walnut font-medium">
                      Ini adalah barang milikmu. Kamu tidak bisa memasang bid atau membeli
                      barang sendiri.
                    </p>
                    {item.highestBid ? (
                      <Button
                        variant="primary"
                        size="md"
                        fullWidth
                        leftIcon={<Handshake className="w-4 h-4" />}
                        onClick={() => setAcceptModalOpen(true)}
                      >
                        Terima Bid Tertinggi ({formatRupiah(item.highestBid)})
                      </Button>
                    ) : (
                      <p className="text-xs text-lemari-muted">
                        Menunggu penawaran pertama dari pembeli.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Buyer Bid Form */}
                    <form
                      onSubmit={handleSubmitBid}
                      className="rounded-2xl bg-lemari-bg border border-lemari-border p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="bursa-bid-input"
                          className="text-xs sm:text-sm font-semibold text-lemari-text"
                        >
                          Pasang Harga Bid Kamu (Buy Price)
                        </label>
                        {item.lowestAsk ? (
                          <span className="text-[11px] text-lemari-muted font-numeric">
                            Maks. di bawah {formatRupiah(item.lowestAsk)}
                          </span>
                        ) : null}
                      </div>

                      {item.lowestAsk ? (
                        <div className="flex flex-wrap gap-2">
                          {[25_000, 50_000, 100_000]
                            .map((step) => (item.highestBid ?? 0) + step)
                            .filter((val) => val < item.lowestAsk!)
                            .map((val) => (
                              <button
                                key={val}
                                type="button"
                                onClick={() => {
                                  setBidError(null);
                                  setBidInput(String(val));
                                }}
                                className="px-2.5 py-1 rounded-lg border border-lemari-border bg-lemari-surface hover:border-lemari-oak text-xs font-numeric font-medium text-lemari-text cursor-pointer"
                              >
                                {formatRupiah(val)}
                              </button>
                            ))}
                        </div>
                      ) : null}

                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          id="bursa-bid-input"
                          type="number"
                          inputMode="numeric"
                          min={1}
                          value={bidInput}
                          onChange={(e) => {
                            setBidError(null);
                            setBidInput(e.target.value);
                          }}
                          placeholder="Masukkan nominal bid (Rp)"
                          className="flex-1 min-w-0 bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm font-numeric text-lemari-text focus:outline-none focus:border-lemari-primary"
                        />
                        <Button type="submit" variant="primary" size="md">
                          Pasang Bid
                        </Button>
                      </div>

                      {bidError ? (
                        <p className="text-xs font-medium text-lemari-accent bg-lemari-accent-tint border border-lemari-accent/25 rounded-xl px-3 py-2">
                          {bidError}
                        </p>
                      ) : null}
                    </form>

                    {/* Instant Actions */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Button
                        variant="accent"
                        size="lg"
                        fullWidth
                        disabled={!item.lowestAsk}
                        leftIcon={<ShoppingBag className="w-4 h-4" />}
                        onClick={() => setAskModalOpen(true)}
                      >
                        Beli di Harga Ask ({item.lowestAsk ? formatRupiah(item.lowestAsk) : '-'})
                      </Button>

                      <Button
                        variant="outline"
                        size="lg"
                        fullWidth
                        disabled={!item.highestBid}
                        leftIcon={<Handshake className="w-4 h-4 text-lemari-walnut" />}
                        onClick={() => setAcceptModalOpen(true)}
                      >
                        Terima Bid Tertinggi
                      </Button>
                    </div>
                    <p className="text-[11px] text-lemari-muted">
                      Mode demo: penjual dapat langsung mengklik{' '}
                      <strong>Terima Bid Tertinggi</strong> untuk simulasi{' '}
                      <em>instant match</em>.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              /* Mechanism 2: Lelang Singkat (Timed Auction) */
              <div className="space-y-4">
                <div className="rounded-2xl bg-lemari-walnut text-white p-4 sm:p-5 space-y-3 border border-lemari-oak/40">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CountdownTimer
                      endsAt={item.endsAt}
                      isEnded={item.auctionEnded}
                      variant="banner"
                      onExpire={() => finalizeAuction(item.id)}
                    />
                    <span className="text-xs text-white/80 font-numeric">
                      Harga Awal: {formatRupiah(item.startingPrice ?? 50_000)}
                    </span>
                  </div>

                  <div className="pt-1">
                    <span className="text-xs text-white/75 block">
                      {auctionEnded
                        ? 'Harga Akhir Lelang'
                        : item.bids.length > 0
                          ? 'Bid Tertinggi Saat Ini'
                          : 'Bid Pembuka'}
                    </span>
                    <span className="font-numeric text-2xl sm:text-3xl font-bold block mt-0.5">
                      {formatRupiah(item.currentBid ?? item.startingPrice ?? 50_000)}
                    </span>
                  </div>
                </div>

                {auctionEnded ? (
                  <div className="rounded-2xl bg-lemari-wood-tint/70 border border-lemari-oak/30 p-4 space-y-1.5">
                    <p className="text-sm font-semibold text-lemari-walnut flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-lemari-accent" />
                      <span>Lelang Telah Berakhir</span>
                    </p>
                    {item.winnerName && item.finalPrice ? (
                      <p className="text-xs sm:text-sm text-lemari-text font-numeric">
                        Pemenang: <strong>{item.winnerName}</strong> · Harga Akhir:{' '}
                        <strong>{formatRupiah(item.finalPrice)}</strong>
                      </p>
                    ) : (
                      <p className="text-xs sm:text-sm text-lemari-muted">
                        Belum ada penawaran masuk hingga waktu lelang berakhir.
                      </p>
                    )}
                  </div>
                ) : isOwnListing ? (
                  <div className="rounded-2xl bg-lemari-wood-tint/60 border border-lemari-oak/25 p-4 space-y-1">
                    <p className="text-xs sm:text-sm text-lemari-walnut font-medium">
                      Ini adalah lelang barang milikmu. Kamu tidak bisa memasang bid pada
                      barang sendiri.
                    </p>
                    <p className="text-xs text-lemari-muted">
                      Pantau penawaran masuk di riwayat penawaran di bawah hingga waktu
                      lelang berakhir.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-lemari-bg border border-lemari-border p-4 space-y-3.5">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-lemari-text">
                        Bid Cepat (Kelipatan minimal{' '}
                        <span className="font-numeric">{formatRupiah(minIncrement)}</span>)
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {[minIncrement, minIncrement * 2, minIncrement * 5].map(
                          (inc) => (
                            <Button
                              key={inc}
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => handleQuickAuctionBid(inc)}
                              className="font-numeric text-xs"
                            >
                              +{formatRupiah(inc)}
                            </Button>
                          )
                        )}
                      </div>
                    </div>

                    <form
                      onSubmit={handleSubmitBid}
                      className="pt-2 border-t border-lemari-border space-y-2.5"
                    >
                      <label
                        htmlFor="auction-bid-input"
                        className="block text-xs font-medium text-lemari-muted"
                      >
                        Atau masukkan nominal bid lain (minimal{' '}
                        <span className="font-numeric text-lemari-text font-semibold">
                          {formatRupiah(minAuctionBid)}
                        </span>
                        )
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          id="auction-bid-input"
                          type="number"
                          inputMode="numeric"
                          min={minAuctionBid}
                          step={1000}
                          value={bidInput}
                          onChange={(e) => {
                            setBidError(null);
                            setBidInput(e.target.value);
                          }}
                          className="flex-1 min-w-0 bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm font-numeric text-lemari-text focus:outline-none focus:border-lemari-primary"
                        />
                        <Button
                          type="submit"
                          variant="accent"
                          size="md"
                          leftIcon={<Gavel className="w-4 h-4" />}
                        >
                          Pasang Bid
                        </Button>
                      </div>
                    </form>

                    {bidError ? (
                      <p className="text-xs font-medium text-lemari-accent bg-lemari-accent-tint border border-lemari-accent/25 rounded-xl px-3 py-2">
                        {bidError}
                      </p>
                    ) : null}
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* Bid History */}
          <Card padding="md" className="space-y-3 border-lemari-oak/20">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-semibold text-lemari-text">
                Riwayat Penawaran
              </h2>
              <span className="text-xs text-lemari-muted font-numeric">
                {item.bids.length} entri
              </span>
            </div>

            {item.bids.length > 0 ? (
              <div className="divide-y divide-lemari-border">
                {item.bids.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-medium text-lemari-text truncate">
                        {entry.bidderName}
                      </span>
                      {idx === 0 ? (
                        <Badge variant="terracotta" size="sm">
                          Tertinggi
                        </Badge>
                      ) : null}
                    </div>
                    <span className="font-numeric font-semibold text-lemari-text shrink-0">
                      {formatRupiah(entry.amount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-lemari-muted">
                Belum ada penawaran masuk untuk barang ini.
              </p>
            )}
          </Card>
        </div>
      </div>

      {/* Modal Beli di Harga Ask */}
      <Modal
        isOpen={askModalOpen}
        onClose={() => setAskModalOpen(false)}
        title="Beli di Harga Ask"
        description="Pembelian instan sesuai harga jual terendah di Ruang Tawar."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAskModalOpen(false)}>
              Batal
            </Button>
            <Button variant="accent" onClick={handleConfirmBuyAtAsk}>
              Konfirmasi Beli ({item.lowestAsk ? formatRupiah(item.lowestAsk) : '-'})
            </Button>
          </>
        }
      >
        <div className="rounded-xl bg-lemari-bg border border-lemari-border p-3.5 space-y-1 text-sm">
          <p className="font-semibold text-lemari-text">{item.title}</p>
          <p className="text-xs text-lemari-muted">
            {item.brand} · Ukuran {item.size} · Penjual: {item.seller.name}
          </p>
          <p className="font-numeric text-base font-bold text-lemari-accent pt-1">
            Total Ask: {item.lowestAsk ? formatRupiah(item.lowestAsk) : '-'}
          </p>
        </div>
      </Modal>

      {/* Modal Terima Bid Tertinggi */}
      <Modal
        isOpen={acceptModalOpen}
        onClose={() => setAcceptModalOpen(false)}
        title="Terima Bid Tertinggi"
        description="Simulasi aksi penjual untuk mencocokkan barang dengan penawaran tertinggi saat ini."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAcceptModalOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" onClick={handleConfirmAcceptHighestBid}>
              Terima ({item.highestBid ? formatRupiah(item.highestBid) : '-'})
            </Button>
          </>
        }
      >
        <div className="rounded-xl bg-lemari-bg border border-lemari-border p-3.5 space-y-1 text-sm">
          <p className="font-semibold text-lemari-text">{item.title}</p>
          <p className="text-xs text-lemari-muted">
            Penawar tertinggi: {item.bids[0]?.bidderName ?? 'Pembeli'}
          </p>
          <p className="font-numeric text-base font-bold text-lemari-primary pt-1">
            Nilai Match: {item.highestBid ? formatRupiah(item.highestBid) : '-'}
          </p>
        </div>
      </Modal>
    </div>
  );
}
