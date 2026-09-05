import React from 'react';

interface RoleBadgeProps {
  role: string;
  isSystem?: boolean;
  size?: 'sm' | 'md';
}

export const RoleBadge: React.FC<RoleBadgeProps> = ({ role, isSystem = false, size = 'sm' }) => {
  const getStyles = () => {
    const lower = role.toLowerCase();
    if (lower.includes('admin') || lower.includes('super')) {
      return 'bg-purple-50 text-purple-700 border-purple-200';
    }
    if (lower.includes('lead') || lower.includes('scrum') || lower.includes('owner')) {
      return 'bg-blue-50 text-blue-700 border-blue-200';
    }
    if (lower.includes('developer') || lower.includes('engineer')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (lower.includes('qa') || lower.includes('quality')) {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    return 'bg-zinc-100 text-zinc-700 border-zinc-200';
  };

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium border rounded-[4px] whitespace-nowrap ${getStyles()} ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <span>{role}</span>
      {isSystem && (
        <span className="text-[9px] font-mono opacity-60 ml-0.5 uppercase tracking-wider">
          Sys
        </span>
      )}
    </span>
  );
};
