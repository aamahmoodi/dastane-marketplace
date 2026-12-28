'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Copy,
  MapPin,
  Package,
  Phone,
  PhoneCall,
  Share2,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getCategoryMeta } from '@/data/categories';
import {
  formatPhoneDisplay,
  formatPrice,
  formatRelativeTime,
  getInitials,
  toPersianDigits,
} from '@/lib/format';
import { Badge, Button } from '@/components/ui';
import { ImageGallery } from '@/components/ads/ImageGallery';
import { AdCard } from '@/components/ads/AdCard';

export default function AdDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { ads, isBookmarked, toggleBookmark, showToast } = useApp();

  const [showContact, setShowContact] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const ad = useMemo(() => ads.find((item) => item.id === params.id), [ads, params.id]);

  const sellerActiveAdsCount = useMemo(() => {
    if (!ad) return 0;
    return ads.filter(
      (item) => item.sellerPhone === ad.sellerPhone || item.sellerName === ad.sellerName
    ).length;
  }, [ads, ad]);

  const similarAds = useMemo(() => {
    if (!ad) return [];
    return ads
      .filter((item) => item.category === ad.category && item.id !== ad.id)
      .slice(0, 4);
  }, [ads, ad]);

  if (!ad) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="flex flex-col items-center rounded-2xl border border-[#EAE2D6] bg-[#FFFFFF] px-6 py-14 text-center shadow-card">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F2ECE1] text-[#C85A32]">
            <Store size={30} strokeWidth={1.75} />
          </span>
          <h1 className="mt-4 text-lg font-extrabold text-[#231F1E] sm:text-xl">
            این آگهی پیدا نشد یا حذف شده است
          </h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-[#6E655F]">
            ممکن است لینک آگهی اشتباه باشد یا تولیدکننده آن را از ویترین برداشته باشد.
          </p>
          <div className="mt-6">
            <Link href="/">
              <Button variant="primary" size="md">
                <ArrowRight size={17} strokeWidth={1.75} />
                <span>بازگشت به ویترین</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const category = getCategoryMeta(ad.category);
  const bookmarked = isBookmarked(ad.id);

  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    } catch {
      return false;
    }
  };

  const handleCopyPhone = async () => {
    const ok = await copyToClipboard(ad.sellerPhone);
    if (ok) {
      setCopiedPhone(true);
      showToast('شماره تماس فروشنده کپی شد.', 'success');
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } else {
      showToast('امکان کپی خودکار نبود؛ شماره را دستی انتخاب کنید.', 'info');
    }
  };

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const ok = await copyToClipboard(url);
    if (ok) {
      showToast('لینک این آگهی کپی شد.', 'success');
    } else {
      showToast('کپی لینک با خطا مواجه شد.', 'error');
    }
  };

  const handleRevealContact = () => {
    setShowContact(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:py-7 lg:pb-12">
      {/* Breadcrumb & Back */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="مسیر راهنما"
          className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-[#6E655F] sm:text-sm"
        >
          <Link href="/" className="shrink-0 font-medium transition-colors hover:text-[#C85A32]">
            ویترین
          </Link>
          <span className="shrink-0 text-[#C8BEB0]">/</span>
          <span className="shrink-0 font-medium text-[#6E655F]">{category.label}</span>
          <span className="shrink-0 text-[#C8BEB0]">/</span>
          <span className="min-w-0 truncate font-semibold text-[#231F1E]">{ad.title}</span>
        </nav>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="shrink-0"
        >
          <ArrowRight size={16} strokeWidth={1.75} />
          <span>بازگشت</span>
        </Button>
      </div>

      {/* Main 2-column Desktop / 1-column Mobile Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
        {/* Right Column (7 cols): Gallery & Description */}
        <div className="min-w-0 space-y-6 lg:col-span-7">
          <ImageGallery images={ad.images} title={ad.title} category={ad.category} />

          {/* Description Card */}
          <section className="rounded-2xl border border-[#EAE2D6] bg-[#FFFFFF] p-5 shadow-card sm:p-6">
            <h2 className="text-base font-extrabold text-[#231F1E]">توضیحات تولیدکننده</h2>
            <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-[#231F1E]/90">
              {ad.description}
            </p>

            {/* Quick specs grid */}
            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#EAE2D6] pt-5 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl bg-[#FAF7F2] px-3.5 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFFFFF] text-[#C85A32] border border-[#EAE2D6]">
                  <MapPin size={17} strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-[#6E655F]">موقعیت</p>
                  <p className="truncate text-sm font-bold text-[#231F1E]">
                    {ad.city}، {ad.neighborhood}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-[#FAF7F2] px-3.5 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFFFFF] text-[#3F624D] border border-[#EAE2D6]">
                  <Clock size={17} strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-[#6E655F]">زمان انتشار</p>
                  <p suppressHydrationWarning className="truncate text-sm font-bold text-[#231F1E]">
                    {formatRelativeTime(ad.createdAt)}
                  </p>
                </div>
              </div>

              {ad.unitOrSpec && (
                <div className="flex items-center gap-3 rounded-xl bg-[#FAF7F2] px-3.5 py-3 sm:col-span-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFFFFF] text-[#C85A32] border border-[#EAE2D6]">
                    <Package size={17} strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#6E655F]">وزن / ابعاد / مشخصات بسته</p>
                    <p className="break-words text-sm font-bold text-[#231F1E]">{ad.unitOrSpec}</p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Left Column (5 cols): Sticky Summary + Seller Contact Card */}
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:col-span-5">
          {/* Ad Header & Price Card */}
          <div className="rounded-2xl border border-[#EAE2D6] bg-[#FFFFFF] p-5 shadow-card sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={category.isFood ? 'secondary' : 'neutral'}>{category.label}</Badge>
              <Badge variant={ad.prepStatus === 'ready' ? 'secondary' : 'primary'}>
                {ad.prepStatus === 'ready' ? 'آماده تحویل' : 'سفارشی'}
              </Badge>
            </div>

            <h1 className="mt-3.5 break-words text-lg font-extrabold leading-8 text-[#231F1E] sm:text-xl">
              {ad.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 rounded-xl bg-[#FAF7F2] px-4 py-3.5 border border-[#EAE2D6]/80">
              <span className="text-xs font-medium text-[#6E655F]">قیمت</span>
              <span
                className={[
                  'whitespace-nowrap tabular-nums text-lg font-extrabold sm:text-xl',
                  ad.price === null ? 'text-[#3F624D]' : 'text-[#231F1E]',
                ].join(' ')}
              >
                {formatPrice(ad.price)}
              </span>
            </div>

            {/* Seller Block */}
            <div className="mt-5 flex items-center gap-3 border-t border-[#EAE2D6] pt-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF2EC] text-sm font-extrabold text-[#3F624D]">
                {getInitials(ad.sellerName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#231F1E]">{ad.sellerName}</p>
                <p className="mt-0.5 text-xs text-[#6E655F] tabular-nums">
                  تولیدکننده خانگی • {toPersianDigits(sellerActiveAdsCount)} آگهی فعال
                </p>
              </div>
            </div>

            {/* Contact CTA Section */}
            <div id="contact-box" className="mt-5 space-y-3">
              {!showContact ? (
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={handleRevealContact}
                >
                  <Phone size={18} strokeWidth={1.75} />
                  <span>اطلاعات تماس</span>
                </Button>
              ) : (
                <div className="space-y-3 rounded-2xl border border-[#3F624D]/25 bg-[#EAF2EC]/65 p-4 animate-fade-in">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#3F624D]">
                      شماره تماس فروشنده
                    </span>
                    <span
                      dir="ltr"
                      className="text-base font-extrabold tracking-wide text-[#231F1E] tabular-nums"
                    >
                      {formatPhoneDisplay(ad.sellerPhone)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <Button variant="secondary" size="md" fullWidth onClick={handleCopyPhone}>
                      {copiedPhone ? (
                        <Check size={16} strokeWidth={2} className="text-[#2E7D4F]" />
                      ) : (
                        <Copy size={16} strokeWidth={1.75} />
                      )}
                      <span>{copiedPhone ? 'کپی شد' : 'کپی شماره'}</span>
                    </Button>

                    <a href={`tel:${ad.sellerPhone}`} className="block w-full">
                      <Button variant="primary" size="md" fullWidth>
                        <PhoneCall size={16} strokeWidth={1.75} />
                        <span>تماس تلفنی</span>
                      </Button>
                    </a>
                  </div>
                </div>
              )}

              {/* Secondary Actions: Bookmark & Share */}
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  onClick={() => toggleBookmark(ad.id)}
                  className={bookmarked ? 'border-[#C85A32]/40 bg-[#C85A32]/5 text-[#C85A32]' : ''}
                >
                  <Bookmark
                    size={16}
                    strokeWidth={1.75}
                    className={bookmarked ? 'fill-current' : ''}
                  />
                  <span>{bookmarked ? 'نشان‌شده' : 'نشان کردن'}</span>
                </Button>

                <Button variant="secondary" size="md" fullWidth onClick={handleShare}>
                  <Share2 size={16} strokeWidth={1.75} />
                  <span>اشتراک‌گذاری</span>
                </Button>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#F2ECE1]/70 px-3.5 py-2.5 text-xs leading-5 text-[#6E655F]">
              <ShieldCheck size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-[#3F624D]" />
              <span>
                پیش از پرداخت بیعانه یا نهایی کردن سفارش، جزئیات تحویل و تازگی محصول را مستقیم با
                تولیدکننده هماهنگ کنید.
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar Ads Section */}
      {similarAds.length > 0 && (
        <section className="mt-12 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-[#231F1E] sm:text-lg">
              آگهی‌های مشابه در «{category.label}»
            </h2>
            <Link
              href="/"
              className="text-xs font-semibold text-[#C85A32] hover:underline sm:text-sm"
            >
              مشاهده همه
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {similarAds.map((item) => (
              <AdCard key={item.id} ad={item} compact />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky CTA Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#EAE2D6] bg-[#FFFFFF]/95 px-4 py-3 shadow-sheet backdrop-blur-md lg:hidden">
        {!showContact ? (
          <div className="mx-auto flex max-w-lg items-center gap-3">
            <div className="min-w-0 shrink-0">
              <p className="text-[11px] text-[#6E655F]">قیمت</p>
              <p
                className={[
                  'whitespace-nowrap text-sm font-extrabold tabular-nums',
                  ad.price === null ? 'text-[#3F624D]' : 'text-[#231F1E]',
                ].join(' ')}
              >
                {formatPrice(ad.price)}
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={handleRevealContact}
            >
              <Phone size={17} strokeWidth={1.75} />
              <span>اطلاعات تماس</span>
            </Button>
          </div>
        ) : (
          <div className="mx-auto flex max-w-lg items-center gap-2">
            <Button variant="secondary" size="md" onClick={handleCopyPhone} className="shrink-0">
              {copiedPhone ? (
                <Check size={16} strokeWidth={2} className="text-[#2E7D4F]" />
              ) : (
                <Copy size={16} strokeWidth={1.75} />
              )}
              <span dir="ltr" className="tabular-nums text-xs">
                {formatPhoneDisplay(ad.sellerPhone)}
              </span>
            </Button>
            <a href={`tel:${ad.sellerPhone}`} className="min-w-0 flex-1">
              <Button variant="primary" size="md" fullWidth>
                <PhoneCall size={16} strokeWidth={1.75} />
                <span>تماس تلفنی</span>
              </Button>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
