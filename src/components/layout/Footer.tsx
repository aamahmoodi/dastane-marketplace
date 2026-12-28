import React from 'react';
import Link from 'next/link';
import { HeartHandshake } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-12 border-t border-[#EAE2D6] bg-[#F2ECE1]/60 pb-24 lg:pb-8">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-bold text-[#231F1E]">
            <HeartHandshake size={18} strokeWidth={1.75} className="text-[#C85A32]" />
            <span>دستانه — ویترین کسب‌وکارهای خانگی و دست‌ساز</span>
          </div>
          <p className="mt-1 text-xs leading-5 text-[#6E655F]">
            ارتباط مستقیم و بی‌واسطه میان تولیدکنندگان خانگی و خریداران در سراسر ایران.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#6E655F]">
          <Link href="/" className="transition-colors hover:text-[#C85A32]">
            ویترین آگهی‌ها
          </Link>
          <Link href="/post" className="transition-colors hover:text-[#C85A32]">
            ثبت آگهی رایگان
          </Link>
          <Link href="/my-ads" className="transition-colors hover:text-[#C85A32]">
            آگهی‌های من
          </Link>
        </div>
      </div>
    </footer>
  );
}
