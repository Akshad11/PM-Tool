import React from 'react';
import { TenantStatus } from '@/types';

interface TenantStatusBadgeProps {
  status: TenantStatus;
  size?: 'sm' | 'md';
}

export const TenantStatusBadge: React.FC<TenantStatusBadgeProps> = ({ status, size = 'sm' }) => {
  const getStyles = () => {
    switch (status) {
      case 'ACTIVE':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
          dot: 'bg-emerald-500',
          label: 'Active',
        };
      case 'TRIAL':
        return {
          bg: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
          dot: 'bg-blue-500',
          label: 'Trial',
        };
      case 'SUSPENDED':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
          dot: 'bg-amber-500',
          label: 'Suspended',
        };
      case 'INACTIVE':
      default:
        return {
          bg: 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
          dot: 'bg-zinc-400',
          label: 'Inactive',
        };
    }
  };

  const { bg, dot, label } = getStyles();

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium border rounded-[4px] whitespace-nowrap ${bg} ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
      <span>{label}</span>
    </span>
  );
};
