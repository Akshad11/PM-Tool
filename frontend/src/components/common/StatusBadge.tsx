import React from 'react';
import { IssueStatus } from '@/types';

interface StatusBadgeProps {
  status: IssueStatus;
  size?: 'xs' | 'sm';
  showDot?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'sm',
  showDot = true,
  className = '',
}) => {
  let label = 'Backlog';
  let dotColor = 'bg-zinc-400';
  let badgeStyles = 'bg-zinc-100 text-zinc-700 border-zinc-200';

  switch (status) {
    case 'BACKLOG':
      label = 'Backlog';
      dotColor = 'bg-zinc-400';
      badgeStyles = 'bg-zinc-100/90 text-zinc-700 border-zinc-200';
      break;
    case 'TODO':
      label = 'Todo';
      dotColor = 'bg-slate-400';
      badgeStyles = 'bg-slate-50 text-slate-700 border-slate-200';
      break;
    case 'IN_PROGRESS':
      label = 'In Progress';
      dotColor = 'bg-blue-500';
      badgeStyles = 'bg-blue-50/90 text-blue-700 border-blue-200';
      break;
    case 'IN_REVIEW':
      label = 'In Review';
      dotColor = 'bg-amber-500';
      badgeStyles = 'bg-amber-50/90 text-amber-700 border-amber-200';
      break;
    case 'DONE':
      label = 'Done';
      dotColor = 'bg-emerald-500';
      badgeStyles = 'bg-emerald-50/90 text-emerald-700 border-emerald-200';
      break;
    case 'CANCELLED':
      label = 'Cancelled';
      dotColor = 'bg-red-400';
      badgeStyles = 'bg-red-50 text-red-700 border-red-200';
      break;
  }

  const sizeStyles = size === 'xs' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-[4px] border whitespace-nowrap select-none ${sizeStyles} ${badgeStyles} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />}
      <span>{label}</span>
    </span>
  );
};
