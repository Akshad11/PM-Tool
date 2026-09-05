import React from 'react';
import { Priority } from '@/types';
import { AlertCircle, ArrowUp, ArrowDown, Minus, Flame } from 'lucide-react';

interface PriorityBadgeProps {
  priority: Priority;
  size?: 'xs' | 'sm';
  iconOnly?: boolean;
  className?: string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  size = 'sm',
  iconOnly = false,
  className = '',
}) => {
  let label = 'Medium';
  let icon = <Minus className="w-3 h-3 text-amber-500" />;
  let badgeStyles = 'bg-amber-50/70 text-amber-800 border-amber-200';

  switch (priority) {
    case 'URGENT':
      label = 'Urgent';
      icon = <Flame className="w-3 h-3 text-red-600 fill-red-100" />;
      badgeStyles = 'bg-red-50 text-red-700 border-red-200 font-semibold';
      break;
    case 'HIGH':
      label = 'High';
      icon = <ArrowUp className="w-3 h-3 text-red-500" />;
      badgeStyles = 'bg-red-50/60 text-red-700 border-red-200';
      break;
    case 'MEDIUM':
      label = 'Medium';
      icon = <Minus className="w-3 h-3 text-amber-500" />;
      badgeStyles = 'bg-amber-50/70 text-amber-800 border-amber-200';
      break;
    case 'LOW':
      label = 'Low';
      icon = <ArrowDown className="w-3 h-3 text-blue-500" />;
      badgeStyles = 'bg-blue-50/60 text-blue-700 border-blue-200';
      break;
    case 'NONE':
      label = 'None';
      icon = <Minus className="w-3 h-3 text-zinc-400" />;
      badgeStyles = 'bg-zinc-100 text-zinc-500 border-zinc-200';
      break;
  }

  if (iconOnly) {
    return (
      <span
        title={`Priority: ${label}`}
        className={`inline-flex items-center justify-center p-1 rounded hover:bg-zinc-100 transition-colors ${className}`}
      >
        {icon}
      </span>
    );
  }

  const sizeStyles = size === 'xs' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded-[4px] border whitespace-nowrap select-none ${sizeStyles} ${badgeStyles} ${className}`}
    >
      {icon}
      <span>{label}</span>
    </span>
  );
};
