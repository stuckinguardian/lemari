import { useMemo, useState } from 'react';
import { CheckCircle2, Droplets, Shirt } from 'lucide-react';
import { useLemariStore } from '../../store/useLemariStore';
import { useToastStore } from '../../store/useToastStore';
import {
  AGE_LABELS,
  CATEGORY_LABELS,
  CONDITION_LABELS,
  Product,
} from '../../types/lemari';
import { calculateEcoImpact, evaluateFairPrice } from '../../utils/fairPriceEngine';
import { formatNumberID, formatRupiah } from '../../utils/format';
import { FairPriceBadge } from '../fair-price/FairPriceBadge';
import { PriceMeter } from '../fair-price/PriceMeter';
import { Badge, Button, Modal } from '../ui';

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function ProductDetail({ product, onBack }: ProductDetailProps) {
  const buyItem = useLemariStore((s) => s.buyItem);
  const submitOffer = useLemariStore((s) => s.submitOffer);
  const offers = useLemariStore((s) => s.offers);
  const showToast = useToastStore((s) => s.showToast);

  const photos = useMemo(
    () =>
      product.gallery && product.gallery.length > 0
        ? product.gallery
        : [product.imageUrl],
    [product.gallery, product.imageUrl]
  );

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const [naturalDims, setNaturalDims] = useState<{ w: number; h: number } | null>(null);

  const [buyModalOpen, setBuyModalOpen] = useState(false);
  const [purchaseDone, setPurchaseDone] = useState(false);

  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const minAllowedOffer = Math.ceil(product.price * 0.85);
  const [offerInput, setOfferInput] = useState<string>(
    String(Math.round(product.price * 0.9))
  );
  const [offerError, setOfferError] = useState<string | null>(null);

  const evaluation = useMemo(
    () =>
      evaluateFairPrice({
        retailPrice: product.retailPrice,
        condition: product.condition,
        age: product.age,
        brandTier: product.brandTier,
        askingPrice: product.price,
      }),
    [product]
  );

  const ecoImpact = calculateEcoImpact(product.category);
  const itemOffers = offers.filter((o) => o.productId === product.id);
  const currentPhoto = photos[activePhotoIdx] ?? product.imageUrl;

  const handleConfirmBuy = () => {
    const tx = buyItem(product.id);
    if (tx) {
      setPurchaseDone(true);
      showToast(
        `Pembelian "${product.title}" berhasil! Jejak Hijau kamu bertambah.`,
        'success'
      );
    }
    setBuyModalOpen(false);
  };

  const handleOpenOfferModal = () => {
    setOfferError(null);
    setOfferInput(String(Math.round(product.price * 0.9)));
    setOfferModalOpen(true);
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    setOfferError(null);
    const parsed = Number(offerInput.replace(/\D/g, ''));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      const msg = 'Masukkan nominal penawaran yang valid.';
      setOfferError(msg);
      showToast(msg, 'error');
      return;
    }

    const res = submitOffer(product.id, parsed);
    if (!res.ok) {
      const msg = res.error ?? 'Penawaran tidak valid.';
      setOfferError(msg);
      showToast(msg, 'error');
      return;
    }

    setOfferModalOpen(false);
    showToast(
      `Tawar Tipis ${formatRupiah(parsed)} berhasil dikirim ke ${product.seller.name}!`,
      'success'
    );
  };

  return (
    <div className="space-y-4 pb-24 md:pb-0">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-lemari-muted hover:text-lemari-text transition-colors cursor-pointer"
      >
        <span>←</span>
        <span>Jelajah</span>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-7 lg:gap-10 items-start">
        {/* Left: Photo Gallery (sticky from md+, height-capped on mobile) */}
        <div className="md:col-span-5 md:sticky md:top-20 space-y-2.5 min-w-0">
          <div className="relative h-[46vh] max-h-[420px] md:h-auto md:max-h-[540px] md:aspect-[4/5] w-full rounded-[10px] overflow-hidden bg-lemari-well flex items-center justify-center">
            {!imgFailed && currentPhoto ? (
              <img
                src={currentPhoto}
                alt={product.title}
                sizes="(max-width: 767px) 92vw, (max-width: 1023px) 42vw, 480px"
                style={
                  naturalDims
                    ? { maxWidth: `${naturalDims.w}px`, maxHeight: `${naturalDims.h}px` }
                    : undefined
                }
                onLoad={(e) =>
                  setNaturalDims({
                    w: e.currentTarget.naturalWidth,
                    h: e.currentTarget.naturalHeight,
                  })
                }
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-lemari-muted gap-2">
                <Shirt className="w-12 h-12 opacity-40" />
                <span className="text-sm">{product.brand}</span>
              </div>
            )}

            {product.isSold ? (
              <div className="absolute inset-0 bg-lemari-text/55 flex items-center justify-center">
                <span className="px-4 py-1.5 rounded-md bg-lemari-text text-white text-sm font-bold uppercase tracking-wide">
                  Barang Terjual
                </span>
              </div>
            ) : null}
          </div>

          {photos.length > 1 ? (
            <div className="flex items-center gap-2.5 overflow-x-auto">
              {photos.map((src, idx) => (
                <button
                  key={src + idx}
                  type="button"
                  onClick={() => {
                    setImgFailed(false);
                    setNaturalDims(null);
                    setActivePhotoIdx(idx);
                  }}
                  className={[
                    'w-16 h-20 rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0',
                    activePhotoIdx === idx
                      ? 'border-lemari-text'
                      : 'border-lemari-border opacity-70 hover:opacity-100',
                  ].join(' ')}
                >
                  <img
                    src={src}
                    alt={`${product.title} foto ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Right: Quiet Shell Info + Label Harga Meter */}
        <div className="md:col-span-7 space-y-4 sm:space-y-5 min-w-0">
          {/* Header Block (Title in neutral sans) */}
          <div className="space-y-1.5">
            <p className="text-[13px] font-semibold text-lemari-muted">
              {product.brand} · Ukuran {product.size}
            </p>
            <h1 className="text-[22px] sm:text-2xl font-bold text-lemari-text leading-snug tracking-tight">
              {product.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="font-numeric text-[28px] font-bold text-lemari-text leading-none">
                {formatRupiah(product.price)}
              </span>
              <FairPriceBadge evaluation={evaluation} compact size="md" />
            </div>
          </div>

          {/* Label Harga Signature Component */}
          <PriceMeter
            evaluation={evaluation}
            askingPrice={product.price}
            retailPrice={product.retailPrice}
            audience="buyer"
            productMeta={product}
          />

          {/* Feedback Banner */}
          {purchaseDone || product.isSold ? (
            <div className="rounded-[10px] bg-lemari-fair-tint border border-lemari-fair/25 p-3.5 flex items-center gap-2.5 text-sm text-lemari-fair font-semibold">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                {purchaseDone
                  ? 'Pembelian berhasil dicatat! Jejak Hijau kamu bertambah.'
                  : 'Barang ini sudah terjual.'}
              </span>
            </div>
          ) : null}

          {/* Primary Actions */}
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={Boolean(product.isSold)}
                onClick={() => setBuyModalOpen(true)}
              >
                {product.isSold ? 'Sudah Terjual' : 'Beli Langsung'}
              </Button>
              <Button
                variant="outline"
                size="lg"
                fullWidth
                disabled={Boolean(product.isSold)}
                onClick={handleOpenOfferModal}
              >
                Tawar Tipis
              </Button>
            </div>
            <p className="text-xs text-lemari-muted">
              Tawar maks. 15% di bawah harga jual.
            </p>
          </div>

          {/* Seller Row */}
          <div className="flex items-center gap-3 py-3 border-y border-lemari-border">
            <span className="w-9.5 h-9.5 rounded-full bg-lemari-well text-lemari-text text-xs font-bold flex items-center justify-center shrink-0">
              {getInitials(product.seller.name)}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-lemari-text truncate">
                {product.seller.name}
              </p>
              <p className="font-numeric text-xs text-lemari-muted">
                {product.seller.city} · ★ {product.seller.rating.toFixed(1).replace('.', ',')}
              </p>
            </div>
          </div>

          {/* Cerita Barang */}
          <div className="space-y-1">
            <p className="text-xs font-semibold text-lemari-muted">Cerita Barang</p>
            <p className="text-sm text-lemari-text leading-relaxed">
              &ldquo;{product.story}&rdquo;
            </p>
          </div>

          {/* 3-Column Compact Specs */}
          <dl className="grid grid-cols-3 gap-3">
            <div>
              <dt className="text-xs font-semibold text-lemari-muted">Kondisi</dt>
              <dd className="text-sm font-semibold text-lemari-text mt-0.5">
                {CONDITION_LABELS[product.condition]}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-lemari-muted">Usia</dt>
              <dd className="text-sm font-semibold text-lemari-text mt-0.5">
                {AGE_LABELS[product.age]}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-lemari-muted">Kategori</dt>
              <dd className="text-sm font-semibold text-lemari-text mt-0.5">
                {CATEGORY_LABELS[product.category]}
              </dd>
            </div>
          </dl>

          {/* Jejak Hijau 1-Line with Info Tooltip */}
          <div className="flex items-center gap-2 text-[13px] text-lemari-text-2">
            <span className="font-numeric">
              Jejak Hijau: ~{formatNumberID(ecoImpact.waterLiters)} L air · ~
              {formatNumberID(ecoImpact.co2Kg)} kg CO<sub className="text-[0.7em]">2</sub>
            </span>
            <span
              title="Estimasi berdasarkan kategori barang"
              aria-label="Estimasi berdasarkan kategori barang"
              className="w-4.5 h-4.5 rounded-full border border-[#C9C9C4] text-[11px] font-bold inline-flex items-center justify-center text-lemari-muted cursor-help shrink-0"
            >
              i
            </span>
          </div>

          {itemOffers.length > 0 ? (
            <div className="pt-3 border-t border-lemari-border space-y-2">
              <p className="text-xs font-semibold text-lemari-text">
                Riwayat Tawar Tipis Kamu ({itemOffers.length})
              </p>
              <div className="space-y-1.5">
                {itemOffers.map((off) => (
                  <div
                    key={off.id}
                    className="flex items-center justify-between text-xs bg-lemari-soft border border-lemari-border rounded-lg px-3 py-2"
                  >
                    <span className="font-numeric font-semibold text-lemari-text">
                      Penawaran {formatRupiah(off.offerAmount)}
                    </span>
                    <Badge variant="brand" size="sm">
                      Menunggu Penjual
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Sticky Mobile Bottom Action Bar (< md) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-[45] bg-white/95 backdrop-blur-sm border-t border-lemari-border px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-2.5 max-w-lg mx-auto">
          <div className="min-w-0">
            <span className="block text-[11px] text-lemari-muted leading-none">Harga</span>
            <span className="font-numeric text-sm font-bold text-lemari-text truncate block mt-0.5">
              {formatRupiah(product.price)}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              disabled={Boolean(product.isSold)}
              onClick={handleOpenOfferModal}
            >
              Tawar Tipis
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={Boolean(product.isSold)}
              onClick={() => setBuyModalOpen(true)}
            >
              {product.isSold ? 'Terjual' : 'Beli Langsung'}
            </Button>
          </div>
        </div>
      </div>

      {/* Modal Beli Langsung */}
      <Modal
        isOpen={buyModalOpen}
        onClose={() => setBuyModalOpen(false)}
        title="Konfirmasi Beli Langsung"
        description="Checkout demo instan tanpa biaya admin tersembunyi."
        footer={
          <>
            <Button variant="ghost" onClick={() => setBuyModalOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" onClick={handleConfirmBuy}>
              Konfirmasi Beli ({formatRupiah(product.price)})
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm">
          <div className="rounded-xl bg-lemari-soft border border-lemari-border p-3.5 space-y-1">
            <p className="font-semibold text-lemari-text">{product.title}</p>
            <p className="text-xs text-lemari-muted">
              {product.brand} · Ukuran {product.size} · Penjual: {product.seller.name} (
              {product.seller.city})
            </p>
            <p className="font-numeric text-base font-bold text-lemari-text pt-1">
              Total: {formatRupiah(product.price)}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-lemari-fair bg-lemari-fair-tint rounded-xl p-3 font-numeric">
            <Droplets className="w-4 h-4 shrink-0" />
            <span>
              Pembelian ini menambah Jejak Hijau komunitas: +
              {formatNumberID(ecoImpact.waterLiters)} liter air &amp; +{ecoImpact.co2Kg} kg
              CO<sub className="text-[0.75em]">2</sub>.
            </span>
          </div>
        </div>
      </Modal>

      {/* Modal Tawar Tipis */}
      <Modal
        isOpen={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        title="Tawar Tipis"
        description={`Ajukan penawaran wajar maksimal 15% di bawah harga jual (minimal ${formatRupiah(minAllowedOffer)}).`}
      >
        <form onSubmit={handleSubmitOffer} className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[5, 10, 15].map((pct) => {
              const suggested = Math.max(
                minAllowedOffer,
                Math.round(product.price * (1 - pct / 100))
              );
              return (
                <button
                  key={pct}
                  type="button"
                  onClick={() => {
                    setOfferError(null);
                    setOfferInput(String(suggested));
                  }}
                  className="font-numeric px-3 py-1.5 rounded-lg border border-lemari-border bg-lemari-soft hover:border-lemari-text text-xs font-semibold text-lemari-text cursor-pointer"
                >
                  -{pct}% ({formatRupiah(suggested)})
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="tawar-tipis-input"
              className="block text-xs font-semibold text-lemari-text"
            >
              Nominal Penawaran (IDR)
            </label>
            <input
              id="tawar-tipis-input"
              type="number"
              inputMode="numeric"
              min={1}
              value={offerInput}
              onChange={(e) => {
                setOfferError(null);
                setOfferInput(e.target.value);
              }}
              className="font-numeric w-full bg-white border border-lemari-border rounded-[10px] px-3.5 py-2.5 text-sm text-lemari-text focus:outline-none focus:border-lemari-text"
            />
            <p className="font-numeric text-[11px] text-lemari-muted">
              Batas penawaran yang diperbolehkan: {formatRupiah(minAllowedOffer)} –{' '}
              {formatRupiah(product.price)}
            </p>
          </div>

          {offerError ? (
            <p className="text-xs font-semibold text-lemari-over bg-lemari-over-tint border border-lemari-over/25 rounded-lg px-3 py-2">
              {offerError}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOfferModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">
              Kirim Penawaran
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
