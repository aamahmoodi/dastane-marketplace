'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bookmark,
  ChevronDown,
  LogOut,
  MapPin,
  Plus,
  Search,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { IRAN_CITIES } from '@/data/cities';
import { Button } from '@/components/ui';
import { getInitials, toPersianDigits } from '@/lib/format';

function BrandMark() {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C85A32] text-white shadow-sm">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M8 4h8l-1 4c2.8 1.4 4.5 4.1 4.5 7.2 0 2.7-2 4.8-4.7 4.8H9.2c-2.7 0-4.7-2.1-4.7-4.8 0-3.1 1.7-5.8 4.5-7.2L8 4Z" />
        <path d="M9.5 14.5c1.5 1.2 3.5 1.2 5 0" />
      </svg>
    </span>
  );
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    logout,
    openAuthModal,
    searchQuery,
    setSearchQuery,
    selectedCity,
    setSelectedCity,
    ads,
    bookmarks,
  } = useApp();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const userAdsCount = ads.filter((ad) => ad.isUserCreated).length;
  const myTotalBadge = userAdsCount + bookmarks.length;

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname !== '/') {
      router.push('/');
    }
  };

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    if (pathname !== '/') {
      router.push('/');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE2D6] bg-[#FAF7F2]/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Desktop Header (lg+) */}
        <div className="hidden h-[72px] items-center justify-between gap-5 lg:flex">
          {/* Right (Start in RTL): Brand */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-xl py-1 transition-opacity hover:opacity-90"
          >
            <BrandMark />
            <div className="flex flex-col">
              <span className="text-lg font-extrabold tracking-tight text-[#231F1E] leading-none">
                دستانه
              </span>
              <span className="mt-1 text-[11px] font-medium text-[#6E655F] leading-none">
                بازارچه خانگی و دست‌ساز
              </span>
            </div>
          </Link>

          {/* Center: Unified Search + City Selector */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex min-w-0 flex-1 max-w-2xl items-center rounded-xl border border-[#EAE2D6] bg-[#FFFFFF] shadow-sm transition-all focus-within:border-[#C85A32] focus-within:ring-2 focus-within:ring-[#C85A32]/20"
          >
            <div className="relative flex min-w-0 flex-1 items-center">
              <Search
                size={18}
                strokeWidth={1.75}
                className="pointer-events-none absolute start-3.5 text-[#6E655F]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="جستجو در ترشی، شیرینی، زیورآلات، دکور خانگی..."
                aria-label="جستجوی آگهی"
                className="h-11 w-full min-w-0 bg-transparent ps-10 pe-8 text-sm text-[#231F1E] placeholder:text-[#6E655F]/75 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="پاک کردن جستجو"
                  className="absolute end-2 flex h-7 w-7 items-center justify-center rounded-lg text-[#6E655F] hover:bg-[#F2ECE1] hover:text-[#231F1E]"
                >
                  <X size={15} strokeWidth={1.75} />
                </button>
              )}
            </div>

            <span className="h-6 w-px shrink-0 bg-[#EAE2D6]" aria-hidden="true" />

            <div className="relative flex shrink-0 items-center">
              <MapPin
                size={16}
                strokeWidth={1.75}
                className="pointer-events-none absolute start-3 text-[#C85A32]"
              />
              <select
                value={selectedCity}
                onChange={(e) => handleCityChange(e.target.value)}
                aria-label="انتخاب شهر"
                className="h-11 w-36 appearance-none bg-transparent ps-9 pe-8 text-sm font-medium text-[#231F1E] cursor-pointer focus:outline-none"
              >
                <option value="">همه شهرها</option>
                {IRAN_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                strokeWidth={1.75}
                className="pointer-events-none absolute end-2.5 text-[#6E655F]"
              />
            </div>
          </form>

          {/* Left (End in RTL): Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/my-ads"
              className={[
                'inline-flex h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition-colors',
                pathname === '/my-ads'
                  ? 'bg-[#F2ECE1] text-[#231F1E]'
                  : 'text-[#6E655F] hover:bg-[#F2ECE1] hover:text-[#231F1E]',
              ].join(' ')}
            >
              <Bookmark size={17} strokeWidth={1.75} />
              <span>آگهی‌های من</span>
              {myTotalBadge > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C85A32]/12 px-1.5 text-[11px] font-bold text-[#C85A32] tabular-nums">
                  {toPersianDigits(myTotalBadge)}
                </span>
              )}
            </Link>

            {user ? (
              <div ref={menuRef} className="relative">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="max-w-[170px]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF2EC] text-xs font-bold text-[#3F624D]">
                    {getInitials(user.name)}
                  </span>
                  <span className="truncate">{user.name}</span>
                  <ChevronDown size={15} strokeWidth={1.75} className="shrink-0 text-[#6E655F]" />
                </Button>

                {menuOpen && (
                  <div className="absolute end-0 top-[calc(100%+8px)] z-50 w-56 rounded-2xl border border-[#EAE2D6] bg-[#FFFFFF] p-2 shadow-card-hover animate-fade-in">
                    <div className="border-b border-[#EAE2D6] px-3 py-2.5">
                      <p className="truncate text-sm font-bold text-[#231F1E]">{user.name}</p>
                      <p dir="ltr" className="mt-0.5 text-end text-xs text-[#6E655F] tabular-nums">
                        {toPersianDigits(user.phone)}
                      </p>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      <Link
                        href="/my-ads"
                        onClick={() => setMenuOpen(false)}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#231F1E] transition-colors hover:bg-[#F2ECE1]"
                      >
                        <Bookmark size={16} strokeWidth={1.75} className="text-[#6E655F]" />
                        <span>آگهی‌ها و نشان‌شده‌ها</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          logout();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#C53929] transition-colors hover:bg-[#FDECEB]"
                      >
                        <LogOut size={16} strokeWidth={1.75} />
                        <span>خروج از حساب</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Button variant="secondary" size="md" onClick={() => openAuthModal()}>
                <UserIcon size={17} strokeWidth={1.75} />
                <span>ورود</span>
              </Button>
            )}

            <Link href="/post">
              <Button variant="primary" size="md">
                <Plus size={18} strokeWidth={2} />
                <span>ثبت آگهی</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Mobile / Tablet Header (< lg) */}
        <div className="flex flex-col gap-2.5 py-3 lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="flex min-w-0 items-center gap-2">
              <BrandMark />
              <div className="min-w-0">
                <span className="block truncate text-base font-extrabold text-[#231F1E] leading-tight">
                  دستانه
                </span>
                <span className="block truncate text-[11px] text-[#6E655F] leading-tight">
                  بازارچه خانگی و دست‌ساز
                </span>
              </div>
            </Link>

            <div className="relative flex shrink-0 items-center rounded-xl border border-[#EAE2D6] bg-[#FFFFFF]">
              <MapPin
                size={15}
                strokeWidth={1.75}
                className="pointer-events-none absolute start-2.5 text-[#C85A32]"
              />
              <select
                value={selectedCity}
                onChange={(e) => handleCityChange(e.target.value)}
                aria-label="انتخاب شهر"
                className="h-9 max-w-[132px] appearance-none bg-transparent ps-8 pe-7 text-xs font-semibold text-[#231F1E] focus:outline-none"
              >
                <option value="">همه شهرها</option>
                {IRAN_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                strokeWidth={1.75}
                className="pointer-events-none absolute end-2 text-[#6E655F]"
              />
            </div>
          </div>

          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search
              size={17}
              strokeWidth={1.75}
              className="pointer-events-none absolute start-3.5 text-[#6E655F]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="جستجوی محصول خانگی یا دست‌ساز..."
              aria-label="جستجوی آگهی"
              className="h-10 w-full min-w-0 rounded-xl border border-[#EAE2D6] bg-[#FFFFFF] ps-10 pe-9 text-sm text-[#231F1E] placeholder:text-[#6E655F]/75 focus:border-[#C85A32] focus:outline-none focus:ring-2 focus:ring-[#C85A32]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="پاک کردن جستجو"
                className="absolute end-2 flex h-7 w-7 items-center justify-center rounded-lg text-[#6E655F] hover:bg-[#F2ECE1]"
              >
                <X size={15} strokeWidth={1.75} />
              </button>
            )}
          </form>
        </div>
      </div>
    </header>
  );
}
