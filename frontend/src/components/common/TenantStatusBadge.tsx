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
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          dot: 'bg-emerald-500',
          label: 'Active',
        };
      case 'TRIAL':
        return {
          bg: 'bg-blue-50 text-blue-700 border-blue-200',
          dot: 'bg-blue-500',
          label: 'Trial',
        };
      case 'SUSPENDED':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          dot: 'bg-amber-500',
          label: 'Suspended',
        };
      case 'INACTIVE':
      default:
        return {
          bg: 'bg-zinc-100 text-zinc-600 border-zinc-200',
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
