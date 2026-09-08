import React, { SelectHTMLAttributes, forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options?: { value: string | number; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, hint, error, options, children, className = '', id, ...props }, ref) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1 text-left">
        {label && (
          <label htmlFor={selectId} className="text-xs font-medium text-zinc-700 dark:text-slate-300 select-none">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          <select
            id={selectId}
            ref={ref}
            className={`w-full h-8 pl-2.5 pr-8 text-xs bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100 border rounded-[5px] appearance-none transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-purple-500/50 focus:ring-offset-1 disabled:bg-zinc-50 dark:disabled:bg-slate-900 disabled:text-zinc-400 dark:disabled:text-slate-600 disabled:cursor-not-allowed ${
              error ? 'border-red-300 dark:border-red-800 focus:ring-red-200' : 'border-zinc-200 dark:border-slate-700 hover:border-zinc-300 dark:hover:border-slate-600 focus:border-zinc-400 dark:focus:border-purple-500'
            } ${className}`}
            {...props}
          >
            {options
              ? options.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-400 dark:text-slate-500 absolute right-2.5 pointer-events-none" />
        </div>
        {error && <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">{error}</p>}
        {!error && hint && <p className="text-[11px] text-zinc-500 dark:text-slate-400 mt-0.5">{hint}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';
