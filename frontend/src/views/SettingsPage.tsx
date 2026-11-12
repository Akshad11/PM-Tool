import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { User, Bell, Shield, Key } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { currentUser, addToast } = useUI();

  const handleSave = () => {
    addToast({
      type: 'success',
      title: 'Preferences Updated',
      message: 'Your account settings have been saved.'
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader title="Account Settings"
        subtitle="Manage profile information, security preferences, and notification defaults."
      />

      <div className="px-4 sm:px-6 pb-6">
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 sm:p-6 space-y-6 shadow-2xs transition-colors">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-slate-100 flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-500 dark:text-indigo-400" /> Personal Profile
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Full Name" defaultValue={currentUser?.name || 'Root Super Admin'} />
            <Input label="Email Address" defaultValue={currentUser?.email || 'superadmin@system.com'} disabled />
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-slate-800 flex justify-end">
            <Button variant="primary" onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      </div>
    </div>
  );
};
