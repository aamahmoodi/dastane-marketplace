'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  BookmarkX,
  Eye,
  Plus,
  Store,
  Trash2,
} from 'lucide-react';
import type { Ad } from '@/types';
import { useApp } from '@/context/AppContext';
import { toPersianDigits } from '@/lib/format';
import { Button, Modal } from '@/components/ui';
import { AdCard } from '@/components/ads/AdCard';

type TabKey = 'my-ads' | 'bookmarks';

export default function MyAdsPage() {
  const { ads, bookmarks, deleteAd, toggleBookmark, user } = useApp();
  const [activeTab, setActiveTab] = useState<TabKey>('my-ads');
  const [adPendingDelete, setAdPendingDelete] = useState<Ad | null>(null);

  const myAds = useMemo(() => {
    return ads.filter(
      (ad) => ad.isUserCreated || (user && ad.sellerPhone === user.phone)
    );
  }, [ads, user]);

  const bookmarkedAds = useMemo(() => {
    const idSet = new Set(bookmarks);
    return ads.filter((ad) => idSet.has(ad.id));
  }, [ads, bookmarks]);

  const confirmDelete = () => {
    if (!adPendingDelete) return;
    deleteAd(adPendingDelete.id);
    setAdPendingDelete(null);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold text-[#231F1E] sm:text-2xl">
            آگهی‌های من و نشان‌شده‌ها
          </h1>
          <p className="mt-1 text-xs text-[#6E655F] sm:text-sm">
            آگهی‌هایی که منتشر کرده‌اید یا برای بررسی بعدی نشان کرده‌اید را اینجا مدیریت کنید.
          </p>
        </div>

        <Link href="/post">
          <Button variant="primary" size="md">
            <Plus size={18} strokeWidth={2} />
            <span>ثبت آگهی جدید</span>
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="بخش‌های آگهی‌های من"
        className="inline-flex w-full max-w-md rounded-2xl border border-[#EAE2D6] bg-[#FFFFFF] p-1.5 shadow-card"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'my-ads'}
          onClick={() => setActiveTab('my-ads')}
          className={[
            'flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all sm:text-sm',
            activeTab === 'my-ads'
              ? 'bg-[#C85A32] text-white shadow-sm'
              : 'text-[#6E655F] hover:bg-[#F2ECE1]/70 hover:text-[#231F1E]',
          ].join(' ')}
        >
          <Store size={16} strokeWidth={1.75} />
          <span>آگهی‌های ثبت‌شده من</span>
          <span
            className={[
              'rounded-lg px-1.5 py-0.5 text-[11px] tabular-nums',
              activeTab === 'my-ads' ? 'bg-white/20 text-white' : 'bg-[#F2ECE1] text-[#6E655F]',
            ].join(' ')}
          >
            {toPersianDigits(myAds.length)}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'bookmarks'}
          onClick={() => setActiveTab('bookmarks')}
          className={[
            'flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all sm:text-sm',
            activeTab === 'bookmarks'
              ? 'bg-[#C85A32] text-white shadow-sm'
              : 'text-[#6E655F] hover:bg-[#F2ECE1]/70 hover:text-[#231F1E]',
          ].join(' ')}
        >
          <Bookmark size={16} strokeWidth={1.75} />
          <span>نشان‌شده‌ها</span>
          <span
            className={[
              'rounded-lg px-1.5 py-0.5 text-[11px] tabular-nums',
              activeTab === 'bookmarks' ? 'bg-white/20 text-white' : 'bg-[#F2ECE1] text-[#6E655F]',
            ].join(' ')}
          >
            {toPersianDigits(bookmarkedAds.length)}
          </span>
        </button>
      </div>

      {/* Tab Content: My Created Ads */}
      {activeTab === 'my-ads' && (
        <>
          {myAds.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {myAds.map((ad) => (
                <AdCard
                  key={ad.id}
                  ad={ad}
                  footerSlot={
                    <div className="grid grid-cols-2 gap-2">
                      <Link href={`/ads/${ad.id}`} className="block">
                        <Button variant="secondary" size="sm" fullWidth>
                          <Eye size={14} strokeWidth={1.75} />
                          <span>مشاهده</span>
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        fullWidth
                        onClick={() => setAdPendingDelete(ad)}
                        className="text-[#C53929] hover:bg-[#FDECEB] hover:text-[#C53929]"
                      >
                        <Trash2 size={14} strokeWidth={1.75} />
                        <span>حذف آگهی</span>
                      </Button>
                    </div>
                  }
                />
              ))}
            </div>
          ) : (
            <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DCD1C1] bg-[#FFFFFF] px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2ECE1] text-[#C85A32]">
                <Store size={28} strokeWidth={1.75} />
              </span>
              <h2 className="mt-4 text-base font-bold text-[#231F1E] sm:text-lg">
                هنوز آگهی‌ای ثبت نکرده‌اید
              </h2>
              <p className="mt-1.5 max-w-md text-xs leading-6 text-[#6E655F] sm:text-sm">
                اگر خوراکی خانگی یا محصول دست‌ساز تولید می‌کنید، اولین آگهی خود را رایگان ثبت کنید
                تا در ویترین دستانه دیده شوید.
              </p>
              <div className="mt-5">
                <Link href="/post">
                  <Button variant="primary" size="md">
                    <Plus size={18} strokeWidth={2} />
                    <span>ثبت اولین آگهی</span>
                  </Button>
                </Link>
              </div>
            </section>
          )}
        </>
      )}

      {/* Tab Content: Bookmarked Ads */}
      {activeTab === 'bookmarks' && (
        <>
          {bookmarkedAds.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {bookmarkedAds.map((ad) => (
                <AdCard
                  key={ad.id}
                  ad={ad}
                  footerSlot={
                    <div className="grid grid-cols-2 gap-2">
                      <Link href={`/ads/${ad.id}`} className="block">
                        <Button variant="secondary" size="sm" fullWidth>
                          <Eye size={14} strokeWidth={1.75} />
                          <span>مشاهده</span>
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        fullWidth
                        onClick={() => toggleBookmark(ad.id)}
                      >
                        <BookmarkX size={14} strokeWidth={1.75} />
                        <span>حذف نشان</span>
                      </Button>
                    </div>
                  }
                />
              ))}
            </div>
          ) : (
            <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DCD1C1] bg-[#FFFFFF] px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2ECE1] text-[#C85A32]">
                <Bookmark size={28} strokeWidth={1.75} />
              </span>
              <h2 className="mt-4 text-base font-bold text-[#231F1E] sm:text-lg">
                آگهی نشان‌شده‌ای ندارید
              </h2>
              <p className="mt-1.5 max-w-md text-xs leading-6 text-[#6E655F] sm:text-sm">
                روی آیکون نشان روی هر کارت آگهی کلیک کنید تا محصولات مورد علاقه‌تان اینجا ذخیره
                شوند.
              </p>
              <div className="mt-5">
                <Link href="/">
                  <Button variant="primary" size="md">
                    گشت‌وگذار در ویترین
                  </Button>
                </Link>
              </div>
            </section>
          )}
        </>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(adPendingDelete)}
        onClose={() => setAdPendingDelete(null)}
        title="حذف آگهی"
        description="آیا از حذف این آگهی از ویترین دستانه مطمئن هستید؟"
        size="sm"
      >
        {adPendingDelete && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#EAE2D6] bg-[#FAF7F2] p-3.5">
              <p className="line-clamp-2 text-sm font-bold text-[#231F1E]">
                {adPendingDelete.title}
              </p>
              <p className="mt-1 text-xs text-[#6E655F]">
                {adPendingDelete.city}، {adPendingDelete.neighborhood}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="secondary"
                size="md"
                fullWidth
                onClick={() => setAdPendingDelete(null)}
              >
                انصراف
              </Button>
              <Button
                variant="primary"
                size="md"
                fullWidth
                onClick={confirmDelete}
                className="bg-[#C53929] hover:bg-[#A62E20]"
              >
                <Trash2 size={16} strokeWidth={1.75} />
                <span>بله، حذف شود</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
