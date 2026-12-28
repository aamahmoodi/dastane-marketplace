'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
  startIcon?: React.ReactNode;
  wrapperClassName?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      label,
      error,
      hint,
      options,
      placeholder,
      startIcon,
      id,
      className = '',
      wrapperClassName = '',
      required,
      ...rest
    },
    ref
  ) {
    const generatedId = React.useId();
    const selectId = id ?? generatedId;

    return (
      <div className={`min-w-0 ${wrapperClassName}`}>
        {label && (
          <label
            htmlFor={selectId}
            className="mb-1.5 flex items-center gap-1 text-sm font-semibold text-[#231F1E]"
          >
            <span>{label}</span>
            {required && <span className="text-[#C53929]">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {startIcon && (
            <span className="pointer-events-none absolute start-3 flex items-center text-[#6E655F]">
              {startIcon}
            </span>
          )}
          <select
            ref={ref}
            id={selectId}
            required={required}
            aria-invalid={Boolean(error)}
            className={[
              'h-11 w-full min-w-0 appearance-none rounded-xl border bg-[#FFFFFF] text-sm text-[#231F1E] transition-all duration-150 cursor-pointer',
              'focus:outline-none focus:ring-2',
              error
                ? 'border-[#C53929] focus:border-[#C53929] focus:ring-[#C53929]/20'
                : 'border-[#EAE2D6] focus:border-[#C85A32] focus:ring-[#C85A32]/25',
              startIcon ? 'ps-9' : 'ps-3.5',
              'pe-9',
              'disabled:cursor-not-allowed disabled:bg-[#F2ECE1]/70 disabled:text-[#6E655F]',
              className,
            ]
              .filter(Boolean)
              .join(' ')}
            {...rest}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            strokeWidth={1.75}
            className="pointer-events-none absolute end-3 text-[#6E655F]"
          />
        </div>
        {error ? (
          <p role="alert" className="mt-1.5 text-xs font-medium text-[#C53929]">
            {error}
          </p>
        ) : hint ? (
          <p className="mt-1.5 text-xs text-[#6E655F]">{hint}</p>
        ) : null}
      </div>
    );
  }
);
