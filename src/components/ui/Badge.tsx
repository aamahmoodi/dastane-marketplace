import React from 'react';

export type BadgeVariant = 'neutral' | 'surface' | 'primary' | 'secondary' | 'danger';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-[#F2ECE1] text-[#6E655F] border border-transparent',
  surface: 'bg-white/95 text-[#231F1E] border border-[#EAE2D6] backdrop-blur-sm',
  primary: 'bg-[#C85A32]/12 text-[#C85A32] border border-[#C85A32]/15',
  secondary: 'bg-[#EAF2EC] text-[#3F624D] border border-[#3F624D]/15',
  danger: 'bg-[#FDECEB] text-[#C53929] border border-[#C53929]/15',
};

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-[11px] gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
};

export function Badge({
  variant = 'neutral',
  size = 'md',
  className = '',
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-lg font-medium whitespace-nowrap leading-tight',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </span>
  );
}
