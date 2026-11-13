import React from 'react';
import { useUI } from '@/context/UIContext';
import { AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { Button } from './Button';

export const ConfirmationDialog: React.FC = () => {
  const { confirmationDialog, hideConfirmation } = useUI();

  if (!confirmationDialog.isOpen) return null;

  const getIcon = () => {
    switch (confirmationDialog.variant) {
      case 'danger':
        return (
          <div className="w-9 h-9 rounded-full bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
        );
      case 'warning':
        return (
          <div className="w-9 h-9 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertCircle className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 text-zinc-700 dark:text-slate-300 flex items-center justify-center shrink-0">
            <Info className="w-4 h-4" />
          </div>
        );
    }
  };

  const handleConfirm = () => {
    confirmationDialog.onConfirm();
    hideConfirmation();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-100">
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-[8px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-100"
        role="alertdialog"
        aria-modal="true"
      >
        <div className="p-5">
          <div className="flex items-start gap-3.5">
            {getIcon()}
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white leading-tight">
                {confirmationDialog.title}
              </h3>
              <p className="mt-1.5 text-xs text-zinc-600 dark:text-slate-400 leading-relaxed">
                {confirmationDialog.description}
              </p>
            </div>
            <button
              onClick={hideConfirmation}
              className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 p-1 rounded hover:bg-zinc-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

          <div className="px-5 py-3 bg-zinc-50 dark:bg-slate-800 border-t border-zinc-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={hideConfirmation}
            >
              {confirmationDialog.cancelLabel || 'Cancel'}
            </Button>
            <Button
              variant={confirmationDialog.variant === 'danger' ? 'destructive' : 'primary'}
              size="sm"
              onClick={handleConfirm}
            >
              {confirmationDialog.confirmLabel || 'Confirm Action'}
            </Button>
          </div>
        </div>
      </div>
      );
};
