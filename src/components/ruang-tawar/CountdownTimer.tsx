import { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { formatCountdown, getRemainingMs } from '../../utils/ruangTawar';

interface CountdownTimerProps {
  endsAt?: string;
  isEnded?: boolean;
  onExpire?: () => void;
  variant?: 'badge' | 'banner';
  className?: string;
}

export function CountdownTimer({
  endsAt,
  isEnded = false,
  onExpire,
  variant = 'badge',
  className = '',
}: CountdownTimerProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const expiredFiredRef = useRef(false);

  const remainingMs = isEnded ? 0 : getRemainingMs(endsAt, nowMs);
  const ended = isEnded || remainingMs <= 0;

  useEffect(() => {
    expiredFiredRef.current = false;
  }, [endsAt]);

  useEffect(() => {
    if (ended) {
      if (!expiredFiredRef.current && onExpire) {
        expiredFiredRef.current = true;
        onExpire();
      }
      return;
    }

    const timer = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (getRemainingMs(endsAt, current) <= 0) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [endsAt, ended, onExpire]);

  if (variant === 'banner') {
    return (
      <div
        className={[
          'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-medium',
          ended
            ? 'bg-lemari-wood-tint text-lemari-walnut border-lemari-oak/30'
            : 'bg-white/15 text-white border-white/20',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <Clock className="w-4 h-4 shrink-0" />
        <span>{ended ? 'Lelang Berakhir' : 'Sisa Waktu:'}</span>
        {!ended ? (
          <span className="font-numeric font-bold tracking-wide">
            {formatCountdown(remainingMs)}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium leading-none whitespace-nowrap',
        ended
          ? 'bg-lemari-wood-tint text-lemari-walnut border border-lemari-oak/30'
          : 'bg-lemari-accent-tint text-[#9E3E22] border border-lemari-accent/35',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Clock className="w-3 h-3 shrink-0" />
      {ended ? (
        <span>Lelang Berakhir</span>
      ) : (
        <span className="font-numeric font-semibold">
          {formatCountdown(remainingMs)}
        </span>
      )}
    </span>
  );
}
