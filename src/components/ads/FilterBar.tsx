'use client';

import React from 'react';
import { ArrowUpDown, LayoutGrid, RotateCcw, Rows2, SlidersHorizontal } from 'lucide-react';
import type { PrepStatus, SortOption } from '@/types';
import { Button, Input, Select } from '@/components/ui';
import { formatPriceInput, toPersianDigits } from '@/lib/format';

export interface FilterBarProps {
  prepStatus: PrepStatus | 'all';
  onPrepStatusChange: (status: PrepStatus | 'all') => void;
  minPrice: string;
  onMinPriceChange: (val: string) => void;
  maxPrice: string;
  onMaxPriceChange: (val: string) => void;
  sortBy: SortOption;
  onSortByChange: (val: SortOption) => void;
  resultCount: number;
  activeFilterCount: number;
  onResetFilters: () => void;
  onOpenMobileSheet: () => void;
  mobileColumns: 1 | 2;
  onMobileColumnsChange: (cols: 1 | 2) => void;
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'cheapest', label: 'ارزان‌ترین' },
  { value: 'expensive', label: 'گران‌ترین' },
];

const PREP_TABS: Array<{ value: PrepStatus | 'all'; label: string }> = [
  { value: 'all', label: 'همه وضعیت‌ها' },
  { value: 'ready', label: 'آماده تحویل' },
  { value: 'made-to-order', label: 'سفارشی' },
];

export function FilterBar({
  prepStatus,
  onPrepStatusChange,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
  sortBy,
  onSortByChange,
  resultCount,
  activeFilterCount,
  onResetFilters,
  onOpenMobileSheet,
  mobileColumns,
  onMobileColumnsChange,
}: FilterBarProps) {
  return (
    <section aria-label="فیلتر و مرتب‌سازی آگهی‌ها" className="min-w-0">
      {/* Desktop Filter Bar */}
      <div className="hidden flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE2D6] bg-[#FFFFFF] p-3.5 shadow-card lg:flex">
        <div className="flex flex-wrap items-center gap-3">
          {/* Prep status pill group */}
          <div className="flex items-center rounded-xl bg-[#F2ECE1] p-1">
            {PREP_TABS.map((tab) => {
              const active = prepStatus === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => onPrepStatusChange(tab.value)}
                  className={[
                    'h-9 rounded-lg px-3 text-xs font-semibold transition-all',
                    active
                      ? 'bg-[#FFFFFF] text-[#231F1E] shadow-sm'
                      : 'text-[#6E655F] hover:text-[#231F1E]',
                  ].join(' ')}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Min / Max Price */}
          <div className="flex items-center gap-2">
            <Input
              value={minPrice}
              onChange={(e) => onMinPriceChange(formatPriceInput(e.target.value))}
              placeholder="از قیمت"
              inputMode="numeric"
              aria-label="حداقل قیمت به تومان"
              endAdornment="تومان"
              wrapperClassName="w-40"
              className="h-10 text-xs tabular-nums"
            />
            <span className="text-xs text-[#6E655F]">تا</span>
            <Input
              value={maxPrice}
              onChange={(e) => onMaxPriceChange(formatPriceInput(e.target.value))}
              placeholder="تا قیمت"
              inputMode="numeric"
              aria-label="حداکثر قیمت به تومان"
              endAdornment="تومان"
              wrapperClassName="w-40"
              className="h-10 text-xs tabular-nums"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as SortOption)}
            options={SORT_OPTIONS}
            startIcon={<ArrowUpDown size={15} strokeWidth={1.75} />}
            aria-label="مرتب‌سازی"
            wrapperClassName="w-40"
            className="h-10 text-xs font-semibold"
          />

          <div className="h-6 w-px bg-[#EAE2D6]" aria-hidden="true" />

          <span className="whitespace-nowrap text-xs font-semibold text-[#6E655F] tabular-nums">
            {toPersianDigits(resultCount)} آگهی
          </span>

          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={onResetFilters}>
              <RotateCcw size={14} strokeWidth={1.75} />
              <span>پاک کردن فیلترها</span>
            </Button>
          )}
        </div>
      </div>

      {/* Mobile / Tablet Compact Filter Toolbar */}
      <div className="flex flex-col gap-2.5 lg:hidden">
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenMobileSheet}
            className="shrink-0"
          >
            <SlidersHorizontal size={15} strokeWidth={1.75} className="text-[#C85A32]" />
            <span>فیلترها</span>
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C85A32] px-1.5 text-[11px] font-bold text-white tabular-nums">
                {toPersianDigits(activeFilterCount)}
              </span>
            )}
          </Button>

          <Select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as SortOption)}
            options={SORT_OPTIONS}
            startIcon={<ArrowUpDown size={14} strokeWidth={1.75} />}
            aria-label="مرتب‌سازی سریع"
            wrapperClassName="min-w-0 flex-1"
            className="h-9 text-xs font-semibold"
          />

          {/* 1-col / 2-col view switch on mobile (< md) */}
          <div className="flex shrink-0 items-center rounded-xl border border-[#EAE2D6] bg-[#FFFFFF] p-0.5 md:hidden">
            <button
              type="button"
              onClick={() => onMobileColumnsChange(2)}
              aria-label="نمایش دو ستونه"
              aria-pressed={mobileColumns === 2}
              className={[
                'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                mobileColumns === 2
                  ? 'bg-[#F2ECE1] text-[#C85A32]'
                  : 'text-[#6E655F] hover:text-[#231F1E]',
              ].join(' ')}
            >
              <LayoutGrid size={16} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => onMobileColumnsChange(1)}
              aria-label="نمایش تک ستونه"
              aria-pressed={mobileColumns === 1}
              className={[
                'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                mobileColumns === 1
                  ? 'bg-[#F2ECE1] text-[#C85A32]'
                  : 'text-[#6E655F] hover:text-[#231F1E]',
              ].join(' ')}
            >
              <Rows2 size={16} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 px-0.5 text-xs text-[#6E655F]">
          <span className="font-semibold tabular-nums">
            {toPersianDigits(resultCount)} آگهی پیدا شد
          </span>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 font-semibold text-[#C85A32] hover:underline"
            >
              <RotateCcw size={13} strokeWidth={1.75} />
              <span>پاک کردن فیلترها</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
