'use client';

import React from 'react';
import type { CategoryId } from '@/types';
import { CATEGORIES } from '@/data/categories';
import { toPersianDigits } from '@/lib/format';
import { CategoryIcon } from './CategoryIcon';

interface CategoryBarProps {
  selectedCategory: CategoryId | 'all';
  onSelect: (category: CategoryId | 'all') => void;
  counts: Record<CategoryId | 'all', number>;
}

export function CategoryBar({ selectedCategory, onSelect, counts }: CategoryBarProps) {
  const items: Array<{ id: CategoryId | 'all'; label: string }> = [
    { id: 'all', label: 'همه آگهی‌ها' },
    ...CATEGORIES.map((cat) => ({ id: cat.id, label: cat.label })),
  ];

  return (
    <div
      role="tablist"
      aria-label="دسته‌بندی آگهی‌ها"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:px-0 lg:grid lg:grid-cols-6 lg:gap-2.5 lg:overflow-visible"
    >
      {items.map((item) => {
        const active = selectedCategory === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(item.id)}
            className={[
              'flex shrink-0 items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all duration-150 lg:min-w-0 lg:px-3.5 lg:py-3',
              active
                ? 'border-[#C85A32] bg-[#C85A32] text-white shadow-sm'
                : 'border-[#EAE2D6] bg-[#FFFFFF] text-[#231F1E] hover:border-[#D9CEBE] hover:bg-[#F2ECE1]/70',
            ].join(' ')}
          >
            <span className="flex min-w-0 items-center gap-2">
              <CategoryIcon
                category={item.id}
                size={17}
                className={active ? 'shrink-0 text-white' : 'shrink-0 text-[#C85A32]'}
              />
              <span className="truncate">{item.label}</span>
            </span>
            <span
              className={[
                'shrink-0 rounded-lg px-1.5 py-0.5 text-[11px] font-bold tabular-nums',
                active ? 'bg-white/20 text-white' : 'bg-[#F2ECE1] text-[#6E655F]',
              ].join(' ')}
            >
              {toPersianDigits(counts[item.id] ?? 0)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
