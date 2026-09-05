import React from 'react';
import { useUI } from '@/context/UIContext';
import { Button } from '@/components/common/Button';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';

export const NotAuthorizedPage: React.FC = () => {
  const { navigateTo, authRole } = useUI();

  const handleHome = () => {
    if (authRole === 'SUPER_ADMIN') {
      navigateTo('super-admin-dashboard');
    } else if (authRole === 'TENANT_ADMIN') {
      navigateTo('tenant-admin-dashboard');
    } else {
      navigateTo('dashboard');
    }
  };

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-16 h-16 bg-rose-500/10 text-rose-400 rounded-2xl flex items-center justify-center mb-6 shadow-xl border border-rose-500/20">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-bold text-slate-100 mb-2">403 - Access Denied</h1>
      <p className="text-slate-400 max-w-md mb-8">
        You do not have permission to view this page or perform this administrative action. Contact your tenant administrator if you believe this is an error.
      </p>
      <div className="flex gap-4">
        <Button variant="secondary" onClick={() => window.history.back()} leftIcon={<ArrowLeft className="w-4 h-4" />}>
          Go Back
        </Button>
        <Button variant="primary" onClick={handleHome} leftIcon={<Home className="w-4 h-4" />}>
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
};
