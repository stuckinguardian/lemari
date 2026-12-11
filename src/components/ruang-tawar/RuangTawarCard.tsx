import { useState } from 'react';
import { ArrowRightLeft, Gavel, Shirt, Trophy } from 'lucide-react';
import { RuangTawarItem } from '../../types/lemari';
import { formatRupiah } from '../../utils/format';
import { isAuctionEnded } from '../../utils/ruangTawar';
import { Badge, Card } from '../ui';
import { CountdownTimer } from './CountdownTimer';

interface RuangTawarCardProps {
  item: RuangTawarItem;
  onSelect: (itemId: string) => void;
  onAuctionExpire?: (itemId: string) => void;
}

export function RuangTawarCard({
  item,
  onSelect,
  onAuctionExpire,
}: RuangTawarCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const auctionEnded =
    item.mechanism === 'auction' && isAuctionEnded(item);
  const isCompleted = Boolean(item.isSold) || auctionEnded;

  return (
    <Card
      padding="none"
      interactive
      className="overflow-hidden flex flex-col group cursor-pointer border-lemari-oak/20"
      onClick={() => onSelect(item.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item.id);
        }
      }}
    >
      {/* 4:3 Curated Photo */}
      <div className="relative aspect-[4/3] bg-lemari-wood-tint/50 overflow-hidden">
        {!imgFailed && item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            sizes="(max-width: 479px) 92vw, (max-width: 1023px) 46vw, 360px"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-lemari-walnut/60 gap-2 p-4">
            <Shirt className="w-10 h-10 opacity-50" />
            <span className="text-xs text-center">{item.brand}</span>
          </div>
        )}

        {/* Mechanism Pill Overlay */}
        <div className="absolute top-2.5 left-2.5">
          {item.mechanism === 'bid_ask' ? (
            <Badge
              variant="overlay"
              size="sm"
              icon={<ArrowRightLeft className="w-3 h-3" />}
            >
              Bursa Tawar
            </Badge>
          ) : (
            <Badge
              variant="overlay"
              size="sm"
              icon={<Gavel className="w-3 h-3" />}
            >
              Lelang Singkat
            </Badge>
          )}
        </div>

        {isCompleted ? (
          <div className="absolute inset-0 bg-lemari-walnut/60 flex items-center justify-center p-3">
            <Badge variant="overlay" size="md" className="uppercase tracking-wide font-semibold">
              {item.mechanism === 'auction' && !item.isSold
                ? 'Lelang Berakhir'
                : 'Terjual / Match'}
            </Badge>
          </div>
        ) : null}
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5 min-w-0">
        {item.mechanism === 'bid_ask' ? (
          <div className="space-y-2">
            <div className="grid grid-cols-[1fr_1fr_auto] gap-2 rounded-xl bg-lemari-bg border border-lemari-border p-2.5 items-center">
              <div className="min-w-0">
                <span className="block text-[10px] uppercase tracking-wide text-lemari-muted">
                  Ask Terendah
                </span>
                <span className="font-numeric text-xs sm:text-sm font-bold text-lemari-text truncate block">
                  {item.lowestAsk ? formatRupiah(item.lowestAsk) : '-'}
                </span>
              </div>
              <div className="min-w-0 border-l border-lemari-border pl-2">
                <span className="block text-[10px] uppercase tracking-wide text-lemari-muted">
                  Bid Tertinggi
                </span>
                <span className="font-numeric text-xs sm:text-sm font-bold text-lemari-accent-text truncate block">
                  {item.highestBid ? formatRupiah(item.highestBid) : 'Belum ada'}
                </span>
              </div>
              <span className="text-xs font-semibold text-lemari-muted shrink-0 pl-1">
                {item.size}
              </span>
            </div>

            <div
              title={item.title}
              className="text-xs text-lemari-muted truncate leading-snug"
            >
              <span>{item.brand}</span>
              <span> · {item.title}</span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-lemari-muted">
              <span className="font-numeric">{item.bids.length} penawaran</span>
              {item.isSold && item.finalPrice ? (
                <span className="font-numeric font-semibold text-lemari-primary">
                  Match: {formatRupiah(item.finalPrice)}
                </span>
              ) : (
                <span className="text-lemari-walnut font-medium">Lihat bursa →</span>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="rounded-xl bg-lemari-bg border border-lemari-border p-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="block text-[10px] uppercase tracking-wide text-lemari-muted">
                  {item.bids.length > 0 ? 'Bid Saat Ini' : 'Harga Awal'}
                </span>
                <span className="font-numeric text-sm sm:text-base font-bold text-lemari-text">
                  {formatRupiah(item.currentBid ?? item.startingPrice ?? 50000)}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <CountdownTimer
                  endsAt={item.endsAt}
                  isEnded={item.auctionEnded}
                  variant="badge"
                  onExpire={
                    onAuctionExpire ? () => onAuctionExpire(item.id) : undefined
                  }
                />
                <span className="text-xs font-semibold text-lemari-muted">
                  {item.size}
                </span>
              </div>
            </div>

            <div
              title={item.title}
              className="text-xs text-lemari-muted truncate leading-snug"
            >
              <span>{item.brand}</span>
              <span> · {item.title}</span>
            </div>

            {auctionEnded ? (
              <div className="flex items-center justify-between gap-2 text-[11px] text-lemari-walnut font-medium">
                <span className="inline-flex items-center gap-1 truncate">
                  <Trophy className="w-3.5 h-3.5 text-lemari-accent shrink-0" />
                  <span className="truncate">
                    {item.winnerName
                      ? `Pemenang: ${item.winnerName}`
                      : 'Tanpa penawar'}
                  </span>
                </span>
                {item.finalPrice ? (
                  <span className="font-numeric font-semibold shrink-0">
                    {formatRupiah(item.finalPrice)}
                  </span>
                ) : null}
              </div>
            ) : (
              <div className="flex items-center justify-between text-[11px] text-lemari-muted">
                <span className="font-numeric">{item.bids.length} bid masuk</span>
                <span className="text-lemari-accent-text font-semibold">Ikut lelang →</span>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
