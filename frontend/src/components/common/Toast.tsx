import React from 'react';
import { useUI } from '@/context/UIContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useUI();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map((toast) => {
        let icon = <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />;
        let borderClass = 'border-zinc-200 bg-white text-zinc-800';

        if (toast.type === 'success') {
          icon = <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />;
          borderClass = 'border-emerald-200 bg-emerald-50/95 text-emerald-950';
        } else if (toast.type === 'error') {
          icon = <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />;
          borderClass = 'border-red-200 bg-red-50/95 text-red-950';
        } else if (toast.type === 'warning') {
          icon = <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />;
          borderClass = 'border-amber-200 bg-amber-50/95 text-amber-950';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start justify-between gap-3 px-3 py-2 rounded-[6px] border shadow-lg text-xs animate-in slide-in-from-bottom-2 duration-150 ${borderClass}`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {icon}
              <div className="flex flex-col min-w-0">
                {toast.title && typeof toast.title === 'string' && (
                  <span className="font-semibold leading-snug">{toast.title}</span>
                )}
                {toast.description && typeof toast.description === 'string' && (
                  <span className="text-zinc-600 leading-snug text-[11px] mt-0.5">{toast.description}</span>
                )}
                {!toast.title && toast.message && typeof toast.message === 'string' && (
                  <span className="font-medium leading-snug">{toast.message}</span>
                )}
              </div>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-zinc-400 hover:text-zinc-700 p-0.5 rounded transition-colors shrink-0"
              aria-label="Dismiss toast"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
