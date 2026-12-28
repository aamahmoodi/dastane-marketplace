'use client';

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { CategoryId } from '@/types';
import { AdImage } from './AdImage';
import { toPersianDigits } from '@/lib/format';

interface ImageGalleryProps {
  images: string[];
  title: string;
  category: CategoryId;
}

export function ImageGallery({ images, title, category }: ImageGalleryProps) {
  const safeImages = images.length > 0 ? images : [''];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev + 1) % safeImages.length);
      }
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen, safeImages.length]);

  const goNext = () => setActiveIndex((prev) => (prev + 1) % safeImages.length);
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);

  return (
    <div className="min-w-0 space-y-3">
      {/* Main Image Frame */}
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#EAE2D6] bg-[#F2ECE1]">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="بزرگ‌نمایی تصویر آگهی"
          className="block h-full w-full cursor-zoom-in focus:outline-none"
        >
          <AdImage
            src={safeImages[activeIndex]}
            alt={`${title} - تصویر ${toPersianDigits(activeIndex + 1)}`}
            category={category}
          />
        </button>

        {/* Zoom hint */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="باز کردن نمای بزرگ"
          className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 rounded-xl border border-[#EAE2D6] bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#231F1E] shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
        >
          <Maximize2 size={14} strokeWidth={1.75} />
          <span>بزرگ‌نمایی</span>
        </button>

        {/* Counter */}
        {safeImages.length > 1 && (
          <span className="absolute bottom-3 start-3 rounded-xl border border-[#EAE2D6] bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#231F1E] tabular-nums backdrop-blur-sm">
            {toPersianDigits(activeIndex + 1)} / {toPersianDigits(safeImages.length)}
          </span>
        )}

        {/* Prev / Next arrows on main image */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="تصویر قبلی"
              className="absolute start-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl border border-[#EAE2D6] bg-white/90 text-[#231F1E] shadow-sm transition-all hover:bg-white"
            >
              <ChevronRight size={18} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="تصویر بعدی"
              className="absolute end-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl border border-[#EAE2D6] bg-white/90 text-[#231F1E] shadow-sm transition-all hover:bg-white"
            >
              <ChevronLeft size={18} strokeWidth={1.75} />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
          {safeImages.map((img, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`نمایش تصویر ${toPersianDigits(idx + 1)}`}
                aria-current={active}
                className={[
                  'relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all sm:w-24',
                  active
                    ? 'border-[#C85A32] ring-2 ring-[#C85A32]/20'
                    : 'border-[#EAE2D6] opacity-75 hover:opacity-100',
                ].join(' ')}
              >
                <AdImage
                  src={img}
                  alt={`${title} - بندانگشتی ${toPersianDigits(idx + 1)}`}
                  category={category}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#231F1E]/92 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="نمای بزرگ تصویر آگهی"
        >
          <div className="mb-3 flex w-full max-w-4xl items-center justify-between gap-3 text-white">
            <span className="truncate text-sm font-semibold">{title}</span>
            <div className="flex shrink-0 items-center gap-3">
              {safeImages.length > 1 && (
                <span className="text-xs text-white/80 tabular-nums">
                  {toPersianDigits(activeIndex + 1)} از {toPersianDigits(safeImages.length)}
                </span>
              )}
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="بستن بزرگ‌نمایی"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white transition-colors hover:bg-white/25"
              >
                <X size={20} strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="relative flex w-full max-w-4xl items-center justify-center">
            <div className="aspect-[4/3] max-h-[75dvh] w-full overflow-hidden rounded-2xl bg-[#FAF7F2]">
              <AdImage
                src={safeImages[activeIndex]}
                alt={title}
                category={category}
                className="object-contain bg-[#FAF7F2]"
              />
            </div>

            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="تصویر قبلی"
                  className="absolute start-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl bg-white/90 text-[#231F1E] shadow-md hover:bg-white"
                >
                  <ChevronRight size={20} strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="تصویر بعدی"
                  className="absolute end-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl bg-white/90 text-[#231F1E] shadow-md hover:bg-white"
                >
                  <ChevronLeft size={20} strokeWidth={1.75} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
