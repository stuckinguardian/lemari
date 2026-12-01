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
  brand: 'bg-lemari-primary-tint text-lemari-primary border border-lemari-primary/20',
  steal: 'bg-lemari-primary text-white border border-lemari-primary-dark shadow-xs',
  fair: 'bg-lemari-primary-tint text-lemari-primary border border-lemari-primary/20',
  warning: 'bg-[#FEF6E6] text-[#8A4F0F] border border-[#E5C17B]',
  danger: 'bg-lemari-accent-tint text-[#9E3E22] border border-lemari-accent/35',
  terracotta: 'bg-lemari-accent-tint text-[#9E3E22] border border-lemari-accent/35',
  neutral: 'bg-[#F3F2EE] text-[#4B5563] border border-lemari-border',
  dark: 'bg-lemari-primary text-white border border-transparent',
  walnut: 'bg-lemari-walnut text-white border border-transparent',
  overlay: 'bg-lemari-walnut text-white border border-white/20 shadow-xs',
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
