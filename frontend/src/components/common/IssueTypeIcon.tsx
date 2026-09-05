import React from 'react';
import { IssueType } from '@/types';
import { Bookmark, CheckSquare, AlertCircle, Zap } from 'lucide-react';

interface IssueTypeIconProps {
  type: IssueType;
  className?: string;
  size?: 'xs' | 'sm' | 'md';
}

export const IssueTypeIcon: React.FC<IssueTypeIconProps> = ({ type, className = '', size = 'sm' }) => {
  let sizeStyles = 'w-3.5 h-3.5';
  if (size === 'xs') sizeStyles = 'w-3 h-3';
  if (size === 'md') sizeStyles = 'w-4 h-4';

  switch (type) {
    case 'EPIC':
      return (
        <span
          title="Epic"
          className={`inline-flex items-center justify-center p-0.5 rounded bg-purple-50 text-purple-600 border border-purple-200 ${className}`}
        >
          <Zap className={`${sizeStyles} fill-purple-100`} />
        </span>
      );
    case 'STORY':
      return (
        <span
          title="Story"
          className={`inline-flex items-center justify-center p-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-200 ${className}`}
        >
          <Bookmark className={`${sizeStyles} fill-emerald-100`} />
        </span>
      );
    case 'BUG':
      return (
        <span
          title="Bug"
          className={`inline-flex items-center justify-center p-0.5 rounded bg-red-50 text-red-600 border border-red-200 ${className}`}
        >
          <AlertCircle className={`${sizeStyles} fill-red-100`} />
        </span>
      );
    case 'TASK':
    default:
      return (
        <span
          title="Task"
          className={`inline-flex items-center justify-center p-0.5 rounded bg-blue-50 text-blue-600 border border-blue-200 ${className}`}
        >
          <CheckSquare className={sizeStyles} />
        </span>
      );
  }
};
