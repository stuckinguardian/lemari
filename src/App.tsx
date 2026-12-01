import { useState } from 'react';
import { CheckCircle2, Sparkles, UserCheck, X } from 'lucide-react';
import { EcoImpactCounter } from './components/layout/EcoImpactCounter';
import { MindfulBanner } from './components/layout/MindfulBanner';
import { Navbar } from './components/layout/Navbar';
import { MarketplaceFeed } from './components/marketplace/MarketplaceFeed';
import { ProductDetail } from './components/marketplace/ProductDetail';
import {
  RuangTawarSubTab,
  RuangTawarView,
} from './components/ruang-tawar/RuangTawarView';
import { SellForm } from './components/sell/SellForm';
import { Badge, Card } from './components/ui';
import { useLemariStore } from './store/useLemariStore';
import {
  ListingType,
  NavTab,
  Product,
  RuangTawarItem,
  RuangTawarMechanism,
} from './types/lemari';

export function App() {
  const activeTab = useLemariStore((s) => s.activeTab);
  const setActiveTab = useLemariStore((s) => s.setActiveTab);
  const items = useLemariStore((s) => s.items);
  const currentUser = useLemariStore((s) => s.currentUser);
  const transactions = useLemariStore((s) => s.transactions);

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [justPublishedTitle, setJustPublishedTitle] = useState<string | null>(null);
  const [sellInitialType, setSellInitialType] = useState<ListingType>('fixed');
  const [ruangTawarSubTab, setRuangTawarSubTab] =
    useState<RuangTawarSubTab>('all');
  const [justPublishedRuangTawarTitle, setJustPublishedRuangTawarTitle] =
    useState<string | null>(null);

  const selectedProduct = selectedProductId
    ? items.find((item) => item.id === selectedProductId) ?? null
    : null;

  const handleSelectTab = (tab: NavTab) => {
    setSelectedProductId(null);
    if (tab === 'jual') {
      setSellInitialType('fixed');
    }
    setActiveTab(tab);
  };

  const handleCreateRuangTawarListing = (mechanism: RuangTawarMechanism) => {
    setSellInitialType(mechanism);
    setSelectedProductId(null);
    setActiveTab('jual');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublishedFixed = (product: Product) => {
    setJustPublishedTitle(product.title);
    setSelectedProductId(null);
    setActiveTab('jelajah');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublishedRuangTawar = (item: RuangTawarItem) => {
    setJustPublishedRuangTawarTitle(item.title);
    setRuangTawarSubTab(item.mechanism);
    setSelectedProductId(null);
    setActiveTab('ruang-tawar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span className="truncate">
                      <strong>{justPublishedTitle}</strong> berhasil ditayangkan di katalog
                      Lemari!
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setJustPublishedTitle(null)}
                    aria-label="Tutup pemberitahuan"
                    className="p-1 rounded-lg hover:bg-lemari-primary/10 cursor-pointer shrink-0"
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
          <RuangTawarView
            initialSubTab={ruangTawarSubTab}
            justPublishedTitle={justPublishedRuangTawarTitle}
            onDismissPublished={() => setJustPublishedRuangTawarTitle(null)}
            onCreateListing={handleCreateRuangTawarListing}
          />
        ) : null}

        {activeTab === 'jual' ? (
          <SellForm
            initialListingType={sellInitialType}
            onPublishedFixed={handlePublishedFixed}
            onPublishedRuangTawar={handlePublishedRuangTawar}
          />
        ) : null}

        {activeTab === 'profil' ? (
          <section className="space-y-6">
            <div>
              <Badge variant="brand" icon={<UserCheck className="w-3.5 h-3.5" />}>
                Profil &amp; Jejak Hijau
              </Badge>
              <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-lemari-text">
                Halo, {currentUser.name}
              </h1>
              <p className="mt-1 text-sm text-lemari-muted font-numeric">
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
