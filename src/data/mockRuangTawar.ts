import { RuangTawarItem } from '../types/lemari';

export const DEMO_AUCTION_DURATION_HOURS: Record<string, number> = {
  'rt-04': 18,
  'rt-05': 9,
};

export function createMockRuangTawarItems(
  nowMs: number = Date.now()
): RuangTawarItem[] {
  const hoursFromNowIso = (hours: number) =>
    new Date(nowMs + hours * 60 * 60 * 1000).toISOString();

  return [
    {
      id: 'rt-01',
      mechanism: 'bid_ask',
      title: 'Detroit Jacket J97 Moss Green (1999)',
      brand: 'Carhartt Vintage',
      category: 'outerwear',
      size: 'L',
      condition: 'good',
      story:
        'Koleksi pribadi rilisan akhir 90-an dengan patina alami di lengan dan kerah korduroi cokelat yang masih sangat kokoh.',
      imageUrl:
        'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=800&q=80',
      seller: { id: 'sel-rt-1', name: 'Bima Sakti', city: 'Jakarta Selatan', rating: 5.0 },
      lowestAsk: 2450000,
      highestBid: 2150000,
      bids: [
        {
          id: 'bid-101',
          bidderName: 'Hendra K.',
          amount: 2150000,
          createdAt: '2026-11-30T14:00:00.000Z',
        },
        {
          id: 'bid-102',
          bidderName: 'Rizky P.',
          amount: 1950000,
          createdAt: '2026-11-29T18:20:00.000Z',
        },
      ],
    },
    {
      id: 'rt-02',
      mechanism: 'bid_ask',
      title: 'Retrograde Velocity Archive Edition',
      brand: 'Compass',
      category: 'sepatu',
      size: '42',
      condition: 'bnwt',
      story:
        'Deadstock lengkap dengan boks edisi khusus dan tali cadangan. Disimpan di dalam kotak akrilik bebas lembap sejak hari rilis.',
      imageUrl:
        'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80',
      seller: { id: 'sel-rt-2', name: 'Yudha Pratama', city: 'Bandung', rating: 4.9 },
      lowestAsk: 980000,
      highestBid: 860000,
      bids: [
        {
          id: 'bid-201',
          bidderName: 'Fauzan M.',
          amount: 860000,
          createdAt: '2026-11-30T11:15:00.000Z',
        },
      ],
    },
    {
      id: 'rt-03',
      mechanism: 'bid_ask',
      title: '501 Selvedge Vintage 90s Made in USA',
      brand: "Levi's",
      category: 'bawahan',
      size: '32',
      condition: 'good',
      story:
        'Denim legendaris dengan fades honeycombs alami dan red tab utuh. Tidak ada tambalan atau sobek di bagian selangkangan.',
      imageUrl:
        'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=800&q=80',
      seller: { id: 'sel-rt-3', name: 'Taufik Hidayat', city: 'Surabaya', rating: 4.9 },
      lowestAsk: 1450000,
      highestBid: 1200000,
      bids: [
        {
          id: 'bid-301',
          bidderName: 'Adit N.',
          amount: 1200000,
          createdAt: '2026-11-29T21:00:00.000Z',
        },
      ],
    },
    {
      id: 'rt-04',
      mechanism: 'auction',
      title: 'Kebaya Panjang Tenun Tangan Edisi Terbatas',
      brand: 'Sejauh Mata Memandang',
      category: 'atasan',
      size: 'M',
      condition: 'like_new',
      story:
        'Dipakai satu kali saat pameran budaya di Jogja. Ditenun dengan pewarna alam dan dirawat dengan cuci kering ramah lingkungan.',
      imageUrl:
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
      seller: { id: 'sel-rt-4', name: 'Kirana Ayu', city: 'Yogyakarta', rating: 5.0 },
      startingPrice: 50000,
      currentBid: 320000,
      minIncrement: 10000,
      endsAt: hoursFromNowIso(DEMO_AUCTION_DURATION_HOURS['rt-04']),
      bids: [
        {
          id: 'bid-401',
          bidderName: 'Laras S.',
          amount: 320000,
          createdAt: '2026-11-30T15:10:00.000Z',
        },
        {
          id: 'bid-402',
          bidderName: 'Dian R.',
          amount: 290000,
          createdAt: '2026-11-30T12:00:00.000Z',
        },
      ],
    },
    {
      id: 'rt-05',
      mechanism: 'auction',
      title: 'Tanker Shoulder Bag Sage Green (Early 2000s)',
      brand: 'Porter Yoshida',
      category: 'tas',
      size: 'One Size',
      condition: 'good',
      story:
        'Tas nilon flight-jacket khas Jepang dengan interior oranye yang masih bersih dan kancing snap asli masih mulus.',
      imageUrl:
        'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
      seller: { id: 'sel-rt-5', name: 'Andre Wijaya', city: 'Jakarta Pusat', rating: 4.8 },
      startingPrice: 50000,
      currentBid: 450000,
      minIncrement: 10000,
      endsAt: hoursFromNowIso(DEMO_AUCTION_DURATION_HOURS['rt-05']),
      bids: [
        {
          id: 'bid-501',
          bidderName: 'Reza A.',
          amount: 450000,
          createdAt: '2026-11-30T16:45:00.000Z',
        },
      ],
    },
  ];
}

export const MOCK_RUANG_TAWAR_ITEMS: RuangTawarItem[] = createMockRuangTawarItems();
