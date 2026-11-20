import React from 'react';

interface RoleBadgeProps {
  role: string;
  isSystem?: boolean;
  size?: 'sm' | 'md';
}

export const RoleBadge: React.FC<RoleBadgeProps> = ({ role, isSystem = false, size = 'sm' }) => {
  const safeRole = role || 'Member';
  const getStyles = () => {
    const lower = safeRole.toLowerCase();
    if (lower.includes('admin') || lower.includes('super')) {
      return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/60';
    }
    if (lower.includes('lead') || lower.includes('scrum') || lower.includes('owner') || lower.includes('manager')) {
      return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60';
    }
    if (lower.includes('developer') || lower.includes('engineer') || lower.includes('contributor')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
    }
    if (lower.includes('qa') || lower.includes('quality') || lower.includes('test')) {
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
    }
    return 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  };

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium border rounded-[4px] whitespace-nowrap ${getStyles()} ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <span>{safeRole}</span>
      {isSystem && (
        <span className="text-[9px] font-mono opacity-60 ml-0.5 uppercase tracking-wider">
          Sys
        </span>
      )}
    </span>
  );
};
