import React from 'react';
import Link from 'next/link';
import { ArrowRight, Store } from 'lucide-react';
import { Button } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="flex flex-col items-center rounded-2xl border border-[#EAE2D6] bg-[#FFFFFF] px-6 py-14 text-center shadow-card">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F2ECE1] text-[#C85A32]">
          <Store size={30} strokeWidth={1.75} />
        </span>
        <h1 className="mt-4 text-lg font-extrabold text-[#231F1E] sm:text-xl">
          صفحه مورد نظر پیدا نشد
        </h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-[#6E655F]">
          آدرسی که وارد کرده‌اید در دستانه وجود ندارد یا جابه‌جا شده است.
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
