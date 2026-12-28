'use client';

import React from 'react';
import Link from 'next/link';
import { Bookmark, MapPin } from 'lucide-react';
import type { Ad } from '@/types';
import { getCategoryMeta } from '@/data/categories';
import { useApp } from '@/context/AppContext';
import { formatPrice, formatRelativeTime } from '@/lib/format';
import { Badge } from '@/components/ui';
import { AdImage } from './AdImage';

interface AdCardProps {
  ad: Ad;
  compact?: boolean;
  disableLink?: boolean;
  footerSlot?: React.ReactNode;
}

export function AdCard({ ad, compact = false, disableLink = false, footerSlot }: AdCardProps) {
  const { isBookmarked, toggleBookmark } = useApp();
  const bookmarked = isBookmarked(ad.id);
  const category = getCategoryMeta(ad.category);

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disableLink) return;
    toggleBookmark(ad.id);
  };

  const cardInner = (
    <>
      {/* Image Section */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2ECE1]">
        <AdImage
          src={ad.images[0]}
          alt={ad.title}
          category={ad.category}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Top-Right (Start in RTL): Category Badge */}
        <div className="pointer-events-none absolute start-2.5 top-2.5 max-w-[calc(100%-3.5rem)]">
          <Badge variant="surface" size="sm" className="max-w-full shadow-sm">
            <span className="truncate">{category.shortLabel}</span>
          </Badge>
        </div>

        {/* Top-Left (End in RTL): Bookmark Button */}
        {!disableLink && (
          <button
            type="button"
            onClick={handleBookmarkClick}
            aria-label={bookmarked ? 'حذف از نشان‌شده‌ها' : 'نشان کردن آگهی'}
            aria-pressed={bookmarked}
            className={[
              'absolute end-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-xl border transition-all duration-150 shadow-sm',
              bookmarked
                ? 'border-[#C85A32] bg-[#C85A32] text-white'
                : 'border-[#EAE2D6]/90 bg-white/90 text-[#6E655F] backdrop-blur-sm hover:bg-white hover:text-[#C85A32]',
            ].join(' ')}
          >
            <Bookmark
              size={15}
              strokeWidth={1.75}
              className={bookmarked ? 'fill-current' : ''}
            />
          </button>
        )}
      </div>

      {/* Body Section */}
      <div className={`flex min-w-0 flex-1 flex-col ${compact ? 'p-2.5 sm:p-3.5' : 'p-3.5'}`}>
        <h3
          className={[
            'line-clamp-2 break-words font-bold text-[#231F1E] transition-colors group-hover:text-[#C85A32]',
            compact
              ? 'min-h-[2.5rem] text-xs leading-5 sm:min-h-[3rem] sm:text-sm sm:leading-6'
              : 'min-h-[3rem] text-sm leading-6',
          ].join(' ')}
        >
          {ad.title}
        </h3>

        <div className="mt-2 flex min-w-0 items-center gap-1 text-[11px] text-[#6E655F] sm:text-xs">
          <MapPin size={13} strokeWidth={1.75} className="shrink-0 text-[#6E655F]/80" />
          <p className="min-w-0 flex-1 truncate">
            {ad.sellerName} • {ad.city}، {ad.neighborhood}
          </p>
        </div>

        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 border-t border-[#EAE2D6]/75 pt-2.5">
            <span
              className={[
                'whitespace-nowrap tabular-nums font-extrabold',
                ad.price === null ? 'text-[#3F624D]' : 'text-[#231F1E]',
                compact ? 'text-xs sm:text-sm' : 'text-sm',
              ].join(' ')}
            >
              {formatPrice(ad.price)}
            </span>
            <span
              suppressHydrationWarning
              className="whitespace-nowrap text-[10px] font-medium text-[#6E655F] sm:text-[11px]"
            >
              {formatRelativeTime(ad.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#EAE2D6] bg-[#FFFFFF] shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DCD1C1] hover:shadow-card-hover">
      {disableLink ? (
        <div className="flex min-w-0 flex-1 flex-col">{cardInner}</div>
      ) : (
        <Link href={`/ads/${ad.id}`} className="flex min-w-0 flex-1 flex-col focus:outline-none">
          {cardInner}
        </Link>
      )}
      {footerSlot && (
        <div className="border-t border-[#EAE2D6] bg-[#FAF7F2]/60 p-2.5">{footerSlot}</div>
      )}
    </article>
  );
}
