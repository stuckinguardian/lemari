import { beforeEach, describe, expect, it } from 'vitest';
import { createMockRuangTawarItems } from '../data/mockRuangTawar';
import { selectCommunityEcoImpact, useLemariStore } from '../store/useLemariStore';
import {
  calculateAuctionEndsAt,
  formatCountdown,
  getMinimumNextAuctionBid,
  isAuctionEnded,
  validateAuctionBid,
  validateBidAskBid,
} from './ruangTawar';

describe('Ruang Tawar — Bid/Ask Validation & Matching', () => {
  beforeEach(() => {
    useLemariStore.getState().resetDemoData();
  });

  it('rejects zero, negative, <= highestBid, and >= lowestAsk bids', () => {
    const item = useLemariStore
      .getState()
      .ruangTawarItems.find((i) => i.id === 'rt-01')!;
    // rt-01: lowestAsk = 2.450.000, highestBid = 2.150.000
    expect(validateBidAskBid(item, 0).ok).toBe(false);
    expect(validateBidAskBid(item, -50_000).ok).toBe(false);
    expect(validateBidAskBid(item, 2_150_000).ok).toBe(false);
    expect(validateBidAskBid(item, 2_100_000).ok).toBe(false);
    expect(validateBidAskBid(item, 2_450_000).ok).toBe(false);
    expect(validateBidAskBid(item, 2_500_000).ok).toBe(false);

    const placeTooHigh = useLemariStore.getState().placeBid('rt-01', 2_450_000);
    expect(placeTooHigh.ok).toBe(false);
  });

  it('accepts valid bid strictly between highestBid and lowestAsk and persists it', () => {
    const res = useLemariStore.getState().placeBid('rt-01', 2_250_000);
    expect(res.ok).toBe(true);

    const updated = useLemariStore
      .getState()
      .ruangTawarItems.find((i) => i.id === 'rt-01')!;
    expect(updated.highestBid).toBe(2_250_000);
    expect(updated.bids[0].amount).toBe(2_250_000);
    expect(updated.bids[0].bidderName).toBe(
      useLemariStore.getState().currentUser.name
    );
  });

  it('matches instant sale on acceptHighestBid, marks sold, logs transaction, and blocks further bids', () => {
    const beforeTxCount = useLemariStore.getState().transactions.length;
    const beforeEco = selectCommunityEcoImpact(useLemariStore.getState());

    const tx = useLemariStore.getState().acceptHighestBid('rt-02');
    expect(tx).not.toBeNull();
    expect(tx?.amount).toBe(860_000);
    expect(tx?.source).toBe('ruang-tawar');
    expect(tx?.type).toBe('bid_win');

    const updated = useLemariStore
      .getState()
      .ruangTawarItems.find((i) => i.id === 'rt-02')!;
    expect(updated.isSold).toBe(true);
    expect(updated.matchedType).toBe('bid_accepted');
    expect(updated.finalPrice).toBe(860_000);
    expect(updated.winnerName).toBe('Fauzan M.');

    expect(useLemariStore.getState().transactions).toHaveLength(beforeTxCount + 1);
    const afterEco = selectCommunityEcoImpact(useLemariStore.getState());
    expect(afterEco.itemsSaved).toBe(beforeEco.itemsSaved + 1);

    // Subsequent bid or duplicate accept fails cleanly
    expect(useLemariStore.getState().placeBid('rt-02', 900_000).ok).toBe(false);
    expect(useLemariStore.getState().acceptHighestBid('rt-02')).toBeNull();
  });

  it('matches instant sale on buyAtAsk at lowestAsk price', () => {
    const tx = useLemariStore.getState().buyAtAsk('rt-03');
    expect(tx).not.toBeNull();
    expect(tx?.amount).toBe(1_450_000);
    expect(tx?.type).toBe('ask_match');

    const updated = useLemariStore
      .getState()
      .ruangTawarItems.find((i) => i.id === 'rt-03')!;
    expect(updated.isSold).toBe(true);
    expect(updated.matchedType).toBe('ask_bought');
    expect(updated.finalPrice).toBe(1_450_000);
  });
});

describe('Ruang Tawar — Timed Auction & Expiry Logic', () => {
  beforeEach(() => {
    useLemariStore.getState().resetDemoData();
  });

  it('formats countdown HH:MM:SS accurately and clamps negative ms to 00:00:00', () => {
    expect(formatCountdown(0)).toBe('00:00:00');
    expect(formatCountdown(-5000)).toBe('00:00:00');
    expect(formatCountdown(3_661_000)).toBe('01:01:01');
    expect(formatCountdown(18 * 3_600_000)).toBe('18:00:00');
  });

  it('enforces minimum bid increment and updates currentBid on active auction', () => {
    const auction = useLemariStore
      .getState()
      .ruangTawarItems.find((i) => i.id === 'rt-04')!;
    // rt-04: currentBid = 320.000, minIncrement = 10.000 -> min next = 330.000
    expect(getMinimumNextAuctionBid(auction)).toBe(330_000);

    const tooLow = useLemariStore.getState().placeBid('rt-04', 325_000);
    expect(tooLow.ok).toBe(false);

    const valid = useLemariStore.getState().placeBid('rt-04', 330_000);
    expect(valid.ok).toBe(true);

    const updated = useLemariStore
      .getState()
      .ruangTawarItems.find((i) => i.id === 'rt-04')!;
    expect(updated.currentBid).toBe(330_000);
    expect(updated.bids[0].amount).toBe(330_000);
  });

  it('blocks new bids after endsAt and finalizes winner/finalPrice idempotently', () => {
    const auction = useLemariStore
      .getState()
      .ruangTawarItems.find((i) => i.id === 'rt-05')!;
    const afterExpiryMs = new Date(auction.endsAt!).getTime() + 5_000;

    expect(isAuctionEnded(auction, afterExpiryMs)).toBe(true);
    expect(validateAuctionBid(auction, 500_000, afterExpiryMs).ok).toBe(false);

    const beforeTxCount = useLemariStore.getState().transactions.length;
    const bidAfterEnd = useLemariStore
      .getState()
      .placeBid('rt-05', 500_000, afterExpiryMs);
    expect(bidAfterEnd.ok).toBe(false);

    const finalized = useLemariStore
      .getState()
      .ruangTawarItems.find((i) => i.id === 'rt-05')!;
    expect(finalized.auctionEnded).toBe(true);
    expect(finalized.isSold).toBe(true);
    expect(finalized.winnerName).toBe('Reza A.');
    expect(finalized.finalPrice).toBe(450_000);
    expect(useLemariStore.getState().transactions).toHaveLength(beforeTxCount + 1);

    // Calling finalizeAuction again must be idempotent
    expect(
      useLemariStore.getState().finalizeAuction('rt-05', afterExpiryMs)
    ).toBeNull();
    expect(useLemariStore.getState().transactions).toHaveLength(beforeTxCount + 1);
  });

  it('re-seeds expired demo auctions relative to current load time while keeping live ones intact', () => {
    const baseNow = Date.now();
    const seeded = createMockRuangTawarItems(baseNow);
    // Force rt-04 into expired state, keep rt-05 live
    const modified = seeded.map((item) =>
      item.id === 'rt-04'
        ? {
            ...item,
            endsAt: new Date(baseNow - 60_000).toISOString(),
            auctionEnded: true,
            isSold: true,
            winnerName: 'Laras S.',
            finalPrice: 320_000,
          }
        : item
    );
    const liveRt05EndsAt = modified.find((i) => i.id === 'rt-05')!.endsAt;

    useLemariStore.setState({ ruangTawarItems: modified });
    useLemariStore.getState().reseedExpiredDemoAuctions(baseNow);

    const after = useLemariStore.getState().ruangTawarItems;
    const reseededRt04 = after.find((i) => i.id === 'rt-04')!;
    const intactRt05 = after.find((i) => i.id === 'rt-05')!;

    expect(reseededRt04.auctionEnded).toBe(false);
    expect(reseededRt04.isSold).toBe(false);
    expect(reseededRt04.winnerName).toBeUndefined();
    expect(new Date(reseededRt04.endsAt!).getTime()).toBeGreaterThan(baseNow);
    expect(intactRt05.endsAt).toBe(liveRt05EndsAt);
  });
});

describe('Ruang Tawar — Listing Creation & Own-Listing Guard', () => {
  beforeEach(() => {
    useLemariStore.getState().resetDemoData();
  });

  it('calculates absolute ISO endsAt timestamps accurately for 6/12/24/48 hours', () => {
    const baseMs = Date.UTC(2026, 11, 1, 12, 0, 0);
    expect(calculateAuctionEndsAt(6, baseMs)).toBe('2026-12-01T18:00:00.000Z');
    expect(calculateAuctionEndsAt(12, baseMs)).toBe('2026-12-02T00:00:00.000Z');
    expect(calculateAuctionEndsAt(24, baseMs)).toBe('2026-12-02T12:00:00.000Z');
    expect(calculateAuctionEndsAt(48, baseMs)).toBe('2026-12-03T12:00:00.000Z');
    expect(() => calculateAuctionEndsAt(0, baseMs)).toThrow(RangeError);
    expect(() => calculateAuctionEndsAt(-6, baseMs)).toThrow(RangeError);
  });

  it('creates a Bursa Tawar listing with no bids and keeps it out of Jelajah items', () => {
    const regularCountBefore = useLemariStore.getState().items.length;

    const created = useLemariStore.getState().addRuangTawarItem({
      mechanism: 'bid_ask',
      title: 'Jaket Harrington Vintage 80s',
      brand: 'Baracuta Vintage',
      category: 'outerwear',
      size: 'L',
      condition: 'good',
      story: 'Koleksi ayah dari tahun 80-an, bahan masih tebal.',
      imageUrl: 'https://example.com/harrington.jpg',
      isVintageOrRare: true,
      lowestAsk: 1_650_000,
    });

    expect(created.mechanism).toBe('bid_ask');
    expect(created.lowestAsk).toBe(1_650_000);
    expect(created.highestBid).toBeUndefined();
    expect(created.bids).toHaveLength(0);
    expect(created.isVintageOrRare).toBe(true);

    expect(useLemariStore.getState().items).toHaveLength(regularCountBefore);
    expect(useLemariStore.getState().ruangTawarItems[0].id).toBe(created.id);
  });

  it('creates a Lelang listing with absolute endsAt and keeps it out of Jelajah items', () => {
    const baseMs = Date.UTC(2026, 11, 1, 10, 0, 0);
    const regularCountBefore = useLemariStore.getState().items.length;

    const created = useLemariStore.getState().addRuangTawarItem(
      {
        mechanism: 'auction',
        title: 'Sepatu Boots Kulit Handmade Arsip',
        brand: 'Sagara',
        category: 'sepatu',
        size: '42',
        condition: 'like_new',
        story: 'Custom order terbatas, baru dipakai 2 kali.',
        imageUrl: 'https://example.com/boots.jpg',
        isVintageOrRare: true,
        startingPrice: 100_000,
        durationHours: 12,
        minIncrement: 25_000,
      },
      baseMs
    );

    expect(created.mechanism).toBe('auction');
    expect(created.startingPrice).toBe(100_000);
    expect(created.minIncrement).toBe(25_000);
    expect(created.endsAt).toBe('2026-12-01T22:00:00.000Z');
    expect(created.bids).toHaveLength(0);
    expect(getMinimumNextAuctionBid(created)).toBe(100_000);
    expect(isAuctionEnded(created, baseMs + 60_000)).toBe(false);
    expect(useLemariStore.getState().items).toHaveLength(regularCountBefore);
  });

  it('prevents a seller from bidding on or buying their own Ruang Tawar listing', () => {
    const bidAskOwn = useLemariStore.getState().addRuangTawarItem({
      mechanism: 'bid_ask',
      title: 'Kemeja Tenun Kolektor',
      brand: 'Sejauh Mata Memandang',
      category: 'atasan',
      size: 'M',
      condition: 'like_new',
      story: 'Edisi terbatas pameran Jakarta.',
      imageUrl: 'https://example.com/tenun.jpg',
      isVintageOrRare: true,
      lowestAsk: 900_000,
    });

    const bidOwnRes = useLemariStore.getState().placeBid(bidAskOwn.id, 700_000);
    expect(bidOwnRes.ok).toBe(false);
    expect(bidOwnRes.error).toContain('sendiri');
    expect(useLemariStore.getState().buyAtAsk(bidAskOwn.id)).toBeNull();

    const auctionOwn = useLemariStore.getState().addRuangTawarItem({
      mechanism: 'auction',
      title: 'Tas Kamera Kulit Vintage',
      brand: 'Ona Vintage',
      category: 'tas',
      size: 'One Size',
      condition: 'good',
      story: 'Patina kulit cokelat sangat rapi.',
      imageUrl: 'https://example.com/bag.jpg',
      isVintageOrRare: true,
      startingPrice: 75_000,
      durationHours: 24,
      minIncrement: 10_000,
    });

    const auctionOwnRes = useLemariStore
      .getState()
      .placeBid(auctionOwn.id, 75_000);
    expect(auctionOwnRes.ok).toBe(false);
    expect(auctionOwnRes.error).toContain('sendiri');
  });
});
