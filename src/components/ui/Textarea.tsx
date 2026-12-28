'use client';

import React from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  wrapperClassName?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      label,
      error,
      hint,
      id,
      className = '',
      wrapperClassName = '',
      required,
      rows = 4,
      ...rest
    },
    ref
  ) {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;

    return (
      <div className={`min-w-0 ${wrapperClassName}`}>
        {label && (
          <label
            htmlFor={textareaId}
            className="mb-1.5 flex items-center gap-1 text-sm font-semibold text-[#231F1E]"
          >
            <span>{label}</span>
            {required && <span className="text-[#C53929]">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          required={required}
          aria-invalid={Boolean(error)}
          className={[
            'w-full min-w-0 rounded-xl border bg-[#FFFFFF] px-3.5 py-3 text-sm leading-6 text-[#231F1E] placeholder:text-[#6E655F]/75 transition-all duration-150 resize-y',
            'focus:outline-none focus:ring-2',
            error
              ? 'border-[#C53929] focus:border-[#C53929] focus:ring-[#C53929]/20'
              : 'border-[#EAE2D6] focus:border-[#C85A32] focus:ring-[#C85A32]/25',
            'disabled:cursor-not-allowed disabled:bg-[#F2ECE1]/70 disabled:text-[#6E655F]',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />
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
