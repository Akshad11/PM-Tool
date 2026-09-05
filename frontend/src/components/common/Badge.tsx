import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'neutral' | 'blue' | 'green' | 'amber' | 'red' | 'purple';
  size?: 'xs' | 'sm';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'sm',
  className = '',
}) => {
  let sizeStyles = 'px-1.5 py-0.5 text-[11px] leading-tight';
  if (size === 'xs') sizeStyles = 'px-1 py-0.2 text-[10px] leading-none';

  let variantStyles = 'bg-zinc-100 text-zinc-700 border-zinc-200';
  switch (variant) {
    case 'neutral':
      variantStyles = 'bg-zinc-100 text-zinc-600 border-zinc-200';
      break;
    case 'blue':
      variantStyles = 'bg-blue-50 text-blue-700 border-blue-200';
      break;
    case 'green':
      variantStyles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      break;
    case 'amber':
      variantStyles = 'bg-amber-50 text-amber-700 border-amber-200';
      break;
    case 'red':
      variantStyles = 'bg-red-50 text-red-700 border-red-200';
      break;
    case 'purple':
      variantStyles = 'bg-purple-50 text-purple-700 border-purple-200';
      break;
  }

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded-[4px] border whitespace-nowrap select-none ${sizeStyles} ${variantStyles} ${className}`}
    >
      {children}
    </span>
  );
};
