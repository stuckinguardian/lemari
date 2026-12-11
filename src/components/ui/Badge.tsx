import React from 'react';

export type BadgeVariant =
  | 'brand'
  | 'steal'
  | 'fair'
  | 'warning'
  | 'danger'
  | 'terracotta'
  | 'neutral'
  | 'dark'
  | 'walnut'
  | 'overlay';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  brand: 'bg-lemari-well text-lemari-text border border-lemari-border',
  steal: 'bg-lemari-steal-tint text-lemari-steal border border-lemari-steal/25',
  fair: 'bg-lemari-fair-tint text-lemari-fair border border-lemari-fair/25',
  warning: 'bg-lemari-high-tint text-lemari-high border border-lemari-high/25',
  danger: 'bg-lemari-over-tint text-lemari-over border border-lemari-over/25',
  terracotta: 'bg-lemari-over-tint text-lemari-over border border-lemari-over/25',
  neutral: 'bg-lemari-soft text-lemari-text-2 border border-lemari-border',
  dark: 'bg-lemari-text text-white border border-transparent',
  walnut: 'bg-lemari-walnut text-white border border-transparent',
  overlay: 'bg-lemari-text text-white border border-white/20 shadow-xs',
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-[11px] gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
};

export function Badge({
  variant = 'neutral',
  size = 'md',
  icon,
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center font-medium rounded-full leading-none whitespace-nowrap',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {icon ? <span className="shrink-0 inline-flex items-center">{icon}</span> : null}
      <span>{children}</span>
    </span>
  );
}
