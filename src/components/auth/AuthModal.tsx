'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, ArrowRight, Smartphone, User as UserIcon } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button, Input, Modal } from '@/components/ui';
import {
  formatPhoneDisplay,
  isValidIranMobile,
  normalizeDigits,
  normalizeIranMobile,
  toPersianDigits,
} from '@/lib/format';

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, login } = useApp();

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState<string[]>(['', '', '', '']);
  const [errors, setErrors] = useState<{ name?: string; phone?: string; otp?: string }>({});

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (isAuthModalOpen) {
      setStep(1);
      setOtp(['', '', '', '']);
      setErrors({});
    }
  }, [isAuthModalOpen]);

  useEffect(() => {
    if (isAuthModalOpen && step === 2) {
      const timer = window.setTimeout(() => {
        otpRefs.current[0]?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [isAuthModalOpen, step]);

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; phone?: string } = {};

    if (name.trim().length < 2) {
      nextErrors.name = 'لطفاً نام و نام خانوادگی معتبر وارد کنید.';
    }
    if (!isValidIranMobile(phone)) {
      nextErrors.phone = 'شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setOtp(['', '', '', '']);
    setStep(2);
  };

  const handleOtpChange = (index: number, rawValue: string) => {
    const clean = normalizeDigits(rawValue);
    if (!clean) {
      const next = [...otp];
      next[index] = '';
      setOtp(next);
      return;
    }

    // Handle paste of 4 digits
    if (clean.length > 1) {
      const chars = clean.slice(0, 4).split('');
      const next = ['', '', '', ''];
      chars.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setOtp(next);
      setErrors({});
      const focusIdx = Math.min(3, chars.length);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otp];
    next[index] = clean;
    setOtp(next);
    setErrors({});

    if (index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length !== 4) {
      setErrors({ otp: 'لطفاً کد تأیید ۴ رقمی را کامل وارد کنید.' });
      return;
    }

    login({
      name: name.trim(),
      phone: normalizeIranMobile(phone),
    });
  };

  const fillDemoOtp = () => {
    setOtp(['1', '2', '3', '4']);
    setErrors({});
    otpRefs.current[3]?.focus();
  };

  return (
    <Modal
      open={isAuthModalOpen}
      onClose={closeAuthModal}
      title={step === 1 ? 'ورود یا ثبت‌نام در دستانه' : 'تأیید شماره موبایل'}
      description={
        step === 1
          ? 'فقط در چند ثانیه وارد شوید تا آگهی ثبت کنید یا آگهی‌هایتان را مدیریت کنید.'
          : `کد ۴ رقمی آزمایشی برای شماره ${formatPhoneDisplay(phone)} آماده است.`
      }
      size="sm"
    >
      {step === 1 ? (
        <form onSubmit={handleStep1Submit} className="space-y-4" noValidate>
          <Input
            label="نام و نام خانوادگی"
            placeholder="مثلاً: مریم رضایی"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            startIcon={<UserIcon size={17} strokeWidth={1.75} />}
            error={errors.name}
            required
            autoComplete="name"
          />

          <Input
            label="شماره موبایل"
            placeholder="09123456789"
            dir="ltr"
            inputMode="numeric"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            startIcon={<Smartphone size={17} strokeWidth={1.75} />}
            error={errors.phone}
            required
            className="text-left tabular-nums"
            autoComplete="tel"
          />

          <div className="rounded-xl bg-[#F2ECE1]/70 px-3.5 py-2.5 text-xs leading-5 text-[#6E655F]">
            اطلاعات شما فقط در مرورگر خودتان ذخیره می‌شود و نیازی به پیامک واقعی نیست.
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth>
            دریافت کد تأیید
          </Button>
        </form>
      ) : (
        <form onSubmit={handleStep2Submit} className="space-y-4" noValidate>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#3F624D]/20 bg-[#EAF2EC] px-3.5 py-2.5 text-xs text-[#3F624D]">
            <div className="flex items-center gap-2">
              <ShieldCheck size={17} strokeWidth={1.75} className="shrink-0" />
              <span>کد آزمایشی: ۱۲۳۴ — یا هر کد ۴ رقمی</span>
            </div>
            <button
              type="button"
              onClick={fillDemoOtp}
              className="shrink-0 font-bold underline underline-offset-4 hover:text-[#231F1E]"
            >
              پر کردن
            </button>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#231F1E]">
              کد تأیید ۴ رقمی
            </label>
            <div dir="ltr" className="grid grid-cols-4 gap-2.5">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    otpRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={digit ? toPersianDigits(digit) : ''}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  aria-label={`رقم ${toPersianDigits(index + 1)} کد تأیید`}
                  className={[
                    'h-12 w-full rounded-xl border bg-[#FFFFFF] text-center text-lg font-bold text-[#231F1E] tabular-nums transition-all',
                    'focus:outline-none focus:ring-2',
                    errors.otp
                      ? 'border-[#C53929] focus:border-[#C53929] focus:ring-[#C53929]/20'
                      : 'border-[#EAE2D6] focus:border-[#C85A32] focus:ring-[#C85A32]/25',
                  ].join(' ')}
                />
              ))}
            </div>
            {errors.otp && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#C53929]">
                {errors.otp}
              </p>
            )}
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth>
            تأیید و ورود
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            fullWidth
            onClick={() => {
              setStep(1);
              setErrors({});
            }}
          >
            <ArrowRight size={15} strokeWidth={1.75} />
            ویرایش شماره موبایل
          </Button>
        </form>
      )}
    </Modal>
  );
}
