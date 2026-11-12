import React, { useEffect, ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  width?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  width = 'xl',
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  let widthStyles = 'max-w-xl';
  if (width === 'sm') widthStyles = 'max-w-sm';
  if (width === 'md') widthStyles = 'max-w-md';
  if (width === 'lg') widthStyles = 'max-w-lg';
  if (width === '2xl') widthStyles = 'max-w-2xl';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-[0.5px] transition-opacity animate-in fade-in duration-150"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div
        className={`relative w-full ${widthStyles} bg-white dark:bg-slate-900 shadow-2xl border-l border-zinc-200 dark:border-slate-800 z-10 flex flex-col h-full animate-in slide-in-from-right duration-200 ease-out`}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 min-h-[48px]">
          <div className="flex-1 truncate pr-2 text-zinc-900 dark:text-slate-100">{title}</div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close panel"
            className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 text-zinc-900 dark:text-slate-100">{children}</div>

        {/* Optional Footer */}
        {footer && (
          <div className="px-5 py-3 border-t border-zinc-200 dark:border-slate-800 bg-zinc-50 dark:bg-slate-900/60 flex items-center justify-end gap-2 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
