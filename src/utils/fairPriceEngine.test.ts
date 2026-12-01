import { beforeEach, describe, expect, it } from 'vitest';
import {
  AGE_MULTIPLIERS,
  BRAND_TIER_MULTIPLIERS,
  CONDITION_MULTIPLIERS,
  calculateEcoImpact,
  calculateSuggestedFairPrice,
  evaluateFairPrice,
} from './fairPriceEngine';
import { formatNumberID, formatRupiah } from './format';
import { MOCK_REGULAR_ITEMS } from '../data/mockProducts';
import { MOCK_RUANG_TAWAR_ITEMS } from '../data/mockRuangTawar';
import { useLemariStore } from '../store/useLemariStore';

describe('Fair Price Engine (#antigorenggoreng)', () => {
  it('applies each condition multiplier accurately with < 1 Tahun (1.0) and local_mid (1.0)', () => {
    const retailPrice = 100_000;

    expect(
      calculateSuggestedFairPrice({
        retailPrice,
        condition: 'bnwt',
        age: 'under_1y',
        brandTier: 'local_mid',
      }).suggestedPrice
    ).toBe(70_000);
    expect(CONDITION_MULTIPLIERS.bnwt).toBe(0.7);

    expect(
      calculateSuggestedFairPrice({
        retailPrice,
        condition: 'like_new',
        age: 'under_1y',
        brandTier: 'local_mid',
      }).suggestedPrice
    ).toBe(55_000);
    expect(CONDITION_MULTIPLIERS.like_new).toBe(0.55);

    expect(
      calculateSuggestedFairPrice({
        retailPrice,
        condition: 'good',
        age: 'under_1y',
        brandTier: 'local_mid',
      }).suggestedPrice
    ).toBe(40_000);
    expect(CONDITION_MULTIPLIERS.good).toBe(0.4);

    expect(
      calculateSuggestedFairPrice({
        retailPrice,
        condition: 'fair',
        age: 'under_1y',
        brandTier: 'local_mid',
      }).suggestedPrice
    ).toBe(25_000);
    expect(CONDITION_MULTIPLIERS.fair).toBe(0.25);
  });

  it('applies each age multiplier accurately with good condition (0.40) and local_mid (1.0)', () => {
    const retailPrice = 500_000;

    expect(
      calculateSuggestedFairPrice({
        retailPrice,
        condition: 'good',
        age: 'under_1y',
        brandTier: 'local_mid',
      }).suggestedPrice
    ).toBe(200_000);
    expect(AGE_MULTIPLIERS.under_1y).toBe(1.0);

    expect(
      calculateSuggestedFairPrice({
        retailPrice,
        condition: 'good',
        age: '1_to_2y',
        brandTier: 'local_mid',
      }).suggestedPrice
    ).toBe(180_000);
    expect(AGE_MULTIPLIERS['1_to_2y']).toBe(0.9);

    expect(
      calculateSuggestedFairPrice({
        retailPrice,
        condition: 'good',
        age: 'over_2y',
        brandTier: 'local_mid',
      }).suggestedPrice
    ).toBe(160_000);
    expect(AGE_MULTIPLIERS.over_2y).toBe(0.8);
  });

  it('applies each brandTier multiplier accurately (0.80 / 1.00 / 1.15)', () => {
    const base = {
      retailPrice: 1_000_000,
      condition: 'good' as const, // 0.40
      age: 'under_1y' as const, // 1.0
    };

    expect(BRAND_TIER_MULTIPLIERS.fast_fashion).toBe(0.8);
    expect(BRAND_TIER_MULTIPLIERS.local_mid).toBe(1.0);
    expect(BRAND_TIER_MULTIPLIERS.premium).toBe(1.15);

    expect(
      calculateSuggestedFairPrice({ ...base, brandTier: 'fast_fashion' }).suggestedPrice
    ).toBe(320_000);
    expect(
      calculateSuggestedFairPrice({ ...base, brandTier: 'local_mid' }).suggestedPrice
    ).toBe(400_000);
    expect(
      calculateSuggestedFairPrice({ ...base, brandTier: 'premium' }).suggestedPrice
    ).toBe(460_000);
  });

  it('computes ±15% fair price range around suggestedPrice', () => {
    const result = calculateSuggestedFairPrice({
      retailPrice: 1_000_000,
      condition: 'good',
      age: 'under_1y',
      brandTier: 'local_mid',
    });
    expect(result.suggestedPrice).toBe(400_000);
    expect(result.minFairPrice).toBe(340_000);
    expect(result.maxFairPrice).toBe(460_000);
    expect(result.slightlyHighMaxPrice).toBe(520_000);
  });

  it('classifies continuous thresholds: <85% steal_deal, 85-115% fair, >115-130% yellow, >130% red', () => {
    // Retail 250.000 * 0.40 (good) * 1.0 (< 1y) * 1.0 (local_mid) = suggested 100.000
    // <85% (< 85.000) -> steal_deal
    // 85-115% (85.000..115.000) -> fair
    // >115-130% (115.001..130.000) -> slightly_high
    // >130% (> 130.000) -> overpriced
    const base = {
      retailPrice: 250_000,
      condition: 'good' as const,
      age: 'under_1y' as const,
      brandTier: 'local_mid' as const,
    };

    const stealDeal = evaluateFairPrice({ ...base, askingPrice: 84_999 });
    expect(stealDeal.status).toBe('steal_deal');
    expect(stealDeal.label).toBe('Steal Deal / Super Ramah');
    expect(stealDeal.color).toBe('green');
    expect(stealDeal.isFair).toBe(true);

    const exactMinFair = evaluateFairPrice({ ...base, askingPrice: 85_000 });
    expect(exactMinFair.status).toBe('fair');
    expect(exactMinFair.label).toBe('Harga Wajar Verified');
    expect(exactMinFair.color).toBe('green');
    expect(exactMinFair.isFair).toBe(true);

    const exactFairMax = evaluateFairPrice({ ...base, askingPrice: 115_000 });
    expect(exactFairMax.status).toBe('fair');
    expect(exactFairMax.color).toBe('green');
    expect(exactFairMax.isFair).toBe(true);

    const justAboveFairMax = evaluateFairPrice({ ...base, askingPrice: 115_001 });
    expect(justAboveFairMax.status).toBe('slightly_high');
    expect(justAboveFairMax.label).toBe('Agak Tinggi');
    expect(justAboveFairMax.color).toBe('yellow');
    expect(justAboveFairMax.isFair).toBe(false);

    const exactSlightlyHighMax = evaluateFairPrice({ ...base, askingPrice: 130_000 });
    expect(exactSlightlyHighMax.status).toBe('slightly_high');
    expect(exactSlightlyHighMax.color).toBe('yellow');
    expect(exactSlightlyHighMax.isFair).toBe(false);

    const overpricedBoundary = evaluateFairPrice({ ...base, askingPrice: 130_001 });
    expect(overpricedBoundary.status).toBe('overpriced');
    expect(overpricedBoundary.label).toBe('Indikasi Harga Gorengan');
    expect(overpricedBoundary.color).toBe('red');
    expect(overpricedBoundary.isFair).toBe(false);
  });

  it('handles IEEE-754 floating-point boundary without false yellow warning', () => {
    // 140.000 * 1.15 = 160999.99999999997 in JS float arithmetic
    const res = evaluateFairPrice({
      retailPrice: 350_000,
      condition: 'good',
      age: 'under_1y',
      brandTier: 'local_mid',
      askingPrice: 161_000,
    });
    expect(res.status).toBe('fair');
  });

  it('throws RangeError for invalid retail or asking prices', () => {
    expect(() =>
      evaluateFairPrice({
        retailPrice: 0,
        condition: 'good',
        age: 'under_1y',
        brandTier: 'local_mid',
        askingPrice: 50_000,
      })
    ).toThrow(RangeError);

    expect(() =>
      evaluateFairPrice({
        retailPrice: 200_000,
        condition: 'good',
        age: 'under_1y',
        brandTier: 'local_mid',
        askingPrice: -10_000,
      })
    ).toThrow(RangeError);
  });

  it('matches exact ECO_IMPACT_BY_CATEGORY values from Section 6', () => {
    expect(calculateEcoImpact('atasan')).toEqual({ waterLiters: 2700, co2Kg: 6 });
    expect(calculateEcoImpact('bawahan')).toEqual({ waterLiters: 6500, co2Kg: 18 });
    expect(calculateEcoImpact('outerwear')).toEqual({ waterLiters: 5500, co2Kg: 16 });
    expect(calculateEcoImpact('sepatu')).toEqual({ waterLiters: 8000, co2Kg: 14 });
    expect(calculateEcoImpact('tas')).toEqual({ waterLiters: 4000, co2Kg: 10 });
  });
});

describe('Currency & Number Formatting', () => {
  it('formats Rupiah cleanly as Rp 125.000', () => {
    expect(formatRupiah(125_000)).toBe('Rp 125.000');
    expect(formatRupiah(45_000)).toBe('Rp 45.000');
    expect(formatRupiah(2_450_000)).toBe('Rp 2.450.000');
    expect(formatRupiah(0)).toBe('Rp 0');
  });

  it('formats Indonesian numbers with dot thousand separators', () => {
    expect(formatNumberID(2700)).toBe('2.700');
    expect(formatNumberID(3942000)).toBe('3.942.000');
  });
});

describe('Mock Data Specifications (Section 7)', () => {
  it('provides 12 regular items with brandTier and 5 Ruang Tawar items', () => {
    expect(MOCK_REGULAR_ITEMS).toHaveLength(12);
    expect(MOCK_RUANG_TAWAR_ITEMS).toHaveLength(5);

    for (const item of MOCK_REGULAR_ITEMS) {
      expect(['fast_fashion', 'local_mid', 'premium']).toContain(item.brandTier);
      expect(item.price).toBeGreaterThanOrEqual(45_000);
      expect(item.price).toBeLessThanOrEqual(450_000);
    }
  });

  it('includes 1-2 Steal Deal items, 1-2 Indikasi Harga Gorengan items, and the rest Harga Wajar Verified', () => {
    const evaluations = MOCK_REGULAR_ITEMS.map((item) =>
      evaluateFairPrice({
        retailPrice: item.retailPrice,
        condition: item.condition,
        age: item.age,
        brandTier: item.brandTier,
        askingPrice: item.price,
      })
    );

    const stealDealCount = evaluations.filter((e) => e.status === 'steal_deal').length;
    const fairCount = evaluations.filter((e) => e.status === 'fair').length;
    const slightlyHighCount = evaluations.filter(
      (e) => e.status === 'slightly_high'
    ).length;
    const overpricedCount = evaluations.filter((e) => e.status === 'overpriced').length;

    expect(stealDealCount).toBeGreaterThanOrEqual(1);
    expect(stealDealCount).toBeLessThanOrEqual(2);
    expect(overpricedCount).toBeGreaterThanOrEqual(1);
    expect(overpricedCount).toBeLessThanOrEqual(2);
    expect(slightlyHighCount).toBe(0);
    expect(stealDealCount + fairCount + overpricedCount).toBe(12);
  });
});

describe('Zustand Store Actions (Marketplace & Sell Flow)', () => {
  beforeEach(() => {
    useLemariStore.getState().resetDemoData();
  });

  it('prepends newly published item via addItem into items catalog', () => {
    const added = useLemariStore.getState().addItem({
      title: 'Jaket Denim Lokal Vintage',
      brand: 'Public Culture',
      brandTier: 'local_mid',
      category: 'outerwear',
      size: 'L',
      condition: 'like_new',
      age: 'under_1y',
      retailPrice: 500_000,
      price: 275_000,
      story: 'Baru dipakai dua kali untuk acara kampus.',
      imageUrl: 'https://example.com/jacket.jpg',
    });

    const items = useLemariStore.getState().items;
    expect(items).toHaveLength(13);
    expect(items[0].id).toBe(added.id);
    expect(items[0].title).toBe('Jaket Denim Lokal Vintage');
  });

  it('enforces Tawar Tipis max 15% discount below asking price', () => {
    // prod-04 price is 125.000 -> min allowed 15% off = ceil(125000 * 0.85) = 106.250
    const tooLow = useLemariStore.getState().submitOffer('prod-04', 100_000);
    expect(tooLow.ok).toBe(false);
    expect(tooLow.error).toContain('15%');

    const validOffer = useLemariStore.getState().submitOffer('prod-04', 110_000);
    expect(validOffer.ok).toBe(true);
    expect(useLemariStore.getState().offers).toHaveLength(1);
  });
});
