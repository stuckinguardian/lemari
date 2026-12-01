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
import {
  createMockRuangTawarItems,
  DEMO_AUCTION_DURATION_HOURS,
} from '../data/mockRuangTawar';
import {
  MOCK_COMMUNITY_ECO_BASELINE,
  MOCK_CURRENT_USER,
  MOCK_INITIAL_TRANSACTIONS,
} from '../data/mockUser';
import {
  calculateAuctionEndsAt,
  getRemainingMs,
  isAuctionEnded,
  validateAuctionBid,
  validateBidAskBid,
} from '../utils/ruangTawar';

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

export interface NewRuangTawarBaseInput {
  title: string;
  brand: string;
  category: RuangTawarItem['category'];
  size: string;
  condition: RuangTawarItem['condition'];
  story: string;
  imageUrl: string;
  gallery?: string[];
  isVintageOrRare: boolean;
}

export interface NewBidAskInput extends NewRuangTawarBaseInput {
  mechanism: 'bid_ask';
  lowestAsk: number;
}

export interface NewAuctionInput extends NewRuangTawarBaseInput {
  mechanism: 'auction';
  startingPrice: number;
  durationHours: number;
  minIncrement: number;
}

export type NewRuangTawarInput = NewBidAskInput | NewAuctionInput;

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
  addRuangTawarItem: (input: NewRuangTawarInput, nowMs?: number) => RuangTawarItem;
  buyItem: (productId: string) => Transaction | null;
  submitOffer: (
    productId: string,
    offerAmount: number
  ) => { ok: boolean; error?: string; offer?: Offer };
  placeBid: (
    itemId: string,
    amount: number,
    nowMs?: number
  ) => { ok: boolean; error?: string };
  acceptHighestBid: (itemId: string) => Transaction | null;
  buyAtAsk: (itemId: string) => Transaction | null;
  finalizeAuction: (itemId: string, nowMs?: number) => Transaction | null;
  reseedExpiredDemoAuctions: (nowMs?: number) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'lemari-demo-storage-v6';

export const useLemariStore = create<LemariState>()(
  persist(
    (set, get) => ({
      activeTab: 'jelajah',
      items: MOCK_REGULAR_ITEMS,
      ruangTawarItems: createMockRuangTawarItems(),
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

      addRuangTawarItem: (input, nowMs = Date.now()) => {
        const { currentUser } = get();
        const seller = {
          id: currentUser.id,
          name: currentUser.name,
          city: currentUser.city,
          rating: 5.0,
        };
        const base = {
          id: `rt-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
          title: input.title,
          brand: input.brand,
          category: input.category,
          size: input.size,
          condition: input.condition,
          story: input.story,
          imageUrl: input.imageUrl,
          gallery: input.gallery,
          isVintageOrRare: input.isVintageOrRare,
          seller,
          bids: [],
        };

        const newItem: RuangTawarItem =
          input.mechanism === 'bid_ask'
            ? {
                ...base,
                mechanism: 'bid_ask',
                lowestAsk: input.lowestAsk,
              }
            : {
                ...base,
                mechanism: 'auction',
                startingPrice: input.startingPrice,
                minIncrement: input.minIncrement,
                endsAt: calculateAuctionEndsAt(input.durationHours, nowMs),
              };

        set((state) => ({
          ruangTawarItems: [newItem, ...state.ruangTawarItems],
        }));
        return newItem;
      },

      buyItem: (productId) => {
        const { items, currentUser } = get();
        const product = items.find((item) => item.id === productId);
        if (!product || product.isSold) return null;

        const tx: Transaction = {
          id: `tx-${Date.now()}`,
          itemId: product.id,
          title: product.title,
          brand: product.brand,
          category: product.category,
          imageUrl: product.imageUrl,
          amount: product.price,
          source: 'marketplace',
          sourceType: 'Beli Langsung',
          type: 'purchase',
          role: 'buyer',
          buyerId: currentUser.id,
          buyerName: currentUser.name,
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
          buyerId: currentUser.id,
          buyerName: currentUser.name,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          offers: [offer, ...state.offers],
        }));
        return { ok: true, offer };
      },

      placeBid: (itemId, amount, nowMs = Date.now()) => {
        const { ruangTawarItems, currentUser, finalizeAuction } = get();
        const target = ruangTawarItems.find((item) => item.id === itemId);
        if (!target) {
          return { ok: false, error: 'Barang tidak ditemukan.' };
        }

        if (target.mechanism === 'auction') {
          if (isAuctionEnded(target, nowMs) && !target.auctionEnded) {
            finalizeAuction(itemId, nowMs);
          }
          const latest = get().ruangTawarItems.find((item) => item.id === itemId)!;
          const validation = validateAuctionBid(
            latest,
            amount,
            nowMs,
            currentUser.id
          );
          if (!validation.ok) return validation;
        } else {
          const validation = validateBidAskBid(target, amount, currentUser.id);
          if (!validation.ok) return validation;
        }

        const newBid = {
          id: `bid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          bidderId: currentUser.id,
          bidderName: currentUser.name,
          amount,
          createdAt: new Date(nowMs).toISOString(),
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
        const { ruangTawarItems, currentUser } = get();
        const target = ruangTawarItems.find((item) => item.id === itemId);
        if (
          !target ||
          target.mechanism !== 'bid_ask' ||
          target.isSold ||
          !target.highestBid ||
          target.highestBid <= 0
        ) {
          return null;
        }

        const topBid = target.bids[0];
        const winnerName = topBid?.bidderName ?? 'Pembeli';
        const winnerId = topBid?.bidderId;
        const finalPrice = target.highestBid;
        const isCurrentUserBuyer =
          winnerId === currentUser.id || winnerName === currentUser.name;
        const role: Transaction['role'] = isCurrentUserBuyer
          ? 'buyer'
          : 'seller';

        const tx: Transaction = {
          id: `tx-${Date.now()}`,
          itemId: target.id,
          title: target.title,
          brand: target.brand,
          category: target.category,
          imageUrl: target.imageUrl,
          amount: finalPrice,
          source: 'ruang-tawar',
          sourceType: 'Bursa Tawar',
          type: 'bid_win',
          role,
          buyerId: winnerId,
          buyerName: winnerName,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          ruangTawarItems: state.ruangTawarItems.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  isSold: true,
                  matchedType: 'bid_accepted',
                  winnerName,
                  finalPrice,
                }
              : item
          ),
          transactions: [tx, ...state.transactions],
        }));
        return tx;
      },

      buyAtAsk: (itemId) => {
        const { ruangTawarItems, currentUser } = get();
        const target = ruangTawarItems.find((item) => item.id === itemId);
        if (
          !target ||
          target.mechanism !== 'bid_ask' ||
          target.isSold ||
          target.seller.id === currentUser.id ||
          !target.lowestAsk ||
          target.lowestAsk <= 0
        ) {
          return null;
        }

        const finalPrice = target.lowestAsk;

        const tx: Transaction = {
          id: `tx-${Date.now()}`,
          itemId: target.id,
          title: target.title,
          brand: target.brand,
          category: target.category,
          imageUrl: target.imageUrl,
          amount: finalPrice,
          source: 'ruang-tawar',
          sourceType: 'Bursa Tawar',
          type: 'ask_match',
          role: 'buyer',
          buyerId: currentUser.id,
          buyerName: currentUser.name,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          ruangTawarItems: state.ruangTawarItems.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  isSold: true,
                  matchedType: 'ask_bought',
                  winnerName: currentUser.name,
                  finalPrice,
                }
              : item
          ),
          transactions: [tx, ...state.transactions],
        }));
        return tx;
      },

      finalizeAuction: (itemId, nowMs = Date.now()) => {
        const { ruangTawarItems, transactions, currentUser } = get();
        const target = ruangTawarItems.find((item) => item.id === itemId);
        if (
          !target ||
          target.mechanism !== 'auction' ||
          target.auctionEnded ||
          !isAuctionEnded(target, nowMs)
        ) {
          return null;
        }

        const hasBids = target.bids.length > 0 && (target.currentBid ?? 0) > 0;
        const winnerName = hasBids ? target.bids[0].bidderName : undefined;
        const winnerId = hasBids ? target.bids[0].bidderId : undefined;
        const finalPrice = hasBids ? target.currentBid : undefined;

        const isUserWinner =
          hasBids &&
          (winnerId === currentUser.id || winnerName === currentUser.name);
        const isUserSeller = target.seller.id === currentUser.id;
        const role: Transaction['role'] = isUserWinner
          ? 'buyer'
          : isUserSeller
            ? 'seller'
            : undefined;

        const alreadyRecorded = transactions.some(
          (existing) =>
            existing.itemId === target.id && existing.sourceType === 'Lelang'
        );

        const tx: Transaction | null =
          hasBids && finalPrice !== undefined && !alreadyRecorded
            ? {
                id: `tx-${Date.now()}`,
                itemId: target.id,
                title: target.title,
                brand: target.brand,
                category: target.category,
                imageUrl: target.imageUrl,
                amount: finalPrice,
                source: 'ruang-tawar',
                sourceType: 'Lelang',
                type: 'bid_win',
                role,
                buyerId: winnerId,
                buyerName: winnerName,
                createdAt: new Date(nowMs).toISOString(),
              }
            : null;

        set((state) => ({
          ruangTawarItems: state.ruangTawarItems.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  auctionEnded: true,
                  isSold: hasBids,
                  winnerName,
                  finalPrice,
                  matchedType: hasBids ? 'auction_won' : undefined,
                }
              : item
          ),
          transactions: tx ? [tx, ...state.transactions] : state.transactions,
        }));
        return tx;
      },

      reseedExpiredDemoAuctions: (nowMs = Date.now()) => {
        set((state) => {
          let changed = false;
          const updated = state.ruangTawarItems.map((item) => {
            const demoHours = DEMO_AUCTION_DURATION_HOURS[item.id];
            if (item.mechanism !== 'auction' || !demoHours) return item;
            if (getRemainingMs(item.endsAt, nowMs) > 0 && !item.auctionEnded) {
              return item;
            }
            changed = true;
            return {
              ...item,
              endsAt: new Date(nowMs + demoHours * 60 * 60 * 1000).toISOString(),
              auctionEnded: false,
              isSold: false,
              winnerName: undefined,
              finalPrice: undefined,
              matchedType: undefined,
            };
          });
          return changed ? { ruangTawarItems: updated } : state;
        });
      },

      resetDemoData: () => {
        try {
          useLemariStore.persist.clearStorage();
        } catch {
          // Abaikan pada environment tanpa browser localStorage (misal Vitest)
        }
        set({
          activeTab: 'jelajah',
          items: MOCK_REGULAR_ITEMS,
          ruangTawarItems: createMockRuangTawarItems(),
          offers: [],
          transactions: MOCK_INITIAL_TRANSACTIONS,
          currentUser: MOCK_CURRENT_USER,
          communityBaseline: MOCK_COMMUNITY_ECO_BASELINE,
        });
      },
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
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.reseedExpiredDemoAuctions();
        if (
          state.currentUser.id === MOCK_CURRENT_USER.id &&
          state.currentUser.name !== MOCK_CURRENT_USER.name
        ) {
          useLemariStore.setState({ currentUser: MOCK_CURRENT_USER });
        }
      },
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

/**
 * Menghitung estimasi Jejak Hijau pribadi pengguna dari pembelian preloved-nya
 * menggunakan ECO_IMPACT_BY_CATEGORY.
 */
export function selectPersonalEcoImpact(
  state: Pick<LemariState, 'transactions'>
) {
  return state.transactions.reduce(
    (acc, tx) => {
      const role = tx.role ?? 'buyer';
      if (role !== 'buyer') {
        return {
          ...acc,
          soldCount: acc.soldCount + (role === 'seller' ? 1 : 0),
        };
      }
      const impact = ECO_IMPACT_BY_CATEGORY[tx.category];
      return {
        itemsCount: acc.itemsCount + 1,
        boughtCount: acc.boughtCount + 1,
        soldCount: acc.soldCount,
        waterLiters: acc.waterLiters + impact.waterLiters,
        co2Kg: acc.co2Kg + impact.co2Kg,
      };
    },
    {
      itemsCount: 0,
      boughtCount: 0,
      soldCount: 0,
      waterLiters: 0,
      co2Kg: 0,
    }
  );
}
