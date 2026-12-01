export type NavTab = 'jelajah' | 'ruang-tawar' | 'jual' | 'profil';

export type Category = 'atasan' | 'bawahan' | 'outerwear' | 'sepatu' | 'tas';

export type BrandTier = 'fast_fashion' | 'local_mid' | 'premium';

export type ItemCondition = 'bnwt' | 'like_new' | 'good' | 'fair';

export type ItemAge = 'under_1y' | '1_to_2y' | 'over_2y';

export type FairPriceStatus = 'steal_deal' | 'fair' | 'slightly_high' | 'overpriced';

export type FairPriceColor = 'green' | 'yellow' | 'red';

export interface FairPriceSuggestionInput {
  retailPrice: number;
  condition: ItemCondition;
  age: ItemAge;
  brandTier: BrandTier;
}

export interface FairPriceInput extends FairPriceSuggestionInput {
  askingPrice: number;
}

export interface FairPriceSuggestionResult {
  suggestedPrice: number;
  minFairPrice: number;
  maxFairPrice: number;
  slightlyHighMaxPrice: number;
  conditionMultiplier: number;
  ageMultiplier: number;
  brandTierMultiplier: number;
}

export interface FairPriceResult extends FairPriceSuggestionResult {
  status: FairPriceStatus;
  label:
    | 'Steal Deal / Super Ramah'
    | 'Harga Wajar Verified'
    | 'Agak Tinggi'
    | 'Indikasi Harga Gorengan';
  color: FairPriceColor;
  isFair: boolean;
  markupPercent: number;
}

export interface Seller {
  id: string;
  name: string;
  city: string;
  rating: number;
}

export interface Product {
  id: string;
  title: string;
  brand: string;
  brandTier: BrandTier;
  category: Category;
  size: string;
  condition: ItemCondition;
  age: ItemAge;
  retailPrice: number;
  price: number;
  story: string;
  imageUrl: string;
  gallery?: string[];
  seller: Seller;
  createdAt: string;
  isSold?: boolean;
}

export type RuangTawarMechanism = 'bid_ask' | 'auction';

export type ListingType = 'fixed' | RuangTawarMechanism;

export interface BidEntry {
  id: string;
  bidderId?: string;
  bidderName: string;
  amount: number;
  createdAt: string;
}

export interface RuangTawarItem {
  id: string;
  mechanism: RuangTawarMechanism;
  title: string;
  brand: string;
  category: Category;
  size: string;
  condition: ItemCondition;
  story: string;
  imageUrl: string;
  gallery?: string[];
  seller: Seller;
  // Bid/Ask (StockX-style)
  lowestAsk?: number;
  highestBid?: number;
  // Timed Auction
  startingPrice?: number;
  currentBid?: number;
  minIncrement?: number;
  endsAt?: string;
  auctionEnded?: boolean;
  winnerName?: string;
  finalPrice?: number;
  matchedType?: 'bid_accepted' | 'ask_bought' | 'auction_won';
  isVintageOrRare?: boolean;
  bids: BidEntry[];
  isSold?: boolean;
}

export interface Offer {
  id: string;
  productId: string;
  productTitle: string;
  offerAmount: number;
  originalPrice: number;
  buyerId?: string;
  buyerName: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export type TransactionSourceType = 'Beli Langsung' | 'Bursa Tawar' | 'Lelang';

export interface Transaction {
  id: string;
  itemId: string;
  title: string;
  brand: string;
  category: Category;
  imageUrl?: string;
  amount: number;
  source: 'marketplace' | 'ruang-tawar';
  sourceType: TransactionSourceType;
  type: 'purchase' | 'bid_win' | 'ask_match';
  role?: 'buyer' | 'seller';
  buyerId?: string;
  buyerName?: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  city: string;
  joinedAt: string;
}

export interface EcoImpact {
  waterLiters: number;
  co2Kg: number;
}

export interface CommunityEcoBaseline {
  itemsSaved: number;
  waterSavedLiters: number;
  co2SavedKg: number;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  atasan: 'Atasan',
  bawahan: 'Bawahan',
  outerwear: 'Outerwear',
  sepatu: 'Sepatu',
  tas: 'Tas',
};

export const CONDITION_LABELS: Record<ItemCondition, string> = {
  bnwt: 'Baru dengan Tag (BNWT)',
  like_new: 'Seperti Baru (Jarang Pakai)',
  good: 'Baik (Pemakaian Wajar)',
  fair: 'Cukup (Minor Defect)',
};

export const AGE_LABELS: Record<ItemAge, string> = {
  under_1y: '< 1 Tahun',
  '1_to_2y': '1 - 2 Tahun',
  over_2y: '> 2 Tahun',
};

export const BRAND_TIER_LABELS: Record<BrandTier, string> = {
  fast_fashion: 'Fast Fashion (Zara, H&M, Uniqlo, dll.)',
  local_mid: 'Lokal / Mid-Range',
  premium: 'Premium / Heritage / Designer',
};

export const ECO_IMPACT_BY_CATEGORY: Record<Category, EcoImpact> = {
  atasan: { waterLiters: 2700, co2Kg: 6 },
  bawahan: { waterLiters: 6500, co2Kg: 18 },
  outerwear: { waterLiters: 5500, co2Kg: 16 },
  sepatu: { waterLiters: 8000, co2Kg: 14 },
  tas: { waterLiters: 4000, co2Kg: 10 },
};
