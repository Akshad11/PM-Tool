import React, { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  breadcrumbs?: { label: string; onClick?: () => void }[];
  filters?: ReactNode;
  badge?: ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  actions,
  breadcrumbs,
  filters,
  badge,
}) => {
  return (
    <div className="border-b border-zinc-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-4 sm:px-6 py-3.5 sm:py-4 transition-colors">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-slate-400 mb-1 overflow-x-auto whitespace-nowrap">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span className="text-zinc-300 dark:text-slate-600">/</span>}
              {crumb.onClick ? (
                <button
                  onClick={crumb.onClick}
                  className="hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                >
                  {crumb.label}
                </button>
              ) : (
                <span className="text-zinc-800 dark:text-slate-200 font-medium">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <h1 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-white tracking-tight truncate">{title}</h1>
          {badge}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
      </div>

      {subtitle && <p className="text-xs text-zinc-500 dark:text-slate-400 mt-1 max-w-3xl">{subtitle}</p>}

      {filters && <div className="mt-3.5 pt-3 border-t border-zinc-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">{filters}</div>}
    </div>
  );
};
