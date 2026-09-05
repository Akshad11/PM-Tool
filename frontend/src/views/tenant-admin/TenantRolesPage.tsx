import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { Shield, Plus } from 'lucide-react';

export const TenantRolesPage: React.FC = () => {
  const { roles, navigateTo, setIsCreateRoleOpen } = useUI();

  return (
    <div>
      <PageHeader title="Tenant Custom Roles"
        subtitle="Configure fine-grained permission sets for project teams."
        actions={
          <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsCreateRoleOpen(true)}>
            Create Custom Role
          </Button>
        }
      />

      <div className="px-4 sm:px-6 pb-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roles.map(r => (
            <div
              key={r.id}
              onClick={() => navigateTo('tenant-admin-role-detail')}
              className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-5 space-y-3 cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-indigo-500/10 text-indigo-400 rounded-lg flex items-center justify-center font-bold">
                  <Shield className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-100">{r.name}</h3>
              </div>
              <p className="text-xs text-slate-400">{r.description || 'Custom role definition.'}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
