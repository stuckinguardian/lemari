import { beforeEach, describe, expect, it } from 'vitest';
import {
  selectPersonalEcoImpact,
  useLemariStore,
} from '../store/useLemariStore';
import { useToastStore } from '../store/useToastStore';
import { ECO_IMPACT_BY_CATEGORY } from '../types/lemari';

describe('Profil & Jejak Hijau — Store & Personal Eco-Impact', () => {
  beforeEach(() => {
    useLemariStore.getState().resetDemoData();
    useToastStore.getState().clearToasts();
  });

  it('computes personal eco-impact from user purchases only using ECO_IMPACT_BY_CATEGORY', () => {
    const initial = selectPersonalEcoImpact(useLemariStore.getState());
    // Seed transactions: 1 atasan (2700 L, 6 kg) + 1 sepatu (8000 L, 14 kg)
    expect(initial.itemsCount).toBe(2);
    expect(initial.boughtCount).toBe(2);
    expect(initial.soldCount).toBe(0);
    expect(initial.waterLiters).toBe(
      ECO_IMPACT_BY_CATEGORY.atasan.waterLiters +
        ECO_IMPACT_BY_CATEGORY.sepatu.waterLiters
    );
    expect(initial.co2Kg).toBe(
      ECO_IMPACT_BY_CATEGORY.atasan.co2Kg + ECO_IMPACT_BY_CATEGORY.sepatu.co2Kg
    );

    // Buy 1 outerwear from Jelajah (counts toward personal eco-impact)
    // + accept highest bid on a seller listing (tracks soldCount, does NOT add to purchase eco-impact)
    useLemariStore.getState().buyItem('prod-03');
    useLemariStore.getState().acceptHighestBid('rt-01');

    const updated = selectPersonalEcoImpact(useLemariStore.getState());
    expect(updated.itemsCount).toBe(3);
    expect(updated.boughtCount).toBe(3);
    expect(updated.soldCount).toBe(1);
    expect(updated.waterLiters).toBe(
      initial.waterLiters + ECO_IMPACT_BY_CATEGORY.outerwear.waterLiters
    );
    expect(updated.co2Kg).toBe(
      initial.co2Kg + ECO_IMPACT_BY_CATEGORY.outerwear.co2Kg
    );
  });

  it('records full transaction metadata for Beli Langsung, Beli di Harga Ask, and Bursa Tawar match', () => {
    const { currentUser } = useLemariStore.getState();

    // 1. Beli Langsung
    const directTx = useLemariStore.getState().buyItem('prod-01');
    expect(directTx).not.toBeNull();
    expect(directTx?.sourceType).toBe('Beli Langsung');
    expect(directTx?.role).toBe('buyer');
    expect(directTx?.buyerId).toBe(currentUser.id);
    expect(directTx?.imageUrl).toBeTruthy();

    // 2. Beli di Harga Ask
    const askTx = useLemariStore.getState().buyAtAsk('rt-02');
    expect(askTx).not.toBeNull();
    expect(askTx?.sourceType).toBe('Bursa Tawar');
    expect(askTx?.role).toBe('buyer');
    expect(askTx?.buyerId).toBe(currentUser.id);
    expect(askTx?.imageUrl).toBeTruthy();

    // 3. Bursa Tawar bid match where currentUser is the winning bidder
    const bidRes = useLemariStore.getState().placeBid('rt-03', 1_300_000);
    expect(bidRes.ok).toBe(true);
    const matchTx = useLemariStore.getState().acceptHighestBid('rt-03');
    expect(matchTx).not.toBeNull();
    expect(matchTx?.sourceType).toBe('Bursa Tawar');
    expect(matchTx?.role).toBe('buyer');
    expect(matchTx?.buyerId).toBe(currentUser.id);
    expect(matchTx?.amount).toBe(1_300_000);
  });

  it('records Lelang transaction once when auction ends with user as highest bidder (no duplicates)', () => {
    const { currentUser } = useLemariStore.getState();
    const auction = useLemariStore
      .getState()
      .ruangTawarItems.find((i) => i.id === 'rt-04')!;

    // User places winning bid
    const bidRes = useLemariStore.getState().placeBid('rt-04', 350_000);
    expect(bidRes.ok).toBe(true);

    const afterExpiryMs = new Date(auction.endsAt!).getTime() + 10_000;
    const tx1 = useLemariStore.getState().finalizeAuction('rt-04', afterExpiryMs);
    expect(tx1).not.toBeNull();
    expect(tx1?.sourceType).toBe('Lelang');
    expect(tx1?.role).toBe('buyer');
    expect(tx1?.buyerId).toBe(currentUser.id);
    expect(tx1?.amount).toBe(350_000);
    expect(tx1?.imageUrl).toBe(auction.imageUrl);

    // Calling finalizeAuction again or after simulated refresh state must NOT create duplicates
    const tx2 = useLemariStore.getState().finalizeAuction('rt-04', afterExpiryMs + 5_000);
    expect(tx2).toBeNull();

    const lelangTxsForRt04 = useLemariStore
      .getState()
      .transactions.filter((t) => t.itemId === 'rt-04' && t.sourceType === 'Lelang');
    expect(lelangTxsForRt04).toHaveLength(1);
  });

  it('records bidderId on placeBid and buyerId on submitOffer', () => {
    const { currentUser } = useLemariStore.getState();

    useLemariStore.getState().placeBid('rt-01', 2_250_000);
    const rtItem = useLemariStore
      .getState()
      .ruangTawarItems.find((i) => i.id === 'rt-01')!;
    expect(rtItem.bids[0].bidderId).toBe(currentUser.id);
    expect(rtItem.bids[0].bidderName).toBe(currentUser.name);

    useLemariStore.getState().submitOffer('prod-01', 80_000);
    const offer = useLemariStore.getState().offers[0];
    expect(offer.buyerId).toBe(currentUser.id);
    expect(offer.buyerName).toBe(currentUser.name);
    expect(offer.status).toBe('pending');
  });

  it('resets all demo data back to initial seed state on resetDemoData', () => {
    useLemariStore.getState().addItem({
      title: 'Kaos Tambahan',
      brand: 'Erigo',
      brandTier: 'local_mid',
      category: 'atasan',
      size: 'M',
      condition: 'good',
      age: 'under_1y',
      retailPrice: 150_000,
      price: 60_000,
      story: 'Test reset.',
      imageUrl: 'https://example.com/a.jpg',
    });
    useLemariStore.getState().submitOffer('prod-01', 80_000);
    useLemariStore.getState().buyItem('prod-02');

    expect(useLemariStore.getState().items).toHaveLength(13);
    expect(useLemariStore.getState().offers).toHaveLength(1);
    expect(useLemariStore.getState().transactions).toHaveLength(3);

    useLemariStore.getState().resetDemoData();

    expect(useLemariStore.getState().items).toHaveLength(12);
    expect(useLemariStore.getState().offers).toHaveLength(0);
    expect(useLemariStore.getState().transactions).toHaveLength(2);
    expect(useLemariStore.getState().ruangTawarItems).toHaveLength(5);
  });
});

describe('Toast Notification Store', () => {
  beforeEach(() => {
    useToastStore.getState().clearToasts();
  });

  it('adds, caps at 3, and dismisses toast notifications', () => {
    const id1 = useToastStore.getState().showToast('Satu', 'success');
    useToastStore.getState().showToast('Dua', 'info');
    useToastStore.getState().showToast('Tiga', 'error');
    useToastStore.getState().showToast('Empat', 'success');

    const toasts = useToastStore.getState().toasts;
    expect(toasts).toHaveLength(3);
    expect(toasts.map((t) => t.message)).toEqual(['Dua', 'Tiga', 'Empat']);

    useToastStore.getState().dismissToast(toasts[0].id);
    expect(useToastStore.getState().toasts).toHaveLength(2);

    // Dismissing unknown id is safe
    useToastStore.getState().dismissToast(id1);
    expect(useToastStore.getState().toasts).toHaveLength(2);
  });
});
