import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Droplets,
  Handshake,
  Leaf,
  MapPin,
  Quote,
  Shirt,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { useLemariStore } from '../../store/useLemariStore';
import {
  AGE_LABELS,
  BRAND_TIER_LABELS,
  CATEGORY_LABELS,
  CONDITION_LABELS,
  Product,
} from '../../types/lemari';
import { calculateEcoImpact, evaluateFairPrice } from '../../utils/fairPriceEngine';
import { formatNumberID, formatRupiah } from '../../utils/format';
import { FairPriceBadge } from '../fair-price/FairPriceBadge';
import { PriceMeter } from '../fair-price/PriceMeter';
import { Badge, Button, Card, Modal } from '../ui';

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
}

export function ProductDetail({ product, onBack }: ProductDetailProps) {
  const buyItem = useLemariStore((s) => s.buyItem);
  const submitOffer = useLemariStore((s) => s.submitOffer);
  const offers = useLemariStore((s) => s.offers);

  const photos = useMemo(
    () =>
      product.gallery && product.gallery.length > 0
        ? product.gallery
        : [product.imageUrl],
    [product.gallery, product.imageUrl]
  );

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  const [buyModalOpen, setBuyModalOpen] = useState(false);
  const [purchaseDone, setPurchaseDone] = useState(false);

  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const minAllowedOffer = Math.ceil(product.price * 0.85);
  const [offerInput, setOfferInput] = useState<string>(
    String(Math.round(product.price * 0.9))
  );
  const [offerError, setOfferError] = useState<string | null>(null);
  const [offerSuccessMsg, setOfferSuccessMsg] = useState<string | null>(null);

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
      setOfferError('Masukkan nominal penawaran yang valid.');
      return;
    }

    const res = submitOffer(product.id, parsed);
    if (!res.ok) {
      setOfferError(res.error ?? 'Penawaran tidak valid.');
      return;
    }

    setOfferModalOpen(false);
    setOfferSuccessMsg(
      `Penawaran ${formatRupiah(parsed)} berhasil dikirim ke ${product.seller.name}!`
    );
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-lemari-muted hover:text-lemari-text transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Jelajah</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Photo Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-[#F2F0EA] border border-lemari-border">
            {!imgFailed && currentPhoto ? (
              <img
                src={currentPhoto}
                alt={product.title}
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
                <span className="px-4 py-1.5 rounded-full bg-lemari-surface text-lemari-text text-sm font-semibold uppercase tracking-wide shadow-sm">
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
                    setActivePhotoIdx(idx);
                  }}
                  className={[
                    'w-16 h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer shrink-0',
                    activePhotoIdx === idx
                      ? 'border-lemari-primary'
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

        {/* Right: Info, Price Meter, Cerita Barang & Actions */}
        <div className="lg:col-span-7 space-y-5">
          <Card padding="lg" className="space-y-5">
            {/* Title & Price */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="neutral">{product.brand}</Badge>
                <Badge variant="brand">{BRAND_TIER_LABELS[product.brandTier]}</Badge>
                <FairPriceBadge evaluation={evaluation} size="md" />
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-lemari-text leading-tight">
                {product.title}
              </h1>

              <div className="flex items-baseline gap-3 pt-1 font-numeric">
                <span className="text-2xl sm:text-3xl font-bold text-lemari-primary">
                  {formatRupiah(product.price)}
                </span>
                <span className="text-xs text-lemari-muted line-through">
                  Ritel {formatRupiah(product.retailPrice)}
                </span>
              </div>
            </div>

            {/* Detail Attributes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="rounded-xl bg-lemari-bg border border-lemari-border p-2.5">
                <span className="text-lemari-muted block">Kategori</span>
                <span className="font-semibold text-lemari-text">
                  {CATEGORY_LABELS[product.category]}
                </span>
              </div>
              <div className="rounded-xl bg-lemari-bg border border-lemari-border p-2.5">
                <span className="text-lemari-muted block">Ukuran</span>
                <span className="font-semibold text-lemari-text">{product.size}</span>
              </div>
              <div className="rounded-xl bg-lemari-bg border border-lemari-border p-2.5">
                <span className="text-lemari-muted block">Kondisi</span>
                <span className="font-semibold text-lemari-text">
                  {CONDITION_LABELS[product.condition]}
                </span>
              </div>
              <div className="rounded-xl bg-lemari-bg border border-lemari-border p-2.5">
                <span className="text-lemari-muted block">Usia Barang</span>
                <span className="font-semibold text-lemari-text">
                  {AGE_LABELS[product.age]}
                </span>
              </div>
            </div>

            {/* Price Meter */}
            <PriceMeter
              evaluation={evaluation}
              askingPrice={product.price}
              retailPrice={product.retailPrice}
              audience="buyer"
            />

            {/* Jejak Hijau Micro-Badge (Section 6) */}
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

            {/* Feedback banners after action */}
            {purchaseDone || product.isSold ? (
              <div className="rounded-xl bg-lemari-primary-tint border border-lemari-primary/25 p-3.5 flex items-center gap-2.5 text-sm text-lemari-primary font-medium">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  {purchaseDone
                    ? 'Pembelian berhasil dicatat! Jejak Hijau komunitas bertambah.'
                    : 'Barang ini sudah terjual dan mendapat nyawa kedua.'}
                </span>
              </div>
            ) : null}

            {offerSuccessMsg ? (
              <div className="rounded-xl bg-lemari-primary-tint/70 border border-lemari-primary/20 p-3 text-xs sm:text-sm text-lemari-primary font-medium">
                {offerSuccessMsg}
              </div>
            ) : null}

            {/* Primary Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={Boolean(product.isSold)}
                leftIcon={<ShoppingBag className="w-4 h-4" />}
                onClick={() => setBuyModalOpen(true)}
              >
                {product.isSold ? 'Sudah Terjual' : 'Beli Langsung'}
              </Button>
              <Button
                variant="outline"
                size="lg"
                fullWidth
                disabled={Boolean(product.isSold)}
                leftIcon={<Handshake className="w-4 h-4 text-lemari-accent" />}
                onClick={handleOpenOfferModal}
              >
                Tawar Tipis (Maks. -15%)
              </Button>
            </div>
          </Card>

          {/* Cerita Barang + Seller Card */}
          <Card padding="md" className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-lemari-accent-tint text-lemari-accent flex items-center justify-center shrink-0">
                <Quote className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h2 className="font-serif text-lg font-semibold text-lemari-text">
                  Cerita Barang
                </h2>
                <p className="text-sm text-lemari-text/90 italic leading-relaxed">
                  &ldquo;{product.story}&rdquo;
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-lemari-border flex flex-wrap items-center justify-between gap-2 text-xs text-lemari-muted">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-lemari-text">
                  {product.seller.name}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {product.seller.city}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-medium text-lemari-text">
                <Star className="w-3.5 h-3.5 text-lemari-accent fill-lemari-accent" />
                {product.seller.rating.toFixed(1)}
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
                      className="flex items-center justify-between text-xs bg-lemari-bg border border-lemari-border rounded-xl px-3 py-2"
                    >
                      <span className="font-medium text-lemari-text">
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
          </Card>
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
          <div className="rounded-xl bg-lemari-bg border border-lemari-border p-3.5 space-y-1">
            <p className="font-semibold text-lemari-text">{product.title}</p>
            <p className="text-xs text-lemari-muted">
              {product.brand} · Ukuran {product.size} · Penjual: {product.seller.name} (
              {product.seller.city})
            </p>
            <p className="text-base font-bold text-lemari-primary pt-1">
              Total: {formatRupiah(product.price)}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-lemari-walnut bg-lemari-wood-tint/70 rounded-xl p-3 font-numeric">
            <Droplets className="w-4 h-4 shrink-0" />
            <span>
              Pembelian ini menambah Jejak Hijau komunitas: +{formatNumberID(ecoImpact.waterLiters)}{' '}
              liter air &amp; +{ecoImpact.co2Kg} kg CO<sub className="text-[0.75em]">2</sub>.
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
                  className="px-3 py-1.5 rounded-lg border border-lemari-border bg-lemari-bg hover:border-lemari-primary text-xs font-medium text-lemari-text cursor-pointer"
                >
                  -{pct}% ({formatRupiah(suggested)})
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="tawar-tipis-input"
              className="block text-xs font-medium text-lemari-text"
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
              className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm text-lemari-text focus:outline-none focus:border-lemari-primary"
            />
            <p className="text-[11px] text-lemari-muted">
              Batas penawaran yang diperbolehkan: {formatRupiah(minAllowedOffer)} –{' '}
              {formatRupiah(product.price)}
            </p>
          </div>

          {offerError ? (
            <p className="text-xs font-medium text-lemari-accent bg-lemari-accent-tint border border-lemari-accent/25 rounded-xl px-3 py-2">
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
