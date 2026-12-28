'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  hideHeader?: boolean;
  children: React.ReactNode;
}

const SIZE_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  hideHeader = false,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title ?? 'پنجره گفتگو'}
    >
      <div
        className="fixed inset-0 bg-[#231F1E]/55 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={[
          'relative z-10 w-full max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#EAE2D6] bg-[#FFFFFF] shadow-2xl animate-fade-in',
          SIZE_CLASSES[size],
        ].join(' ')}
      >
        {!hideHeader && (
          <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[#EAE2D6] bg-[#FFFFFF] px-5 py-4">
            <div className="min-w-0">
              {title && (
                <h2 className="text-base font-bold text-[#231F1E] sm:text-lg">{title}</h2>
              )}
              {description && (
                <p className="mt-0.5 text-xs text-[#6E655F] sm:text-sm">{description}</p>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={onClose}
              aria-label="بستن"
              className="shrink-0"
            >
              <X size={18} strokeWidth={1.75} />
            </Button>
          </div>
        )}
        <div className={hideHeader ? '' : 'p-5'}>{children}</div>
      </div>
    </div>
  );
}
