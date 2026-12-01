import { RuangTawarItem } from '../types/lemari';
import { formatRupiah } from './format';

export type BidValidationResult =
  | { ok: true }
  | { ok: false; error: string };

/**
 * Menghitung timestamp absolut ISO untuk akhir lelang berdasarkan durasi (jam).
 */
export function calculateAuctionEndsAt(
  durationHours: number,
  nowMs: number = Date.now()
): string {
  if (!Number.isFinite(durationHours) || durationHours <= 0) {
    throw new RangeError('Durasi lelang harus lebih besar dari 0 jam.');
  }
  return new Date(nowMs + durationHours * 60 * 60 * 1000).toISOString();
}

/**
 * Mengembalikan sisa waktu lelang dalam milidetik (minimal 0).
 */
export function getRemainingMs(
  endsAt: string | undefined,
  nowMs: number = Date.now()
): number {
  if (!endsAt) return 0;
  const targetMs = new Date(endsAt).getTime();
  if (!Number.isFinite(targetMs)) return 0;
  return Math.max(0, targetMs - nowMs);
}

/**
 * Menentukan apakah item lelang sudah berakhir.
 */
export function isAuctionEnded(
  item: Pick<RuangTawarItem, 'mechanism' | 'endsAt' | 'auctionEnded'>,
  nowMs: number = Date.now()
): boolean {
  if (item.mechanism !== 'auction') return false;
  if (item.auctionEnded) return true;
  return getRemainingMs(item.endsAt, nowMs) <= 0;
}

/**
 * Memformat sisa milidetik menjadi HH:MM:SS (selalu dua digit per bagian).
 */
export function formatCountdown(remainingMs: number): string {
  const safeMs = Math.max(0, Math.floor(remainingMs));
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Menghitung nominal bid minimum berikutnya untuk lelang singkat.
 */
export function getMinimumNextAuctionBid(item: RuangTawarItem): number {
  const minIncrement = item.minIncrement ?? 10_000;
  if (item.bids.length > 0 && item.currentBid !== undefined) {
    return item.currentBid + minIncrement;
  }
  return item.startingPrice ?? 50_000;
}

/**
 * Validasi penawaran Bid/Ask (Bursa Tawar): penjual tidak boleh bid barang sendiri,
 * nominal harus positif, di bawah Ask Terendah, dan di atas Bid Tertinggi saat ini.
 */
export function validateBidAskBid(
  item: RuangTawarItem,
  amount: number,
  bidderId?: string
): BidValidationResult {
  if (bidderId && item.seller.id === bidderId) {
    return {
      ok: false,
      error: 'Kamu tidak bisa memasang bid pada barang milikmu sendiri.',
    };
  }
  if (item.isSold) {
    return { ok: false, error: 'Barang ini sudah terjual.' };
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: 'Nominal bid harus lebih besar dari Rp 0.' };
  }
  if (item.lowestAsk !== undefined && amount >= item.lowestAsk) {
    return {
      ok: false,
      error:
        'Bid harus di bawah Ask Terendah. Gunakan "Beli di Harga Ask" untuk pembelian instan.',
    };
  }
  if (item.highestBid !== undefined && amount <= item.highestBid) {
    return {
      ok: false,
      error: `Bid harus lebih tinggi dari Bid Tertinggi saat ini (${formatRupiah(item.highestBid)}).`,
    };
  }
  return { ok: true };
}

/**
 * Validasi penawaran Lelang Singkat: penjual tidak boleh bid barang sendiri,
 * lelang harus masih aktif, dan nominal memenuhi bid minimum berikutnya.
 */
export function validateAuctionBid(
  item: RuangTawarItem,
  amount: number,
  nowMs: number = Date.now(),
  bidderId?: string
): BidValidationResult {
  if (bidderId && item.seller.id === bidderId) {
    return {
      ok: false,
      error: 'Kamu tidak bisa memasang bid pada barang milikmu sendiri.',
    };
  }
  if (item.isSold || isAuctionEnded(item, nowMs)) {
    return {
      ok: false,
      error: 'Lelang sudah berakhir. Tidak dapat memasang bid lagi.',
    };
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: 'Nominal bid harus lebih besar dari Rp 0.' };
  }
  const minBid = getMinimumNextAuctionBid(item);
  if (amount < minBid) {
    return {
      ok: false,
      error: `Bid minimal untuk lelang ini adalah ${formatRupiah(minBid)}.`,
    };
  }
  return { ok: true };
}
