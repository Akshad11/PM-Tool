import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { Shield, Plus, UserPlus, Info } from 'lucide-react';

export const TenantRolesPage: React.FC = () => {
  const { roles, navigateTo, setIsCreateRoleOpen, setIsCreateUserOpen, setSelectedRoleForDetail, users } = useUI();

  return (
    <div>
      <PageHeader
        title="Tenant Roles & Permissions"
        subtitle="Manage workspace access roles. All roles defined here are available when provisioning and inviting team members."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<UserPlus className="w-4 h-4" />}
              onClick={() => setIsCreateUserOpen(true)}
            >
              Add Member
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsCreateRoleOpen(true)}
            >
              Create Custom Role
            </Button>
          </div>
        }
      />

      <div className="px-4 sm:px-6 py-6 space-y-6">
        <div className="p-3.5 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 rounded-xl text-xs text-blue-900 dark:text-blue-300 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>
              All <strong>{roles.length}</strong> roles below are active and selectable when provisioning employees in <strong>Add Member</strong> and <strong>Quick Invite</strong>.
            </span>
          </div>
          <Button
            variant="outline"
            size="xs"
            onClick={() => setIsCreateUserOpen(true)}
            className="border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-100/50 dark:hover:bg-blue-900/40 shrink-0"
          >
            Provision Member
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roles.map((r) => {
            const assignedCount = users.filter((u) => u.role === r.name).length;
            const isSystemAdmin = r.isSystem || r.name.toLowerCase().includes('tenant administrator');
            const isStandardPreset =
              r.name.toLowerCase().includes('contributor') ||
              r.name.toLowerCase().includes('developer') ||
              r.name.toLowerCase().includes('project lead') ||
              r.name.toLowerCase().includes('manager') ||
              r.name.toLowerCase().includes('devops') ||
              r.name.toLowerCase().includes('release engineer') ||
              r.name.toLowerCase().includes('viewer') ||
              r.name.toLowerCase().includes('stakeholder');
            const isCustom = !isSystemAdmin && !isStandardPreset;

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
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold ${
                      isSystemAdmin
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                        : isCustom
                        ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300'
                        : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                    }`}>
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
                  {isSystemAdmin ? (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-medium border border-emerald-200 dark:border-emerald-800/60">
                      System
                    </span>
                  ) : isCustom ? (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-medium border border-purple-200 dark:border-purple-800/60">
                      Custom Role
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-medium border border-blue-200 dark:border-blue-800/60">
                      Standard
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {r.description || 'Workspace role definition with fine-grained access policies.'}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
