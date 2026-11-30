import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

interface FieldWrapperProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

export function FieldWrapper({ label, error, hint, required, children }: FieldWrapperProps) {
  return (
    <label className="flex flex-col gap-1.5">
      {label && (
        <span className="text-sm font-medium text-ink-700">
          {label} {required && <span className="text-danger-600">*</span>}
        </span>
      )}
      {children}
      {error ? (
        <span className="text-xs text-danger-600">{error}</span>
      ) : hint ? (
        <span className="text-xs text-ink-500">{hint}</span>
      ) : null}
    </label>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leadingIcon?: ReactNode;
}

export function Input({ label, error, hint, required, leadingIcon, className, ...rest }: InputProps) {
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required}>
      <div className="relative">
        {leadingIcon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300">{leadingIcon}</span>}
        <input
          className={cn(
            "w-full h-10 rounded-[var(--radius-control)] border bg-white px-3 text-sm text-ink-900 placeholder:text-ink-300 transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500",
            error ? "border-danger-600" : "border-border hover:border-ink-300",
            leadingIcon && "pl-9",
            "disabled:bg-canvas disabled:text-ink-300",
            className
          )}
          aria-invalid={!!error}
          {...rest}
        />
      </div>
    </FieldWrapper>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  placeholder?: string;
}

export function Select({ label, error, hint, required, placeholder, className, children, ...rest }: SelectProps) {
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required}>
      <div className="relative">
        <select
          className={cn(
            "w-full h-10 rounded-[var(--radius-control)] border bg-white pl-3 pr-8 text-sm text-ink-900 appearance-none transition-colors",
            "focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500",
            error ? "border-danger-600" : "border-border hover:border-ink-300",
            "disabled:bg-canvas disabled:text-ink-300",
            className
          )}
          aria-invalid={!!error}
          {...rest}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {children}
        </select>
        <svg className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-ink-500" width="12" height="8" viewBox="0 0 12 8" fill="none">
          <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </FieldWrapper>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

export function Textarea({ label, error, hint, required, className, ...rest }: TextareaProps) {
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required}>
      <textarea
        className={cn(
          "w-full min-h-[88px] rounded-[var(--radius-control)] border bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-300 transition-colors",
          "focus:outline-none focus:ring-2 focus:ring-accent-500/30 focus:border-accent-500",
          error ? "border-danger-600" : "border-border hover:border-ink-300",
          className
        )}
        {...rest}
      />
    </FieldWrapper>
  );
}
