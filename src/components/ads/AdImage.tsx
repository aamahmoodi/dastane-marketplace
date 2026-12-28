'use client';

import React, { useEffect, useState } from 'react';
import type { CategoryId } from '@/types';
import { getCategoryMeta } from '@/data/categories';
import { CategoryIcon } from './CategoryIcon';

interface AdImageProps {
  src?: string;
  alt: string;
  category: CategoryId;
  className?: string;
  priority?: boolean;
}

export function AdImage({ src, alt, category, className = '' }: AdImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const meta = getCategoryMeta(category);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={[
          'flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br p-4 text-center select-none',
          meta.fallbackGradient,
          className,
        ].join(' ')}
      >
        <span
          className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EAE2D6] bg-white/85 shadow-sm"
          style={{ color: meta.accentColor }}
        >
          <CategoryIcon category={category} size={24} />
        </span>
        <span className="max-w-full truncate text-xs font-semibold text-[#6E655F]">
          {meta.label}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={['h-full w-full object-cover', className].join(' ')}
    />
  );
}
