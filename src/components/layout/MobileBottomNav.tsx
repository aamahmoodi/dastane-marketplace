'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, LogOut, PlusCircle, Store, User as UserIcon } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button, Modal } from '@/components/ui';
import { formatPhoneDisplay, getInitials } from '@/lib/format';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user, logout, openAuthModal } = useApp();
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);

  // On Ad details page, mobile displays the dedicated Sticky Contact CTA bar at bottom
  if (pathname.startsWith('/ads/')) {
    return null;
  }

  const navItems = [
    {
      key: 'home',
      label: 'ویترین',
      href: '/',
      active: pathname === '/',
      Icon: Store,
    },
    {
      key: 'post',
      label: 'ثبت آگهی',
      href: '/post',
      active: pathname === '/post',
      Icon: PlusCircle,
    },
    {
      key: 'my-ads',
      label: 'آگهی‌های من',
      href: '/my-ads',
      active: pathname === '/my-ads',
      Icon: Bookmark,
    },
  ];

  return (
    <>
      <nav
        aria-label="ناوبری پایین موبایل"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#EAE2D6] bg-[#FFFFFF]/95 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 px-2 py-1.5">
          {navItems.map(({ key, label, href, active, Icon }) => (
            <Link
              key={key}
              href={href}
              className={[
                'flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors',
                active ? 'text-[#C85A32]' : 'text-[#6E655F] hover:text-[#231F1E]',
              ].join(' ')}
            >
              <span
                className={[
                  'flex h-7 w-11 items-center justify-center rounded-full transition-colors',
                  active ? 'bg-[#C85A32]/12' : 'bg-transparent',
                ].join(' ')}
              >
                <Icon size={19} strokeWidth={1.75} />
              </span>
              <span className="truncate">{label}</span>
            </Link>
          ))}

          <button
            type="button"
            onClick={() => {
              if (user) {
                setAccountSheetOpen(true);
              } else {
                openAuthModal();
              }
            }}
            className={[
              'flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors',
              accountSheetOpen || user ? 'text-[#231F1E]' : 'text-[#6E655F]',
            ].join(' ')}
          >
            <span
              className={[
                'flex h-7 w-11 items-center justify-center rounded-full transition-colors',
                user ? 'bg-[#EAF2EC] text-[#3F624D]' : 'bg-transparent',
              ].join(' ')}
            >
              <UserIcon size={19} strokeWidth={1.75} />
            </span>
            <span className="max-w-[76px] truncate">{user ? user.name : 'حساب کاربری'}</span>
          </button>
        </div>
      </nav>

      <Modal
        open={accountSheetOpen && Boolean(user)}
        onClose={() => setAccountSheetOpen(false)}
        title="حساب کاربری"
        size="sm"
      >
        {user && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-2xl border border-[#EAE2D6] bg-[#FAF7F2] p-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EAF2EC] text-base font-bold text-[#3F624D]">
                {getInitials(user.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#231F1E]">{user.name}</p>
                <p dir="ltr" className="mt-0.5 text-end text-xs text-[#6E655F] tabular-nums">
                  {formatPhoneDisplay(user.phone)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <Link href="/my-ads" onClick={() => setAccountSheetOpen(false)}>
                <Button variant="secondary" size="md" fullWidth>
                  <Bookmark size={17} strokeWidth={1.75} />
                  <span>مشاهده آگهی‌ها و نشان‌شده‌ها</span>
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="md"
                fullWidth
                className="text-[#C53929] hover:bg-[#FDECEB] hover:text-[#C53929]"
                onClick={() => {
                  setAccountSheetOpen(false);
                  logout();
                }}
              >
                <LogOut size={17} strokeWidth={1.75} />
                <span>خروج از حساب کاربری</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
