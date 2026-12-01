import React from 'react';

export type BadgeVariant =
  | 'brand'
  | 'fair'
  | 'warning'
  | 'danger'
  | 'terracotta'
  | 'neutral'
  | 'dark';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  brand: 'bg-lemari-primary-tint text-lemari-primary border border-lemari-primary/15',
  fair: 'bg-lemari-primary-tint text-lemari-primary border border-lemari-primary/20',
  warning: 'bg-[#FEF6E6] text-[#9A5B13] border border-[#F3D79B]',
  danger: 'bg-lemari-accent-tint text-[#9E3E22] border border-lemari-accent/30',
  terracotta: 'bg-lemari-accent-tint text-lemari-accent border border-lemari-accent/25',
  neutral: 'bg-[#F3F2EE] text-lemari-muted border border-lemari-border',
  dark: 'bg-lemari-primary text-white border border-transparent',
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
