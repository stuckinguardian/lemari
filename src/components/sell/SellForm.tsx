import { useEffect, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  Camera,
  Check,
  Clock,
  Gavel,
  ImagePlus,
  Leaf,
  PlusCircle,
  Tag,
} from 'lucide-react';
import { useLemariStore } from '../../store/useLemariStore';
import { useToastStore } from '../../store/useToastStore';
import {
  AGE_LABELS,
  BRAND_TIER_LABELS,
  BrandTier,
  CATEGORY_LABELS,
  CONDITION_LABELS,
  Category,
  ItemAge,
  ItemCondition,
  ListingType,
  Product,
  RuangTawarItem,
} from '../../types/lemari';
import { calculateEcoImpact } from '../../utils/fairPriceEngine';
import { formatNumberID, formatRupiah } from '../../utils/format';
import { Badge, Button, Card } from '../ui';
import { LiveFairPriceWidget } from './LiveFairPriceWidget';

interface SellFormProps {
  initialListingType?: ListingType;
  onPublishedFixed: (product: Product) => void;
  onPublishedRuangTawar: (item: RuangTawarItem) => void;
}

const PRESET_PHOTOS: Array<{ label: string; url: string }> = [
  {
    label: 'Atasan',
    url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Outerwear',
    url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Sepatu',
    url: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Tas',
    url: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
  },
];

const QUICK_SIZES = ['S', 'M', 'L', 'XL', '31', '41', '42', 'One Size'];
const AUCTION_DURATIONS = [6, 12, 24, 48] as const;
const AUCTION_INCREMENTS = [10_000, 25_000, 50_000] as const;

const LISTING_TYPE_OPTIONS: Array<{
  value: ListingType;
  label: string;
  desc: string;
  icon: typeof Tag;
}> = [
  {
    value: 'fixed',
    label: 'Harga Tetap (Jelajah)',
    desc: 'Harga pas dengan Fair Price Engine',
    icon: Tag,
  },
  {
    value: 'bid_ask',
    label: 'Bursa Tawar',
    desc: 'Pasang Ask, terima bid peminat',
    icon: ArrowRightLeft,
  },
  {
    value: 'auction',
    label: 'Lelang',
    desc: 'Lelang berbatas waktu & kelipatan bid',
    icon: Gavel,
  },
];

/**
 * Mengecilkan gambar yang diunggah agar aman disimpan di localStorage demo.
 */
function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 800;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('Gagal memproses file gambar.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

export function SellForm({
  initialListingType = 'fixed',
  onPublishedFixed,
  onPublishedRuangTawar,
}: SellFormProps) {
  const addItem = useLemariStore((s) => s.addItem);
  const addRuangTawarItem = useLemariStore((s) => s.addRuangTawarItem);
  const showToast = useToastStore((s) => s.showToast);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [listingType, setListingType] = useState<ListingType>(initialListingType);
  const [imageUrl, setImageUrl] = useState<string>(PRESET_PHOTOS[0].url);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('atasan');
  const [brand, setBrand] = useState('');
  const [brandTier, setBrandTier] = useState<BrandTier>('local_mid');
  const [size, setSize] = useState('M');
  const [condition, setCondition] = useState<ItemCondition>('like_new');
  const [age, setAge] = useState<ItemAge>('under_1y');

  // Fixed price fields
  const [retailPriceInput, setRetailPriceInput] = useState('350000');
  const [askingPriceInput, setAskingPriceInput] = useState('');

  // Ruang Tawar fields
  const [askPriceInput, setAskPriceInput] = useState('');
  const [startPriceInput, setStartPriceInput] = useState('50000');
  const [durationHours, setDurationHours] = useState<number>(24);
  const [minIncrementInput, setMinIncrementInput] = useState('10000');
  const [isVintageOrRare, setIsVintageOrRare] = useState(false);

  const [story, setStory] = useState('');
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setListingType(initialListingType);
    setFormError(null);
  }, [initialListingType]);

  const retailPrice = Number(retailPriceInput.replace(/\D/g, '')) || 0;
  const askingPrice = Number(askingPriceInput.replace(/\D/g, '')) || 0;
  const askPrice = Number(askPriceInput.replace(/\D/g, '')) || 0;
  const startPrice = Number(startPriceInput.replace(/\D/g, '')) || 0;
  const minIncrement = Number(minIncrementInput.replace(/\D/g, '')) || 0;

  const isRuangTawar = listingType === 'bid_ask' || listingType === 'auction';
  const ecoPreview = calculateEcoImpact(category);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    if (!file.type.startsWith('image/')) {
      setPhotoError('Pilih file gambar yang valid (JPG, PNG, atau WebP).');
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setImageUrl(dataUrl);
    } catch {
      setPhotoError('Gagal memuat foto. Coba pilih foto lain atau gunakan preset.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const failWith = (message: string) => {
      setFormError(message);
      showToast(message, 'error');
    };

    if (!title.trim()) {
      failWith('Judul barang wajib diisi.');
      return;
    }
    if (!brand.trim()) {
      failWith('Nama brand wajib diisi.');
      return;
    }
    if (!size.trim()) {
      failWith('Ukuran wajib diisi.');
      return;
    }
    if (!story.trim()) {
      failWith('Cerita Barang singkat wajib diisi agar pembeli lebih yakin.');
      return;
    }

    if (listingType === 'fixed') {
      if (retailPrice <= 0) {
        failWith('Estimasi harga beli baru harus lebih besar dari Rp 0.');
        return;
      }
      if (askingPrice <= 0) {
        failWith('Harga jual wajib diisi (atau klik Gunakan Harga Rekomendasi).');
        return;
      }

      const created = addItem({
        title: title.trim(),
        brand: brand.trim(),
        brandTier,
        category,
        size: size.trim(),
        condition,
        age,
        retailPrice,
        price: askingPrice,
        story: story.trim(),
        imageUrl,
      });

      setTitle('');
      setBrand('');
      setAskingPriceInput('');
      setStory('');
      onPublishedFixed(created);
      return;
    }

    if (!isVintageOrRare) {
      failWith(
        'Centang pernyataan "Barang vintage / langka" untuk memasang barang di Ruang Tawar.'
      );
      return;
    }

    if (listingType === 'bid_ask') {
      if (askPrice <= 0) {
        failWith('Harga Ask harus lebih besar dari Rp 0.');
        return;
      }

      const created = addRuangTawarItem({
        mechanism: 'bid_ask',
        title: title.trim(),
        brand: brand.trim(),
        category,
        size: size.trim(),
        condition,
        story: story.trim(),
        imageUrl,
        isVintageOrRare: true,
        lowestAsk: askPrice,
      });

      setTitle('');
      setBrand('');
      setAskPriceInput('');
      setIsVintageOrRare(false);
      setStory('');
      onPublishedRuangTawar(created);
      return;
    }

    // Lelang
    if (startPrice <= 0) {
      failWith('Harga awal lelang harus lebih besar dari Rp 0.');
      return;
    }
    if (minIncrement <= 0) {
      failWith('Kelipatan bid minimal harus lebih besar dari Rp 0.');
      return;
    }

    const created = addRuangTawarItem({
      mechanism: 'auction',
      title: title.trim(),
      brand: brand.trim(),
      category,
      size: size.trim(),
      condition,
      story: story.trim(),
      imageUrl,
      isVintageOrRare: true,
      startingPrice: startPrice,
      durationHours,
      minIncrement,
    });

    setTitle('');
    setBrand('');
    setStartPriceInput('50000');
    setMinIncrementInput('10000');
    setIsVintageOrRare(false);
    setStory('');
    onPublishedRuangTawar(created);
  };

  return (
    <section className="space-y-6">
      <div>
        <Badge
          variant={isRuangTawar ? 'terracotta' : 'brand'}
          icon={
            isRuangTawar ? (
              <Gavel className="w-3.5 h-3.5" />
            ) : (
              <PlusCircle className="w-3.5 h-3.5" />
            )
          }
        >
          {isRuangTawar ? 'Ruang Tawar' : 'Jual Barang'}
        </Badge>
        <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-lemari-text">
          {listingType === 'fixed'
            ? 'Jual Barang Preloved'
            : listingType === 'bid_ask'
              ? 'Pasang Barang di Bursa Tawar'
              : 'Buka Lelang Singkat'}
        </h1>
        <p className="mt-1 text-sm text-lemari-muted">
          {listingType === 'fixed'
            ? 'Satu halaman ringkas untuk memberi nyawa kedua pada pakaianmu dengan harga yang transparan.'
            : 'Khusus barang vintage, arsip, atau edisi langka yang nilai pasarnya ditentukan peminat.'}
        </p>
      </div>

      {/* Listing Type Selector */}
      <div
        role="radiogroup"
        aria-label="Pilih tipe penjualan"
        className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
      >
        {LISTING_TYPE_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = listingType === opt.value;
          const isRuangOption = opt.value !== 'fixed';
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setListingType(opt.value);
                setFormError(null);
              }}
              className={[
                'text-left rounded-2xl border p-3.5 transition-all cursor-pointer flex items-start gap-3 min-w-0',
                active
                  ? isRuangOption
                    ? 'bg-lemari-walnut text-white border-lemari-walnut shadow-xs'
                    : 'bg-lemari-primary text-white border-lemari-primary shadow-xs'
                  : 'bg-lemari-surface text-lemari-text border-lemari-border hover:border-lemari-oak/45 hover:bg-lemari-wood-tint/35',
              ].join(' ')}
            >
              <span
                className={[
                  'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
                  active
                    ? 'bg-white/15 text-white'
                    : isRuangOption
                      ? 'bg-lemari-wood-tint text-lemari-walnut'
                      : 'bg-lemari-primary-tint text-lemari-primary',
                ].join(' ')}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-snug">
                  {opt.label}
                </span>
                <span
                  className={[
                    'block text-xs mt-0.5 leading-snug',
                    active ? 'text-white/80' : 'text-lemari-muted',
                  ].join(' ')}
                >
                  {opt.desc}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left: Form Inputs */}
        <Card padding="lg" className="lg:col-span-7 space-y-5">
          {/* Foto Barang */}
          <div className="space-y-2.5">
            <label className="block text-sm font-semibold text-lemari-text">
              Foto Barang
            </label>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="w-32 aspect-[3/4] rounded-2xl overflow-hidden bg-lemari-bg border border-lemari-border shrink-0">
                <img
                  src={imageUrl}
                  alt="Preview barang"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 space-y-2.5 w-full min-w-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    leftIcon={<Camera className="w-4 h-4" />}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Unggah Foto dari Perangkat
                  </Button>
                </div>
                <p className="text-xs text-lemari-muted">
                  Atau pilih foto contoh cepat untuk demo:
                </p>
                <div className="flex flex-wrap gap-2">
                  {PRESET_PHOTOS.map((preset) => {
                    const selected = imageUrl === preset.url;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setPhotoError(null);
                          setImageUrl(preset.url);
                        }}
                        className={[
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border transition-colors cursor-pointer',
                          selected
                            ? 'bg-lemari-primary-tint border-lemari-primary text-lemari-primary font-medium'
                            : 'bg-lemari-bg border-lemari-border text-lemari-muted hover:text-lemari-text',
                        ].join(' ')}
                      >
                        {selected ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <ImagePlus className="w-3 h-3" />
                        )}
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
                {photoError ? (
                  <p className="text-xs text-lemari-accent-text font-medium">{photoError}</p>
                ) : null}
              </div>
            </div>
          </div>

          {/* Judul & Kategori */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="sell-title"
                className="block text-sm font-medium text-lemari-text"
              >
                Judul Barang
              </label>
              <input
                id="sell-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isRuangTawar
                    ? 'Contoh: Jaket Workwear Vintage 90s Washed Olive'
                    : 'Contoh: Kemeja Linen Relaxed Fit Sage'
                }
                className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm text-lemari-text placeholder:text-lemari-muted focus:outline-none focus:border-lemari-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sell-category"
                className="block text-sm font-medium text-lemari-text"
              >
                Kategori
              </label>
              <select
                id="sell-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm text-lemari-text focus:outline-none focus:border-lemari-primary"
              >
                {(Object.keys(CATEGORY_LABELS) as Category[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-lemari-muted inline-flex items-center gap-1 font-numeric">
                <Leaf className="w-3 h-3 text-lemari-primary shrink-0" />
                <span>
                  Jejak Hijau: ~{formatNumberID(ecoPreview.waterLiters)} L air &amp; ~
                  {ecoPreview.co2Kg} kg CO<sub className="text-[0.75em]">2</sub>
                </span>
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sell-brand"
                className="block text-sm font-medium text-lemari-text"
              >
                Brand
              </label>
              <input
                id="sell-brand"
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder={
                  isRuangTawar
                    ? 'Contoh: Carhartt Vintage, Compass, Porter'
                    : 'Contoh: Uniqlo, Erigo, Compass'
                }
                className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm text-lemari-text placeholder:text-lemari-muted focus:outline-none focus:border-lemari-primary"
              />
            </div>
          </div>

          {/* Kondisi & Ukuran (always needed) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="sell-condition"
                className="block text-sm font-medium text-lemari-text"
              >
                Kondisi Barang
              </label>
              <select
                id="sell-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value as ItemCondition)}
                className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm text-lemari-text focus:outline-none focus:border-lemari-primary"
              >
                {(Object.keys(CONDITION_LABELS) as ItemCondition[]).map((cond) => (
                  <option key={cond} value={cond}>
                    {CONDITION_LABELS[cond]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sell-size"
                className="block text-sm font-medium text-lemari-text"
              >
                Ukuran
              </label>
              <input
                id="sell-size"
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="M / L / 32 / 42"
                className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm text-lemari-text focus:outline-none focus:border-lemari-primary"
              />
              <div className="flex flex-wrap gap-1 pt-0.5">
                {QUICK_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSize(sz)}
                    className={[
                      'px-2 py-0.5 rounded-md text-[11px] border cursor-pointer',
                      size === sz
                        ? 'bg-lemari-primary text-white border-lemari-primary'
                        : 'bg-lemari-bg border-lemari-border text-lemari-muted hover:text-lemari-text',
                    ].join(' ')}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Listing-type Specific Pricing Fields */}
          {listingType === 'fixed' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="sell-brand-tier"
                    className="block text-sm font-medium text-lemari-text"
                  >
                    Brand Tier
                  </label>
                  <select
                    id="sell-brand-tier"
                    value={brandTier}
                    onChange={(e) => setBrandTier(e.target.value as BrandTier)}
                    className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm text-lemari-text focus:outline-none focus:border-lemari-primary"
                  >
                    {(Object.keys(BRAND_TIER_LABELS) as BrandTier[]).map((tier) => (
                      <option key={tier} value={tier}>
                        {BRAND_TIER_LABELS[tier]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="sell-age"
                    className="block text-sm font-medium text-lemari-text"
                  >
                    Usia Barang
                  </label>
                  <select
                    id="sell-age"
                    value={age}
                    onChange={(e) => setAge(e.target.value as ItemAge)}
                    className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm text-lemari-text focus:outline-none focus:border-lemari-primary"
                  >
                    {(Object.keys(AGE_LABELS) as ItemAge[]).map((ageKey) => (
                      <option key={ageKey} value={ageKey}>
                        {AGE_LABELS[ageKey]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="sell-retail-price"
                    className="block text-sm font-medium text-lemari-text"
                  >
                    Estimasi Harga Beli Baru (Rp)
                  </label>
                  <input
                    id="sell-retail-price"
                    type="number"
                    inputMode="numeric"
                    min={1000}
                    step={1000}
                    value={retailPriceInput}
                    onChange={(e) => setRetailPriceInput(e.target.value)}
                    placeholder="350000"
                    className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm font-numeric text-lemari-text focus:outline-none focus:border-lemari-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="sell-asking-price"
                    className="block text-sm font-medium text-lemari-text"
                  >
                    Harga Jual Kamu (Rp)
                  </label>
                  <input
                    id="sell-asking-price"
                    type="number"
                    inputMode="numeric"
                    min={1000}
                    step={1000}
                    value={askingPriceInput}
                    onChange={(e) => setAskingPriceInput(e.target.value)}
                    placeholder="Klik Gunakan Harga Rekomendasi"
                    className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm font-numeric text-lemari-text placeholder:text-lemari-muted focus:outline-none focus:border-lemari-primary"
                  />
                </div>
              </div>
            </>
          ) : null}

          {listingType === 'bid_ask' ? (
            <div className="space-y-1.5">
              <label
                htmlFor="sell-ask-price"
                className="block text-sm font-medium text-lemari-text"
              >
                Harga Ask / Harga Jual Instan (Rp)
              </label>
              <input
                id="sell-ask-price"
                type="number"
                inputMode="numeric"
                min={1000}
                step={10000}
                value={askPriceInput}
                onChange={(e) => setAskPriceInput(e.target.value)}
                placeholder="Contoh: 1250000"
                className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm font-numeric text-lemari-text placeholder:text-lemari-muted focus:outline-none focus:border-lemari-primary"
              />
              <p className="text-xs text-lemari-muted">
                Pembeli dapat langsung membeli di harga Ask ini atau memasang bid di
                bawahnya.
              </p>
            </div>
          ) : null}

          {listingType === 'auction' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="sell-start-price"
                    className="block text-sm font-medium text-lemari-text"
                  >
                    Harga Awal Lelang (Rp)
                  </label>
                  <input
                    id="sell-start-price"
                    type="number"
                    inputMode="numeric"
                    min={1000}
                    step={5000}
                    value={startPriceInput}
                    onChange={(e) => setStartPriceInput(e.target.value)}
                    placeholder="50000"
                    className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm font-numeric text-lemari-text focus:outline-none focus:border-lemari-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="sell-min-increment"
                    className="block text-sm font-medium text-lemari-text"
                  >
                    Kelipatan Bid Minimal (Rp)
                  </label>
                  <input
                    id="sell-min-increment"
                    type="number"
                    inputMode="numeric"
                    min={1000}
                    step={5000}
                    value={minIncrementInput}
                    onChange={(e) => setMinIncrementInput(e.target.value)}
                    placeholder="10000"
                    className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm font-numeric text-lemari-text focus:outline-none focus:border-lemari-primary"
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {AUCTION_INCREMENTS.map((inc) => (
                      <button
                        key={inc}
                        type="button"
                        onClick={() => setMinIncrementInput(String(inc))}
                        className={[
                          'px-2 py-0.5 rounded-md text-[11px] font-numeric border cursor-pointer',
                          minIncrement === inc
                            ? 'bg-lemari-walnut text-white border-lemari-walnut'
                            : 'bg-lemari-bg border-lemari-border text-lemari-muted hover:text-lemari-text',
                        ].join(' ')}
                      >
                        +{formatRupiah(inc)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-sm font-medium text-lemari-text">
                  Durasi Lelang
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {AUCTION_DURATIONS.map((hours) => {
                    const active = durationHours === hours;
                    return (
                      <button
                        key={hours}
                        type="button"
                        onClick={() => setDurationHours(hours)}
                        className={[
                          'py-2 rounded-xl border text-xs sm:text-sm font-numeric font-medium transition-colors cursor-pointer',
                          active
                            ? 'bg-lemari-walnut text-white border-lemari-walnut'
                            : 'bg-lemari-surface text-lemari-walnut border-lemari-oak/25 hover:bg-lemari-wood-tint/50',
                        ].join(' ')}
                      >
                        {hours} jam
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          {/* Cerita Barang */}
          <div className="space-y-1.5">
            <label
              htmlFor="sell-story"
              className="block text-sm font-medium text-lemari-text"
            >
              Cerita Barang
            </label>
            <textarea
              id="sell-story"
              rows={3}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder='Contoh: "Cuma dipakai sekali pas wisuda, sekarang lemari kepenuhan. Semoga cocok di kamu!"'
              className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm text-lemari-text placeholder:text-lemari-muted focus:outline-none focus:border-lemari-primary"
            />
          </div>

          {/* Required Vintage/Rare Checkbox for Ruang Tawar */}
          {isRuangTawar ? (
            <label className="flex items-start gap-3 rounded-2xl bg-lemari-wood-tint/60 border border-lemari-oak/25 p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isVintageOrRare}
                onChange={(e) => setIsVintageOrRare(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-lemari-walnut rounded cursor-pointer shrink-0"
              />
              <span className="text-xs sm:text-sm text-lemari-walnut leading-snug">
                <strong>Barang vintage / langka</strong> — Saya memastikan barang ini
                termasuk koleksi vintage, arsip, atau edisi terbatas yang sesuai untuk
                Ruang Tawar.
              </span>
            </label>
          ) : null}

          {formError ? (
            <p className="text-xs font-medium text-lemari-accent-text bg-lemari-accent-tint border border-lemari-accent/30 rounded-xl px-3.5 py-2.5">
              {formError}
            </p>
          ) : null}

          <Button
            type="submit"
            variant={isRuangTawar ? 'accent' : 'primary'}
            size="lg"
            fullWidth
          >
            {listingType === 'fixed'
              ? 'Tayangkan di Katalog Lemari'
              : listingType === 'bid_ask'
                ? 'Pasang di Bursa Tawar'
                : 'Mulai Lelang Singkat'}
          </Button>
        </Card>

        {/* Right: Sticky Live Fair Price Widget (fixed only) OR Ruang Tawar Summary Card */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          {listingType === 'fixed' ? (
            <LiveFairPriceWidget
              retailPrice={retailPrice}
              askingPrice={askingPrice}
              brandTier={brandTier}
              condition={condition}
              age={age}
              onUseRecommendedPrice={(recommended) =>
                setAskingPriceInput(String(recommended))
              }
            />
          ) : (
            <Card
              padding="md"
              className="space-y-4 bg-lemari-wood-tint/50 border-lemari-oak/25"
            >
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-lemari-walnut text-white flex items-center justify-center shrink-0">
                  {listingType === 'bid_ask' ? (
                    <ArrowRightLeft className="w-4 h-4" />
                  ) : (
                    <Clock className="w-4 h-4" />
                  )}
                </span>
                <div>
                  <h2 className="font-serif text-lg font-semibold text-lemari-walnut">
                    {listingType === 'bid_ask'
                      ? 'Ringkasan Bursa Tawar'
                      : 'Ringkasan Lelang Singkat'}
                  </h2>
                </div>
              </div>

              {listingType === 'bid_ask' ? (
                <div className="space-y-2.5 text-xs sm:text-sm text-lemari-text">
                  <div className="rounded-xl bg-lemari-surface border border-lemari-oak/20 p-3 flex items-center justify-between gap-2">
                    <span className="text-lemari-muted">Harga Ask Kamu</span>
                    <span className="font-numeric font-bold text-lemari-walnut">
                      {askPrice > 0 ? formatRupiah(askPrice) : 'Belum diisi'}
                    </span>
                  </div>
                  <p className="text-xs text-lemari-walnut/90 leading-relaxed">
                    Barang akan tayang di sub-tab <strong>Bursa Tawar</strong> tanpa bid
                    awal. Pembeli dapat memasang bid atau membeli langsung di harga Ask.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 text-xs sm:text-sm text-lemari-text">
                  <div className="rounded-xl bg-lemari-surface border border-lemari-oak/20 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lemari-muted">Harga Awal</span>
                      <span className="font-numeric font-bold text-lemari-walnut">
                        {startPrice > 0 ? formatRupiah(startPrice) : '-'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lemari-muted">Durasi Lelang</span>
                      <span className="font-numeric font-semibold text-lemari-text">
                        {durationHours} jam
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lemari-muted">Kelipatan Bid</span>
                      <span className="font-numeric font-semibold text-lemari-text">
                        {minIncrement > 0 ? `+${formatRupiah(minIncrement)}` : '-'}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-lemari-walnut/90 leading-relaxed">
                    Penghitung waktu mundur dimulai segera setelah barang ditayangkan dan
                    tetap akurat meski halaman dimuat ulang.
                  </p>
                </div>
              )}
            </Card>
          )}
        </div>
      </form>
    </section>
  );
}
