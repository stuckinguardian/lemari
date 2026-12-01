import { useState } from 'react';
import { EcoImpactCounter } from './components/layout/EcoImpactCounter';
import { MindfulBanner } from './components/layout/MindfulBanner';
import { Navbar } from './components/layout/Navbar';
import { MarketplaceFeed } from './components/marketplace/MarketplaceFeed';
import { ProductDetail } from './components/marketplace/ProductDetail';
import { ProfileView } from './components/profile/ProfileView';
import {
  RuangTawarSubTab,
  RuangTawarView,
} from './components/ruang-tawar/RuangTawarView';
import { SellForm } from './components/sell/SellForm';
import { ToastContainer } from './components/ui';
import { useLemariStore } from './store/useLemariStore';
import { useToastStore } from './store/useToastStore';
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
  const showToast = useToastStore((s) => s.showToast);

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedRuangTawarId, setSelectedRuangTawarId] = useState<string | null>(null);
  const [sellInitialType, setSellInitialType] = useState<ListingType>('fixed');
  const [ruangTawarSubTab, setRuangTawarSubTab] =
    useState<RuangTawarSubTab>('all');

  const selectedProduct = selectedProductId
    ? items.find((item) => item.id === selectedProductId) ?? null
    : null;

  const handleSelectTab = (tab: NavTab) => {
    setSelectedProductId(null);
    setSelectedRuangTawarId(null);
    if (tab === 'jual') {
      setSellInitialType('fixed');
    }
    setActiveTab(tab);
  };

  const handleCreateRuangTawarListing = (mechanism: RuangTawarMechanism) => {
    setSellInitialType(mechanism);
    setSelectedProductId(null);
    setSelectedRuangTawarId(null);
    setActiveTab('jual');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublishedFixed = (product: Product) => {
    setSelectedProductId(null);
    setSelectedRuangTawarId(null);
    setActiveTab('jelajah');
    showToast(
      `"${product.title}" berhasil ditayangkan di katalog Lemari!`,
      'success'
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublishedRuangTawar = (item: RuangTawarItem) => {
    setRuangTawarSubTab(item.mechanism);
    setSelectedProductId(null);
    setSelectedRuangTawarId(null);
    setActiveTab('ruang-tawar');
    showToast(
      item.mechanism === 'auction'
        ? `Lelang "${item.title}" berhasil dibuka di Ruang Tawar!`
        : `"${item.title}" berhasil dipasang di Bursa Tawar!`,
      'success'
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMarketplaceFromProfile = (productId: string) => {
    setSelectedProductId(productId);
    setActiveTab('jelajah');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRuangTawarFromProfile = (itemId: string) => {
    setSelectedRuangTawarId(itemId);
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
            initialSelectedItemId={selectedRuangTawarId}
            onClearInitialSelected={() => setSelectedRuangTawarId(null)}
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
          <ProfileView
            onOpenMarketplaceItem={handleOpenMarketplaceFromProfile}
            onOpenRuangTawarItem={handleOpenRuangTawarFromProfile}
            onNavigateToSell={() => handleSelectTab('jual')}
            onNavigateToJelajah={() => handleSelectTab('jelajah')}
            onNavigateToRuangTawar={() => handleSelectTab('ruang-tawar')}
          />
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

      <ToastContainer />
    </div>
  );
}

export default App;
