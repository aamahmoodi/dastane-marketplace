'use client';

import React from 'react';
import type { Ad } from '@/types';
import { AdCard } from './AdCard';

interface AdGridProps {
  ads: Ad[];
  mobileColumns?: 1 | 2;
}

export function AdGrid({ ads, mobileColumns = 2 }: AdGridProps) {
  return (
    <div
      className={[
        'grid min-w-0',
        mobileColumns === 1 ? 'grid-cols-1 gap-4' : 'grid-cols-2 gap-3',
        'md:grid-cols-3 md:gap-5 lg:grid-cols-4 lg:gap-6',
      ].join(' ')}
    >
      {ads.map((ad) => (
        <AdCard key={ad.id} ad={ad} compact={mobileColumns === 2} />
      ))}
    </div>
  );
}
