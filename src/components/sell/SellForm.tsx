import { useRef, useState } from 'react';
import { Camera, Check, ImagePlus, Leaf, PlusCircle } from 'lucide-react';
import { useLemariStore } from '../../store/useLemariStore';
import {
  AGE_LABELS,
  BRAND_TIER_LABELS,
  BrandTier,
  CATEGORY_LABELS,
  CONDITION_LABELS,
  Category,
  ItemAge,
  ItemCondition,
  Product,
} from '../../types/lemari';
import { calculateEcoImpact } from '../../utils/fairPriceEngine';
import { formatNumberID } from '../../utils/format';
import { Badge, Button, Card } from '../ui';
import { LiveFairPriceWidget } from './LiveFairPriceWidget';

interface SellFormProps {
  onPublished: (product: Product) => void;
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

export function SellForm({ onPublished }: SellFormProps) {
  const addItem = useLemariStore((s) => s.addItem);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [imageUrl, setImageUrl] = useState<string>(PRESET_PHOTOS[0].url);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('atasan');
  const [brand, setBrand] = useState('');
  const [brandTier, setBrandTier] = useState<BrandTier>('local_mid');
  const [size, setSize] = useState('M');
  const [condition, setCondition] = useState<ItemCondition>('like_new');
  const [age, setAge] = useState<ItemAge>('under_1y');
  const [retailPriceInput, setRetailPriceInput] = useState('350000');
  const [askingPriceInput, setAskingPriceInput] = useState('');
  const [story, setStory] = useState('');
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const retailPrice = Number(retailPriceInput.replace(/\D/g, '')) || 0;
  const askingPrice = Number(askingPriceInput.replace(/\D/g, '')) || 0;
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

    if (!title.trim()) {
      setFormError('Judul barang wajib diisi.');
      return;
    }
    if (!brand.trim()) {
      setFormError('Nama brand wajib diisi.');
      return;
    }
    if (!size.trim()) {
      setFormError('Ukuran wajib diisi.');
      return;
    }
    if (retailPrice <= 0) {
      setFormError('Estimasi harga beli baru harus lebih besar dari Rp 0.');
      return;
    }
    if (askingPrice <= 0) {
      setFormError('Harga jual wajib diisi (atau klik Gunakan Harga Rekomendasi).');
      return;
    }
    if (!story.trim()) {
      setFormError('Cerita Barang singkat wajib diisi agar pembeli lebih yakin.');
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
    onPublished(created);
  };

  return (
    <section className="space-y-6">
      <div>
        <Badge variant="brand" icon={<PlusCircle className="w-3.5 h-3.5" />}>
          Jual Barang
        </Badge>
        <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-lemari-text">
          Jual Barang Preloved
        </h1>
        <p className="mt-1 text-sm text-lemari-muted">
          Satu halaman ringkas untuk memberi nyawa kedua pada pakaianmu dengan harga yang
          transparan.
        </p>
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

              <div className="flex-1 space-y-2.5 w-full">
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
                  <p className="text-xs text-lemari-accent">{photoError}</p>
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
                placeholder="Contoh: Kemeja Linen Relaxed Fit Sage"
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
                placeholder="Contoh: Uniqlo, Erigo, Compass"
                className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm text-lemari-text placeholder:text-lemari-muted focus:outline-none focus:border-lemari-primary"
              />
            </div>
          </div>

          {/* Brand Tier & Ukuran */}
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

          {/* Kondisi & Usia Barang */}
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

          {/* Harga Beli Baru & Harga Jual */}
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
                className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm text-lemari-text focus:outline-none focus:border-lemari-primary"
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
                className="w-full bg-lemari-surface border border-lemari-border rounded-xl px-3.5 py-2.5 text-sm text-lemari-text placeholder:text-lemari-muted focus:outline-none focus:border-lemari-primary"
              />
            </div>
          </div>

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

          {formError ? (
            <p className="text-xs font-medium text-lemari-accent bg-lemari-accent-tint border border-lemari-accent/25 rounded-xl px-3.5 py-2.5">
              {formError}
            </p>
          ) : null}

          <Button type="submit" variant="primary" size="lg" fullWidth>
            Tayangkan di Katalog Lemari
          </Button>
        </Card>

        {/* Right: Sticky Live Fair Price Widget */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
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
        </div>
      </form>
    </section>
  );
}
