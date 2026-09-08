import React from 'react';
import { User } from '@/types';

interface UserAvatarProps {
  user?: User | null;
  name?: string;
  initials?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showStatus?: boolean;
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  user,
  name,
  initials,
  size = 'sm',
  showStatus = false,
  className = '',
}) => {
  const displayName = user ? user.name : name || 'Unassigned';
  const displayInitials =
    user?.initials ||
    initials ||
    displayName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

  let sizeStyles = 'w-6 h-6 text-[10px]';
  if (size === 'xs') sizeStyles = 'w-5 h-5 text-[9px]';
  if (size === 'md') sizeStyles = 'w-7 h-7 text-xs';
  if (size === 'lg') sizeStyles = 'w-9 h-9 text-sm font-semibold';

  // Deterministic neutral-friendly color based on name length
  const colors = [
    'bg-zinc-100 dark:bg-slate-800 text-zinc-700 dark:text-slate-200 border-zinc-200 dark:border-slate-700',
    'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700',
    'bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-200 border-stone-200 dark:border-slate-700',
    'bg-neutral-100 dark:bg-slate-800 text-neutral-700 dark:text-slate-200 border-neutral-200 dark:border-slate-700',
  ];
  const colorIndex = (displayName.length || 0) % colors.length;
  const colorClass = colors[colorIndex];

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full font-medium shrink-0 border select-none ${sizeStyles} ${colorClass} ${className}`}
      title={displayName}
    >
      <span>{displayInitials}</span>
      {showStatus && user?.status === 'ACTIVE' && (
        <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-emerald-500 rounded-full ring-1 ring-white dark:ring-slate-900" />
      )}
    </div>
  );
};
