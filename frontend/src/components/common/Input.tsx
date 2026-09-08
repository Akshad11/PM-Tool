import React, { InputHTMLAttributes, forwardRef } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, leftIcon, rightIcon, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1 text-left">
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium text-zinc-700 dark:text-slate-300 select-none">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-2.5 text-zinc-400 dark:text-slate-500 pointer-events-none flex items-center">
              {leftIcon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`w-full h-8 px-2.5 text-xs bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500 border rounded-[5px] transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-purple-500/50 focus:ring-offset-1 disabled:bg-zinc-50 dark:disabled:bg-slate-900 disabled:text-zinc-400 dark:disabled:text-slate-600 disabled:cursor-not-allowed ${
              leftIcon ? 'pl-8' : ''
            } ${rightIcon ? 'pr-8' : ''} ${
              error
                ? 'border-red-300 dark:border-red-800 focus:border-red-400 focus:ring-red-200'
                : 'border-zinc-200 dark:border-slate-700 hover:border-zinc-300 dark:hover:border-slate-600 focus:border-zinc-400 dark:focus:border-purple-500'
            } ${className}`}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-2.5 text-zinc-400 dark:text-slate-500 pointer-events-none flex items-center">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">{error}</p>}
        {!error && hint && <p className="text-[11px] text-zinc-500 dark:text-slate-400 mt-0.5">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
