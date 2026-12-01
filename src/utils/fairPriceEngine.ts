import {
  BrandTier,
  Category,
  ECO_IMPACT_BY_CATEGORY,
  EcoImpact,
  FairPriceInput,
  FairPriceResult,
  FairPriceSuggestionInput,
  FairPriceSuggestionResult,
  ItemAge,
  ItemCondition,
} from '../types/lemari';

export const CONDITION_MULTIPLIERS: Record<ItemCondition, number> = {
  bnwt: 0.7,
  like_new: 0.55,
  good: 0.4,
  fair: 0.25,
};

export const AGE_MULTIPLIERS: Record<ItemAge, number> = {
  under_1y: 1.0,
  '1_to_2y': 0.9,
  over_2y: 0.8,
};

export const BRAND_TIER_MULTIPLIERS: Record<BrandTier, number> = {
  fast_fashion: 0.8,
  local_mid: 1.0,
  premium: 1.15,
};

export const FAIR_RANGE_TOLERANCE = 0.15;
export const SLIGHTLY_HIGH_MAX_MARKUP = 0.3;

/**
 * Menghitung rekomendasi harga wajar (#antigorenggoreng) berdasarkan harga ritel baru,
 * kondisi barang, usia pemakaian, dan brand tier sesuai spesifikasi Lemari Section 4.2.
 * Kategori tidak memengaruhi rumus harga.
 */
export function calculateSuggestedFairPrice(
  input: FairPriceSuggestionInput
): FairPriceSuggestionResult {
  const { retailPrice, condition, age, brandTier } = input;

  if (!Number.isFinite(retailPrice) || retailPrice <= 0) {
    throw new RangeError('Estimasi harga ritel baru harus lebih besar dari 0.');
  }

  const conditionMultiplier = CONDITION_MULTIPLIERS[condition];
  const ageMultiplier = AGE_MULTIPLIERS[age];
  const brandTierMultiplier = BRAND_TIER_MULTIPLIERS[brandTier];

  const suggestedPrice = Math.round(
    retailPrice * conditionMultiplier * ageMultiplier * brandTierMultiplier
  );
  const minFairPrice = Math.round(suggestedPrice * (1 - FAIR_RANGE_TOLERANCE));
  const maxFairPrice = Math.round(suggestedPrice * (1 + FAIR_RANGE_TOLERANCE));
  const slightlyHighMaxPrice = Math.round(
    suggestedPrice * (1 + SLIGHTLY_HIGH_MAX_MARKUP)
  );

  return {
    suggestedPrice,
    minFairPrice,
    maxFairPrice,
    slightlyHighMaxPrice,
    conditionMultiplier,
    ageMultiplier,
    brandTierMultiplier,
  };
}

/**
 * Mengevaluasi apakah harga jual termasuk Steal Deal / Super Ramah (<85%),
 * Harga Wajar Verified (85%-115%), Agak Tinggi (>115%-130%),
 * atau Indikasi Harga Gorengan (>130%).
 */
export function evaluateFairPrice(input: FairPriceInput): FairPriceResult {
  const { askingPrice } = input;

  if (!Number.isFinite(askingPrice) || askingPrice < 0) {
    throw new RangeError('Harga jual tidak boleh negatif.');
  }

  const suggestion = calculateSuggestedFairPrice(input);
  const { suggestedPrice, minFairPrice, maxFairPrice, slightlyHighMaxPrice } =
    suggestion;

  const rawMarkup =
    suggestedPrice > 0
      ? ((askingPrice - suggestedPrice) / suggestedPrice) * 100
      : 0;
  const markupPercent = Math.round(rawMarkup * 10) / 10;

  if (askingPrice < minFairPrice) {
    return {
      ...suggestion,
      status: 'steal_deal',
      label: 'Steal Deal / Super Ramah',
      color: 'green',
      isFair: true,
      markupPercent,
    };
  }

  if (askingPrice <= maxFairPrice) {
    return {
      ...suggestion,
      status: 'fair',
      label: 'Harga Wajar Verified',
      color: 'green',
      isFair: true,
      markupPercent,
    };
  }

  if (askingPrice <= slightlyHighMaxPrice) {
    return {
      ...suggestion,
      status: 'slightly_high',
      label: 'Agak Tinggi',
      color: 'yellow',
      isFair: false,
      markupPercent,
    };
  }

  return {
    ...suggestion,
    status: 'overpriced',
    label: 'Indikasi Harga Gorengan',
    color: 'red',
    isFair: false,
    markupPercent,
  };
}

/**
 * Mengambil estimasi dampak lingkungan (air & CO2) per kategori barang.
 */
export function calculateEcoImpact(category: Category): EcoImpact {
  return ECO_IMPACT_BY_CATEGORY[category];
}
