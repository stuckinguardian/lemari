import { useState } from 'react';
import { FairPriceLearnModal } from '../fair-price/FairPriceLearnModal';

interface MindfulBannerProps {
  onSellClick?: () => void;
  onRuangTawarClick?: () => void;
}

export function MindfulBanner(_props: MindfulBannerProps) {
  const [learnOpen, setLearnOpen] = useState(false);

  return (
    <div className="bg-lemari-soft border-b border-lemari-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] text-lemari-text-2">
        <span className="font-display text-lemari-text">#antigorenggoreng</span>
        <span>Tiap barang punya label harga wajar.</span>
        <button
          type="button"
          onClick={() => setLearnOpen(true)}
          className="font-semibold text-lemari-text underline underline-offset-4 hover:text-lemari-text-2 cursor-pointer"
        >
          Pelajari
        </button>
      </div>

      <FairPriceLearnModal isOpen={learnOpen} onClose={() => setLearnOpen(false)} />
    </div>
  );
}
