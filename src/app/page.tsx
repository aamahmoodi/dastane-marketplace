'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, SearchX, Sparkles } from 'lucide-react';
import type { CategoryId, PrepStatus, SortOption } from '@/types';
import { useApp } from '@/context/AppContext';
import { CATEGORIES } from '@/data/categories';
import { parsePriceInput, toPersianDigits } from '@/lib/format';
import { Button } from '@/components/ui';
import { AdGrid } from '@/components/ads/AdGrid';
import { CategoryBar } from '@/components/ads/CategoryBar';
import { FilterBar } from '@/components/ads/FilterBar';
import { FilterBottomSheet } from '@/components/ads/FilterBottomSheet';

export default function HomePage() {
  const { ads, searchQuery, setSearchQuery, selectedCity, setSelectedCity } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [prepStatus, setPrepStatus] = useState<PrepStatus | 'all'>('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [mobileColumns, setMobileColumns] = useState<1 | 2>(2);

  // Base search + city filter (used to compute live category counts accurately)
  const searchAndCityAds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ads.filter((ad) => {
      if (selectedCity && ad.city !== selectedCity) return false;
      if (q) {
        const haystack = `${ad.title} ${ad.description} ${ad.sellerName} ${ad.neighborhood} ${ad.city} ${ad.unitOrSpec ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [ads, searchQuery, selectedCity]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryId | 'all', number> = {
      all: searchAndCityAds.length,
      'pickles-snacks': 0,
      'sweets-cakes': 0,
      jewelry: 0,
      'home-decor': 0,
      'knit-sew': 0,
    };
    for (const ad of searchAndCityAds) {
      counts[ad.category] = (counts[ad.category] ?? 0) + 1;
    }
    return counts;
  }, [searchAndCityAds]);

  const filteredAds = useMemo(() => {
    const minNum = parsePriceInput(minPrice);
    const maxNum = parsePriceInput(maxPrice);

    const list = searchAndCityAds.filter((ad) => {
      if (selectedCategory !== 'all' && ad.category !== selectedCategory) return false;
      if (prepStatus !== 'all' && ad.prepStatus !== prepStatus) return false;

      if (minNum !== null) {
        if (ad.price === null || ad.price < minNum) return false;
      }
      if (maxNum !== null) {
        if (ad.price === null || ad.price > maxNum) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'cheapest') {
        if (a.price === null && b.price === null) return 0;
        if (a.price === null) return 1;
        if (b.price === null) return -1;
        return a.price - b.price;
      }
      // expensive
      if (a.price === null && b.price === null) return 0;
      if (a.price === null) return 1;
      if (b.price === null) return -1;
      return b.price - a.price;
    });
  }, [searchAndCityAds, selectedCategory, prepStatus, minPrice, maxPrice, sortBy]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== 'all') count += 1;
    if (selectedCity) count += 1;
    if (searchQuery.trim()) count += 1;
    if (prepStatus !== 'all') count += 1;
    if (parsePriceInput(minPrice) !== null) count += 1;
    if (parsePriceInput(maxPrice) !== null) count += 1;
    return count;
  }, [selectedCategory, selectedCity, searchQuery, prepStatus, minPrice, maxPrice]);

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSelectedCity('');
    setSearchQuery('');
    setPrepStatus('all');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('newest');
  };

  const activeCategoryLabel =
    selectedCategory === 'all'
      ? null
      : CATEGORIES.find((cat) => cat.id === selectedCategory)?.label ?? null;

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6 lg:space-y-6 lg:px-8 lg:py-6">
      {/* Compact Hero Strip (<= 160px on desktop so ads appear immediately in First Fold) */}
      <section className="relative overflow-hidden rounded-2xl border border-[#EAE2D6] bg-gradient-to-l from-[#FFFFFF] via-[#FAF7F2] to-[#F2ECE1] px-4 py-4 sm:px-6 sm:py-5 lg:min-h-[124px] lg:max-h-[160px]">
        <div className="relative z-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF2EC] px-2.5 py-1 text-[11px] font-bold text-[#3F624D]">
              <Sparkles size={13} strokeWidth={1.75} />
              <span>{toPersianDigits(ads.length)} محصول خانگی و دست‌ساز فعال</span>
            </div>
            <h1 className="text-base font-extrabold leading-7 text-[#231F1E] sm:text-xl lg:text-2xl">
              دست‌پخت و دست‌سازهای خانگی، بی‌واسطه از تولیدکننده
            </h1>
            <p className="text-xs leading-5 text-[#6E655F] sm:text-sm">
              از ترشی و شیرینی خانگی تا زیورآلات و بافتنی؛ ببینید، انتخاب کنید و مستقیم تماس بگیرید.
            </p>
          </div>

          <div className="hidden shrink-0 sm:block">
            <Link href="/post">
              <Button variant="primary" size="md">
                <Plus size={18} strokeWidth={2} />
                <span>آگهی خودت رو ثبت کن</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Category Bar */}
      <CategoryBar
        selectedCategory={selectedCategory}
        onSelect={setSelectedCategory}
        counts={categoryCounts}
      />

      {/* Filter & Sort Controls */}
      <FilterBar
        prepStatus={prepStatus}
        onPrepStatusChange={setPrepStatus}
        minPrice={minPrice}
        onMinPriceChange={setMinPrice}
        maxPrice={maxPrice}
        onMaxPriceChange={setMaxPrice}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        resultCount={filteredAds.length}
        activeFilterCount={activeFilterCount}
        onResetFilters={handleResetFilters}
        onOpenMobileSheet={() => setMobileSheetOpen(true)}
        mobileColumns={mobileColumns}
        onMobileColumnsChange={setMobileColumns}
      />

      {/* Active filter context heading when searching or filtering */}
      {(selectedCity || activeCategoryLabel || searchQuery.trim()) && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E655F]">
          <span>نمایش آگهی‌ها برای:</span>
          {activeCategoryLabel && (
            <span className="rounded-lg bg-[#F2ECE1] px-2.5 py-1 font-semibold text-[#231F1E]">
              {activeCategoryLabel}
            </span>
          )}
          {selectedCity && (
            <span className="rounded-lg bg-[#F2ECE1] px-2.5 py-1 font-semibold text-[#231F1E]">
              شهر {selectedCity}
            </span>
          )}
          {searchQuery.trim() && (
            <span className="max-w-full truncate rounded-lg bg-[#F2ECE1] px-2.5 py-1 font-semibold text-[#231F1E]">
              «{searchQuery.trim()}»
            </span>
          )}
        </div>
      )}

      {/* Ads Grid or Empty State */}
      {filteredAds.length > 0 ? (
        <AdGrid ads={filteredAds} mobileColumns={mobileColumns} />
      ) : (
        <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DCD1C1] bg-[#FFFFFF] px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2ECE1] text-[#C85A32]">
            <SearchX size={28} strokeWidth={1.75} />
          </span>
          <h2 className="mt-4 text-base font-bold text-[#231F1E] sm:text-lg">
            آگهی‌ای با این مشخصات پیدا نشد
          </h2>
          <p className="mt-1.5 max-w-md text-xs leading-6 text-[#6E655F] sm:text-sm">
            فیلترهای انتخابی را کمی بازتر کنید یا عبارت جستجو را تغییر دهید تا آگهی‌های بیشتری نمایش
            داده شوند.
          </p>
          <div className="mt-5">
            <Button variant="primary" size="md" onClick={handleResetFilters}>
              پاک کردن فیلترها
            </Button>
          </div>
        </section>
      )}

      {/* Mobile Filter Bottom Sheet */}
      <FilterBottomSheet
        open={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        selectedCity={selectedCity}
        onCityChange={setSelectedCity}
        prepStatus={prepStatus}
        onPrepStatusChange={setPrepStatus}
        minPrice={minPrice}
        onMinPriceChange={setMinPrice}
        maxPrice={maxPrice}
        onMaxPriceChange={setMaxPrice}
        resultCount={filteredAds.length}
        onResetFilters={handleResetFilters}
      />
    </div>
  );
}
