import React, { ButtonHTMLAttributes, forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'icon-sm' | 'icon-md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  'aria-label'?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'secondary',
      size = 'sm',
      isLoading = false,
      leftIcon,
      rightIcon,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    // Base styles: compact, precise, clear focus ring
    const baseStyles =
      'inline-flex items-center justify-center font-medium transition-colors select-none focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none rounded-[5px] text-xs';

    // Size variants
    let sizeStyles = '';
    switch (size) {
      case 'xs':
        sizeStyles = 'h-6 px-2 text-[11px] gap-1';
        break;
      case 'sm':
        sizeStyles = 'h-7 px-2.5 text-xs gap-1.5';
        break;
      case 'md':
        sizeStyles = 'h-8 px-3 text-xs gap-2';
        break;
      case 'lg':
        sizeStyles = 'h-9 px-4 text-sm gap-2';
        break;
      case 'icon-sm':
        sizeStyles = 'h-7 w-7 p-0 justify-center';
        break;
      case 'icon-md':
        sizeStyles = 'h-8 w-8 p-0 justify-center';
        break;
    }

    // Color/Variant styles - restrained, professional Light & Dark Mode palette
    let variantStyles = '';
    switch (variant) {
      case 'primary':
        variantStyles =
          'bg-zinc-900 text-white hover:bg-zinc-800 active:bg-black shadow-xs border border-zinc-900 dark:bg-purple-600 dark:hover:bg-purple-500 dark:border-purple-600 dark:text-white';
        break;
      case 'secondary':
        variantStyles =
          'bg-white text-zinc-800 border border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 active:bg-zinc-100 shadow-2xs dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-750 dark:hover:border-slate-600';
        break;
      case 'outline':
        variantStyles =
          'bg-transparent text-zinc-700 border border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 active:bg-zinc-100 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800 dark:hover:border-slate-600';
        break;
      case 'ghost':
        variantStyles =
          'bg-transparent text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80 active:bg-zinc-200/70 border border-transparent dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/70';
        break;
      case 'destructive':
        variantStyles =
          'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 active:bg-red-200/80 focus:ring-red-300 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/60 dark:hover:bg-red-900/40';
        break;
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${sizeStyles} ${variantStyles} ${className}`}
        {...props}
      >
        {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        {!isLoading && leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>}
        {children && <span className="whitespace-nowrap truncate">{children}</span>}
        {!isLoading && rightIcon && <span className="shrink-0 flex items-center">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
