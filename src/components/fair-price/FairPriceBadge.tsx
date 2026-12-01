import { AlertCircle, AlertTriangle, ShieldCheck, Sparkles } from 'lucide-react';
import { FairPriceResult, FairPriceStatus } from '../../types/lemari';
import { Badge, BadgeSize, BadgeVariant } from '../ui';

interface FairPriceBadgeProps {
  evaluation: FairPriceResult;
  size?: BadgeSize;
  compact?: boolean;
  className?: string;
}

const STATUS_STYLE: Record<
  FairPriceStatus,
  {
    variant: BadgeVariant;
    compactLabel: string;
    fullLabel: string;
    Icon: typeof ShieldCheck;
  }
> = {
  steal_deal: {
    variant: 'steal',
    compactLabel: 'Steal Deal',
    fullLabel: 'Steal Deal / Super Ramah',
    Icon: Sparkles,
  },
  fair: {
    variant: 'fair',
    compactLabel: 'Harga Wajar',
    fullLabel: 'Harga Wajar Verified',
    Icon: ShieldCheck,
  },
  slightly_high: {
    variant: 'warning',
    compactLabel: 'Agak Tinggi',
    fullLabel: 'Agak Tinggi',
    Icon: AlertCircle,
  },
  overpriced: {
    variant: 'danger',
    compactLabel: 'Harga Gorengan',
    fullLabel: 'Indikasi Harga Gorengan',
    Icon: AlertTriangle,
  },
};

export function FairPriceBadge({
  evaluation,
  size = 'sm',
  compact = false,
  className = '',
}: FairPriceBadgeProps) {
  const { variant, compactLabel, fullLabel, Icon } = STATUS_STYLE[evaluation.status];
  const iconSize = size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5';

  return (
    <Badge
      variant={variant}
      size={size}
      icon={<Icon className={iconSize} />}
      className={className}
    >
      {compact ? compactLabel : fullLabel}
    </Badge>
  );
}
