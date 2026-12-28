'use client';

import React, { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';
import type { PrepStatus } from '@/types';
import { IRAN_CITIES } from '@/data/cities';
import { Button, Input, Select } from '@/components/ui';
import { formatPriceInput, toPersianDigits } from '@/lib/format';

interface FilterBottomSheetProps {
  open: boolean;
  onClose: () => void;
  selectedCity: string;
  onCityChange: (city: string) => void;
  prepStatus: PrepStatus | 'all';
  onPrepStatusChange: (status: PrepStatus | 'all') => void;
  minPrice: string;
  onMinPriceChange: (val: string) => void;
  maxPrice: string;
  onMaxPriceChange: (val: string) => void;
  resultCount: number;
  onResetFilters: () => void;
}

const PREP_OPTIONS: Array<{ value: PrepStatus | 'all'; label: string }> = [
  { value: 'all', label: 'همه' },
  { value: 'ready', label: 'آماده تحویل' },
  { value: 'made-to-order', label: 'سفارشی' },
];

export function FilterBottomSheet({
  open,
  onClose,
  selectedCity,
  onCityChange,
  prepStatus,
  onPrepStatusChange,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
  resultCount,
  onResetFilters,
}: FilterBottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="فیلتر آگهی‌ها"
    >
      <div
        className="fixed inset-0 bg-[#231F1E]/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-3xl border-t border-[#EAE2D6] bg-[#FFFFFF] shadow-sheet animate-slide-up">
        {/* Drag Handle */}
        <div className="flex justify-center pt-3">
          <span className="h-1.5 w-11 rounded-full bg-[#EAE2D6]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EAE2D6] px-5 py-3.5">
          <h2 className="text-base font-bold text-[#231F1E]">فیلترهای جستجو</h2>
          <Button variant="ghost" size="sm" iconOnly onClick={onClose} aria-label="بستن فیلترها">
            <X size={18} strokeWidth={1.75} />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <Select
            label="شهر"
            value={selectedCity}
            onChange={(e) => onCityChange(e.target.value)}
            options={[
              { value: '', label: 'همه شهرها' },
              ...IRAN_CITIES.map((city) => ({ value: city, label: city })),
            ]}
          />

          <div>
            <p className="mb-2 text-sm font-semibold text-[#231F1E]">وضعیت آماده‌سازی</p>
            <div className="grid grid-cols-3 gap-2">
              {PREP_OPTIONS.map((opt) => {
                const active = prepStatus === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onPrepStatusChange(opt.value)}
                    className={[
                      'h-10 rounded-xl border text-xs font-semibold transition-all',
                      active
                        ? 'border-[#C85A32] bg-[#C85A32]/10 text-[#C85A32]'
                        : 'border-[#EAE2D6] bg-[#FFFFFF] text-[#6E655F]',
                    ].join(' ')}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-[#231F1E]">محدوده قیمت (تومان)</p>
            <div className="grid grid-cols-2 gap-3">
              <Input
                value={minPrice}
                onChange={(e) => onMinPriceChange(formatPriceInput(e.target.value))}
                placeholder="حداقل"
                inputMode="numeric"
                aria-label="حداقل قیمت"
                className="tabular-nums"
              />
              <Input
                value={maxPrice}
                onChange={(e) => onMaxPriceChange(formatPriceInput(e.target.value))}
                placeholder="حداکثر"
                inputMode="numeric"
                aria-label="حداکثر قیمت"
                className="tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2.5 border-t border-[#EAE2D6] bg-[#FAF7F2] px-5 py-3.5">
          <Button variant="secondary" size="md" onClick={onResetFilters} className="shrink-0">
            <RotateCcw size={15} strokeWidth={1.75} />
            <span>حذف فیلترها</span>
          </Button>
          <Button variant="primary" size="md" fullWidth onClick={onClose}>
            مشاهده {toPersianDigits(resultCount)} آگهی
          </Button>
        </div>
      </div>
    </div>
  );
}
