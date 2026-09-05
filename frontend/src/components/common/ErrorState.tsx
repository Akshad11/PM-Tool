import React from 'react';
import { AlertTriangle, ShieldAlert, RefreshCw } from 'lucide-react';
import { Button } from './Button';

interface ErrorStateProps {
  type?: 'generic' | 'permission' | 'network' | 'not-found';
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  type = 'generic',
  title,
  description,
  onRetry,
  className = '',
}) => {
  let defaultTitle = "We couldn't load your data.";
  let defaultDesc = 'Check your connection and try refreshing the view.';
  let icon = <AlertTriangle className="w-5 h-5 text-amber-600" />;

  if (type === 'permission') {
    defaultTitle = "You don't have permission to view this resource.";
    defaultDesc = 'Contact your workspace administrator if you need access to this project or module.';
    icon = <ShieldAlert className="w-5 h-5 text-red-600" />;
  } else if (type === 'not-found') {
    defaultTitle = 'Resource not found or has been moved.';
    defaultDesc = 'The issue or project you are looking for may have been archived or deleted.';
  }

  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 border border-zinc-200 rounded-[8px] bg-white max-w-md mx-auto my-8 shadow-xs ${className}`}
    >
      <div className="w-10 h-10 rounded-full bg-zinc-50 border border-zinc-200 flex items-center justify-center mb-3">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-zinc-900 mb-1">{title || defaultTitle}</h3>
      <p className="text-xs text-zinc-500 max-w-sm mb-4 leading-relaxed">
        {description || defaultDesc}
      </p>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Try Again
        </Button>
      )}
    </div>
  );
};
