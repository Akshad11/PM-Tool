import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { Shield, Plus } from 'lucide-react';

export const TenantRolesPage: React.FC = () => {
  const { roles, navigateTo, setIsCreateRoleOpen, setSelectedRoleForDetail, users } = useUI();

  return (
    <div>
      <PageHeader
        title="Tenant Custom Roles"
        subtitle="Configure fine-grained permission sets for project teams."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsCreateRoleOpen(true)}
          >
            Create Custom Role
          </Button>
        }
      />

      <div className="px-4 sm:px-6 py-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roles.map((r) => {
            const assignedCount = users.filter((u) => u.role === r.name).length;
            return (
              <div
                key={r.id}
                onClick={() => {
                  setSelectedRoleForDetail(r);
                  navigateTo('tenant-admin-role-detail');
                }}
                className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-500/50 rounded-xl p-5 space-y-3 cursor-pointer transition-all shadow-2xs hover:shadow-xs group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 rounded-lg flex items-center justify-center font-bold">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-zinc-900 dark:text-slate-100 group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors">
                        {r.name}
                      </h3>
                      <span className="text-[11px] text-zinc-400 dark:text-slate-500 font-mono">
                        {assignedCount} member{assignedCount !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  {r.isSystem && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 font-medium border border-zinc-200 dark:border-slate-700">
                      System
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 dark:text-slate-400 leading-relaxed">
                  {r.description || 'Custom role definition with fine-grained access policies.'}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
