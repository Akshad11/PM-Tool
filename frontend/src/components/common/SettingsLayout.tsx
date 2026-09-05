import React, { ReactNode } from 'react';

interface SettingsLayoutProps {
  title: string;
  description?: string;
  tabs?: { id: string; label: string; icon?: ReactNode }[];
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  children: ReactNode;
}

export const SettingsLayout: React.FC<SettingsLayoutProps> = ({
  title,
  description,
  tabs,
  activeTab,
  onTabChange,
  children,
}) => {
  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-100">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900">{title}</h1>
        {description && <p className="text-xs text-zinc-500 mt-1">{description}</p>}
      </div>

      {/* Tabs if provided */}
      {tabs && tabs.length > 0 && (
        <div className="flex border-b border-zinc-200 gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange && onTabChange(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-zinc-900 text-zinc-900 font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800 hover:border-zinc-300'
                }`}
              >
                {tab.icon && <span className="shrink-0">{tab.icon}</span>}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Content */}
      <div className="space-y-6">{children}</div>
    </div>
  );
};

interface SettingsSectionProps {
  title: string;
  description?: string;
  danger?: boolean;
  children: ReactNode;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  title,
  description,
  danger = false,
  children,
}) => {
  return (
    <div
      className={`border rounded-[6px] p-4 sm:p-5 bg-white shadow-2xs ${
        danger ? 'border-red-200 bg-red-50/20' : 'border-zinc-200'
      }`}
    >
      <div className="border-b border-zinc-100 pb-3 mb-4">
        <h2
          className={`text-sm font-semibold leading-none ${
            danger ? 'text-red-700' : 'text-zinc-900'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p className="text-xs text-zinc-500 mt-1 leading-relaxed">{description}</p>
        )}
      </div>
      <div>{children}</div>
    </div>
  );
};
