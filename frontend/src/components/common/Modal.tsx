import React, { useEffect, ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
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

  let sizeStyles = 'max-w-md';
  if (size === 'sm') sizeStyles = 'max-w-sm';
  if (size === 'lg') sizeStyles = 'max-w-lg';
  if (size === 'xl') sizeStyles = 'max-w-2xl';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px] transition-opacity animate-in fade-in duration-150"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div
        className={`relative w-full ${sizeStyles} bg-white dark:bg-slate-900 rounded-[8px] border border-zinc-200 dark:border-slate-800 shadow-xl overflow-hidden z-10 flex flex-col max-h-[90vh] animate-in zoom-in-95 fade-in duration-150`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Header */}
        <div className="flex items-start justify-between px-5 py-3.5 border-b border-zinc-100 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div>
            <h3 id="modal-title" className="text-sm font-semibold text-zinc-900 dark:text-white leading-tight">
              {title}
            </h3>
            {description && (
              <p className="text-xs text-zinc-500 dark:text-slate-400 mt-0.5 leading-normal">{description}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 -mr-1"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto text-xs text-zinc-700 dark:text-slate-300 flex-1">{children}</div>

        {/* Footer */}
        {footer && (
            <div className="px-5 py-3 border-t border-zinc-100 dark:border-slate-800 bg-zinc-50/70 dark:bg-slate-800/80 flex items-center justify-end gap-2">
              {footer}
            </div>
        )}
          </div>
    </div>
      );
};
