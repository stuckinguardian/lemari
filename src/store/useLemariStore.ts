import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CommunityEcoBaseline,
  ECO_IMPACT_BY_CATEGORY,
  NavTab,
  Offer,
  Product,
  RuangTawarItem,
  Transaction,
  UserProfile,
} from '../types/lemari';
import { MOCK_REGULAR_ITEMS } from '../data/mockProducts';
import { MOCK_RUANG_TAWAR_ITEMS } from '../data/mockRuangTawar';
import {
  MOCK_COMMUNITY_ECO_BASELINE,
  MOCK_CURRENT_USER,
  MOCK_INITIAL_TRANSACTIONS,
} from '../data/mockUser';

export interface NewProductInput {
  title: string;
  brand: string;
  brandTier: Product['brandTier'];
  category: Product['category'];
  size: string;
  condition: Product['condition'];
  age: Product['age'];
  retailPrice: number;
  price: number;
  story: string;
  imageUrl: string;
  gallery?: string[];
}

export interface LemariState {
  activeTab: NavTab;
  items: Product[];
  ruangTawarItems: RuangTawarItem[];
  offers: Offer[];
  transactions: Transaction[];
  currentUser: UserProfile;
  communityBaseline: CommunityEcoBaseline;

  setActiveTab: (tab: NavTab) => void;
  addItem: (input: NewProductInput) => Product;
  buyItem: (productId: string) => Transaction | null;
  submitOffer: (productId: string, offerAmount: number) => { ok: boolean; error?: string; offer?: Offer };
  placeBid: (itemId: string, amount: number) => { ok: boolean; error?: string };
  acceptHighestBid: (itemId: string) => Transaction | null;
  buyAtAsk: (itemId: string) => Transaction | null;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'lemari-demo-storage-v2';

export const useLemariStore = create<LemariState>()(
  persist(
    (set, get) => ({
      activeTab: 'jelajah',
      items: MOCK_REGULAR_ITEMS,
      ruangTawarItems: MOCK_RUANG_TAWAR_ITEMS,
      offers: [],
      transactions: MOCK_INITIAL_TRANSACTIONS,
      currentUser: MOCK_CURRENT_USER,
      communityBaseline: MOCK_COMMUNITY_ECO_BASELINE,

      setActiveTab: (tab) => set({ activeTab: tab }),

      addItem: (input) => {
        const { currentUser } = get();
        const newProduct: Product = {
          ...input,
          id: `prod-${Date.now()}`,
          seller: {
            id: currentUser.id,
            name: currentUser.name,
            city: currentUser.city,
            rating: 5.0,
          },
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          items: [newProduct, ...state.items],
        }));
        return newProduct;
      },

      buyItem: (productId) => {
        const product = get().items.find((item) => item.id === productId);
        if (!product || product.isSold) return null;

        const tx: Transaction = {
          id: `tx-${Date.now()}`,
          itemId: product.id,
          title: product.title,
          brand: product.brand,
          category: product.category,
          amount: product.price,
          source: 'marketplace',
          type: 'purchase',
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          items: state.items.map((item) =>
            item.id === productId ? { ...item, isSold: true } : item
          ),
          transactions: [tx, ...state.transactions],
        }));
        return tx;
      },

      submitOffer: (productId, offerAmount) => {
        const { items, currentUser } = get();
        const product = items.find((item) => item.id === productId);
        if (!product || product.isSold) {
          return { ok: false, error: 'Barang sudah tidak tersedia.' };
        }

        const minAllowedOffer = Math.ceil(product.price * 0.85);
        if (offerAmount < minAllowedOffer) {
          return {
            ok: false,
            error: 'Tawar Tipis maksimal 15% di bawah harga jual agar tetap adil.',
          };
        }
        if (offerAmount > product.price) {
          return {
            ok: false,
            error: 'Penawaran tidak boleh melebihi harga jual langsung.',
          };
        }

        const offer: Offer = {
          id: `off-${Date.now()}`,
          productId: product.id,
          productTitle: product.title,
          offerAmount,
          originalPrice: product.price,
          buyerName: currentUser.name,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          offers: [offer, ...state.offers],
        }));
        return { ok: true, offer };
      },

      placeBid: (itemId, amount) => {
        const { ruangTawarItems, currentUser } = get();
        const target = ruangTawarItems.find((item) => item.id === itemId);
        if (!target || target.isSold) {
          return { ok: false, error: 'Item Ruang Tawar sudah terjual.' };
        }

        if (target.mechanism === 'auction') {
          const base = target.currentBid ?? target.startingPrice ?? 0;
          const minIncrement = target.minIncrement ?? 10000;
          if (amount < base + minIncrement) {
            return {
              ok: false,
              error: `Bid minimal kelipatan Rp ${minIncrement.toLocaleString('id-ID')} di atas bid saat ini.`,
            };
          }
        } else if (target.highestBid !== undefined && amount <= target.highestBid) {
          return {
            ok: false,
            error: 'Bid harus lebih tinggi dari Bid Tertinggi saat ini.',
          };
        }

        const newBid = {
          id: `bid-${Date.now()}`,
          bidderName: currentUser.name,
          amount,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          ruangTawarItems: state.ruangTawarItems.map((item) => {
            if (item.id !== itemId) return item;
            if (item.mechanism === 'auction') {
              return {
                ...item,
                currentBid: amount,
                bids: [newBid, ...item.bids],
              };
            }
            return {
              ...item,
              highestBid: Math.max(item.highestBid ?? 0, amount),
              bids: [newBid, ...item.bids],
            };
          }),
        }));
        return { ok: true };
      },

      acceptHighestBid: (itemId) => {
        const target = get().ruangTawarItems.find((item) => item.id === itemId);
        if (!target || target.isSold || !target.highestBid) return null;

        const tx: Transaction = {
          id: `tx-${Date.now()}`,
          itemId: target.id,
          title: target.title,
          brand: target.brand,
          category: target.category,
          amount: target.highestBid,
          source: 'ruang-tawar',
          type: 'bid_win',
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          ruangTawarItems: state.ruangTawarItems.map((item) =>
            item.id === itemId ? { ...item, isSold: true } : item
          ),
          transactions: [tx, ...state.transactions],
        }));
        return tx;
      },

      buyAtAsk: (itemId) => {
        const target = get().ruangTawarItems.find((item) => item.id === itemId);
        if (!target || target.isSold || !target.lowestAsk) return null;

        const tx: Transaction = {
          id: `tx-${Date.now()}`,
          itemId: target.id,
          title: target.title,
          brand: target.brand,
          category: target.category,
          amount: target.lowestAsk,
          source: 'ruang-tawar',
          type: 'ask_match',
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          ruangTawarItems: state.ruangTawarItems.map((item) =>
            item.id === itemId ? { ...item, isSold: true } : item
          ),
          transactions: [tx, ...state.transactions],
        }));
        return tx;
      },

      resetDemoData: () =>
        set({
          activeTab: 'jelajah',
          items: MOCK_REGULAR_ITEMS,
          ruangTawarItems: MOCK_RUANG_TAWAR_ITEMS,
          offers: [],
          transactions: MOCK_INITIAL_TRANSACTIONS,
          currentUser: MOCK_CURRENT_USER,
          communityBaseline: MOCK_COMMUNITY_ECO_BASELINE,
        }),
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        items: state.items,
        ruangTawarItems: state.ruangTawarItems,
        offers: state.offers,
        transactions: state.transactions,
        currentUser: state.currentUser,
        communityBaseline: state.communityBaseline,
      }),
    }
  )
);

/**
 * Menghitung total kumulatif Jejak Hijau komunitas (baseline + transaksi demo).
 */
export function selectCommunityEcoImpact(
  state: Pick<LemariState, 'communityBaseline' | 'transactions'>
) {
  return state.transactions.reduce(
    (acc, tx) => {
      const impact = ECO_IMPACT_BY_CATEGORY[tx.category];
      return {
        itemsSaved: acc.itemsSaved + 1,
        waterSavedLiters: acc.waterSavedLiters + impact.waterLiters,
        co2SavedKg: acc.co2SavedKg + impact.co2Kg,
      };
    },
    {
      itemsSaved: state.communityBaseline.itemsSaved,
      waterSavedLiters: state.communityBaseline.waterSavedLiters,
      co2SavedKg: state.communityBaseline.co2SavedKg,
    }
  );
}
