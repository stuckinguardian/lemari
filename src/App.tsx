import { useState } from 'react';
import { CheckCircle2, Gavel, Sparkles, UserCheck, X } from 'lucide-react';
import { EcoImpactCounter } from './components/layout/EcoImpactCounter';
import { MindfulBanner } from './components/layout/MindfulBanner';
import { Navbar } from './components/layout/Navbar';
import { MarketplaceFeed } from './components/marketplace/MarketplaceFeed';
import { ProductDetail } from './components/marketplace/ProductDetail';
import { SellForm } from './components/sell/SellForm';
import { Badge, Card } from './components/ui';
import { useLemariStore } from './store/useLemariStore';
import { NavTab, Product } from './types/lemari';

export function App() {
  const activeTab = useLemariStore((s) => s.activeTab);
  const setActiveTab = useLemariStore((s) => s.setActiveTab);
  const items = useLemariStore((s) => s.items);
  const ruangTawarItems = useLemariStore((s) => s.ruangTawarItems);
  const currentUser = useLemariStore((s) => s.currentUser);
  const transactions = useLemariStore((s) => s.transactions);

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [justPublishedTitle, setJustPublishedTitle] = useState<string | null>(null);

  const selectedProduct = selectedProductId
    ? items.find((item) => item.id === selectedProductId) ?? null
    : null;

  const handleSelectTab = (tab: NavTab) => {
    setSelectedProductId(null);
    setActiveTab(tab);
  };

  const handlePublished = (product: Product) => {
    setJustPublishedTitle(product.title);
    setSelectedProductId(null);
    setActiveTab('jelajah');
  };

  return (
    <div className="min-h-screen flex flex-col bg-lemari-bg text-lemari-text">
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        userName={currentUser.name}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12 space-y-6 sm:space-y-8">
        {activeTab === 'jelajah' ? (
          selectedProduct ? (
            <ProductDetail
              product={selectedProduct}
              onBack={() => setSelectedProductId(null)}
            />
          ) : (
            <>
              {justPublishedTitle ? (
                <div className="rounded-2xl bg-lemari-primary-tint border border-lemari-primary/25 px-4 py-3 flex items-center justify-between gap-3 text-sm text-lemari-primary">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>
                      <strong>{justPublishedTitle}</strong> berhasil ditayangkan di katalog
                      Lemari!
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setJustPublishedTitle(null)}
                    aria-label="Tutup pemberitahuan"
                    className="p-1 rounded-lg hover:bg-lemari-primary/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : null}

              <MindfulBanner
                onSellClick={() => handleSelectTab('jual')}
                onRuangTawarClick={() => handleSelectTab('ruang-tawar')}
              />
              <EcoImpactCounter />
              <hr className="border-lemari-oak/20" />
              <MarketplaceFeed
                onSelectProduct={(id) => {
                  setSelectedProductId(id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )
        ) : null}

        {activeTab === 'ruang-tawar' ? (
          <section className="space-y-6">
            <div className="rounded-3xl bg-lemari-primary text-white p-6 sm:p-8 border border-lemari-primary-dark">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge
                  variant="terracotta"
                  icon={<Gavel className="w-3.5 h-3.5" />}
                  className="bg-lemari-accent text-white border-transparent"
                >
                  Ruang Tawar · Area Terpisah
                </Badge>
                <span className="text-xs text-white/80">
                  Kurasi Vintage, Rare &amp; Kolektor
                </span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
                Bursa Tawar &amp; Lelang Singkat
              </h1>
              <p className="mt-2 text-sm sm:text-base text-white/85 max-w-2xl">
                Dipisahkan secara tegas dari katalog reguler agar mekanisme{' '}
                <em>bid/ask</em> dan lelang barang langka tidak memengaruhi standar harga
                wajar harian.
              </p>
            </div>

            <Card padding="lg" className="border-dashed">
              <div className="space-y-2">
                <Badge variant="terracotta">Langkah 6</Badge>
                <h2 className="font-serif text-xl font-semibold text-lemari-text">
                  {ruangTawarItems.length} Item Kurasi Siap Ditawar
                </h2>
                <p className="text-sm text-lemari-muted">
                  Komponen interaktif Bursa Tawar (StockX-style Bid/Ask) dan Lelang Singkat
                  dengan <em>countdown timer</em> akan diimplementasikan pada Langkah 6.
                </p>
              </div>
            </Card>
          </section>
        ) : null}

        {activeTab === 'jual' ? <SellForm onPublished={handlePublished} /> : null}

        {activeTab === 'profil' ? (
          <section className="space-y-6">
            <div>
              <Badge variant="brand" icon={<UserCheck className="w-3.5 h-3.5" />}>
                Profil &amp; Jejak Hijau
              </Badge>
              <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-lemari-text">
                Halo, {currentUser.name}
              </h1>
              <p className="mt-1 text-sm text-lemari-muted">
                Berbasis di {currentUser.city} · {transactions.length} transaksi tercatat
                dalam sesi demo ini.
              </p>
            </div>

            <EcoImpactCounter />

            <Card padding="lg" className="border-dashed">
              <div className="space-y-2">
                <Badge variant="neutral" icon={<Sparkles className="w-3.5 h-3.5" />}>
                  Segera Hadir
                </Badge>
                <h2 className="font-serif text-xl font-semibold text-lemari-text">
                  Ringkasan Listing &amp; Riwayat Bid
                </h2>
                <p className="text-sm text-lemari-muted">
                  Daftar barang jualan pribadi, penawaran masuk, dan riwayat lelang akan
                  terhubung penuh setelah alur Marketplace dan Ruang Tawar selesai.
                </p>
              </div>
            </Card>
          </section>
        ) : null}
      </main>

      <footer className="border-t border-lemari-oak/25 bg-lemari-wood-tint/55 py-5 pb-24 md:pb-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-lemari-walnut">
          <p>
            <span className="font-serif font-semibold text-lemari-walnut">Lemari</span> ·
            Mindful Preloved Fashion Indonesia
          </p>
          <p>Satu pakaian, dua nyawa, lebih sedikit limbah.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
