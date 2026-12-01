import { CommunityEcoBaseline, Transaction, UserProfile } from '../types/lemari';

export const MOCK_CURRENT_USER: UserProfile = {
  id: 'user-demo-01',
  name: 'Attar Syahristani',
  city: 'Jakarta Selatan',
  joinedAt: '2026-08-12T00:00:00.000Z',
};

export const MOCK_COMMUNITY_ECO_BASELINE: CommunityEcoBaseline = {
  itemsSaved: 1248,
  waterSavedLiters: 3942000,
  co2SavedKg: 7860,
};

export const MOCK_INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-seed-01',
    itemId: 'seed-item-01',
    title: 'Kemeja Flanel Kotak Earth Tone',
    brand: 'Uniqlo',
    category: 'atasan',
    imageUrl: '/images/prod-02.jpg',
    amount: 110000,
    source: 'marketplace',
    sourceType: 'Beli Langsung',
    type: 'purchase',
    role: 'buyer',
    buyerId: MOCK_CURRENT_USER.id,
    buyerName: MOCK_CURRENT_USER.name,
    createdAt: '2026-11-18T10:15:00.000Z',
  },
  {
    id: 'tx-seed-02',
    itemId: 'seed-item-02',
    title: 'Ventela Public Low Gum',
    brand: 'Ventela',
    category: 'sepatu',
    imageUrl: '/images/prod-06.jpg',
    amount: 165000,
    source: 'marketplace',
    sourceType: 'Beli Langsung',
    type: 'purchase',
    role: 'buyer',
    buyerId: MOCK_CURRENT_USER.id,
    buyerName: MOCK_CURRENT_USER.name,
    createdAt: '2026-11-22T14:30:00.000Z',
  },
];
