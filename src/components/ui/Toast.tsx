'use client';

import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import type { ToastMessage } from '@/types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const VARIANT_STYLES = {
  success: {
    container: 'border-[#2E7D4F]/25 bg-[#FFFFFF] text-[#231F1E]',
    iconBg: 'bg-[#EAF2EC] text-[#2E7D4F]',
    Icon: CheckCircle2,
  },
  error: {
    container: 'border-[#C53929]/25 bg-[#FFFFFF] text-[#231F1E]',
    iconBg: 'bg-[#FDECEB] text-[#C53929]',
    Icon: AlertCircle,
  },
  info: {
    container: 'border-[#EAE2D6] bg-[#FFFFFF] text-[#231F1E]',
    iconBg: 'bg-[#F2ECE1] text-[#C85A32]',
    Icon: Info,
  },
};

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col items-center gap-2 lg:inset-x-auto lg:top-auto lg:bottom-6 lg:end-6 lg:items-end"
    >
      {toasts.map((toast) => {
        const style = VARIANT_STYLES[toast.variant];
        const Icon = style.Icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={[
              'pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border px-3.5 py-3 shadow-card-hover animate-fade-in',
              style.container,
            ].join(' ')}
          >
            <span
              className={[
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                style.iconBg,
              ].join(' ')}
            >
              <Icon size={18} strokeWidth={1.75} />
            </span>
            <p className="min-w-0 flex-1 text-sm font-medium leading-5 text-[#231F1E]">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="بستن اعلان"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#6E655F] transition-colors hover:bg-[#F2ECE1] hover:text-[#231F1E]"
            >
              <X size={15} strokeWidth={1.75} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
