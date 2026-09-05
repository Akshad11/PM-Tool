import React from 'react';

interface LoadingStateProps {
  type?: 'table' | 'cards' | 'page' | 'list';
  rows?: number;
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  type = 'page',
  rows = 5,
  className = '',
}) => {
  if (type === 'table') {
    return (
      <div className={`w-full border border-zinc-200 rounded-[6px] overflow-hidden bg-white ${className}`}>
        <div className="h-9 bg-zinc-50 border-b border-zinc-200 px-4 flex items-center gap-4">
          <div className="h-3 w-20 bg-zinc-200 rounded animate-pulse" />
          <div className="h-3 w-32 bg-zinc-200 rounded animate-pulse" />
          <div className="h-3 w-16 bg-zinc-200 rounded animate-pulse ml-auto" />
        </div>
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-10 border-b border-zinc-100 px-4 flex items-center gap-4 last:border-0"
          >
            <div className="w-4 h-4 bg-zinc-100 rounded animate-pulse shrink-0" />
            <div className="h-3 w-16 bg-zinc-100 rounded animate-pulse" />
            <div className="h-3 w-48 bg-zinc-100 rounded animate-pulse" />
            <div className="h-3 w-24 bg-zinc-100 rounded animate-pulse ml-auto" />
            <div className="w-6 h-6 bg-zinc-100 rounded-full animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'cards') {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${className}`}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="border border-zinc-200 rounded-[6px] p-4 bg-white space-y-3"
          >
            <div className="h-4 w-28 bg-zinc-100 rounded animate-pulse" />
            <div className="h-3 w-full bg-zinc-100 rounded animate-pulse" />
            <div className="h-3 w-2/3 bg-zinc-100 rounded animate-pulse" />
            <div className="h-5 w-20 bg-zinc-100 rounded animate-pulse pt-2" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`w-full p-6 space-y-4 ${className}`}>
      <div className="h-6 w-48 bg-zinc-200 rounded animate-pulse" />
      <div className="h-3 w-96 bg-zinc-100 rounded animate-pulse" />
      <div className="h-32 w-full bg-zinc-50 border border-zinc-200 rounded-[6px] animate-pulse" />
    </div>
  );
};
