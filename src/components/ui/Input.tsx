'use client';

import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  startIcon?: React.ReactNode;
  endAdornment?: React.ReactNode;
  wrapperClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      label,
      error,
      hint,
      startIcon,
      endAdornment,
      id,
      className = '',
      wrapperClassName = '',
      required,
      ...rest
    },
    ref
  ) {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className={`min-w-0 ${wrapperClassName}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 flex items-center gap-1 text-sm font-semibold text-[#231F1E]"
          >
            <span>{label}</span>
            {required && <span className="text-[#C53929]">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {startIcon && (
            <span className="pointer-events-none absolute start-3.5 flex items-center text-[#6E655F]">
              {startIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={Boolean(error)}
            className={[
              'h-11 w-full min-w-0 rounded-xl border bg-[#FFFFFF] text-sm text-[#231F1E] placeholder:text-[#6E655F]/75 transition-all duration-150',
              'focus:outline-none focus:ring-2',
              error
                ? 'border-[#C53929] focus:border-[#C53929] focus:ring-[#C53929]/20'
                : 'border-[#EAE2D6] focus:border-[#C85A32] focus:ring-[#C85A32]/25',
              startIcon ? 'ps-10' : 'ps-3.5',
              endAdornment ? 'pe-14' : 'pe-3.5',
              'disabled:cursor-not-allowed disabled:bg-[#F2ECE1]/70 disabled:text-[#6E655F]',
              className,
            ]
              .filter(Boolean)
              .join(' ')}
            {...rest}
          />
          {endAdornment && (
            <span className="absolute end-3 flex items-center text-xs font-medium text-[#6E655F]">
              {endAdornment}
            </span>
          )}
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
