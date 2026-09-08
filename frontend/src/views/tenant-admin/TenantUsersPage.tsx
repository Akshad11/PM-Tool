import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { UserPlus, Users } from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { RoleBadge } from '@/components/common/RoleBadge';

export const TenantUsersPage: React.FC = () => {
  const { users, navigateTo, setIsCreateUserOpen, setIsInviteUserOpen, setSelectedUserForDetail } = useUI();

  return (
    <div>
      <PageHeader
        title="Tenant User Management"
        subtitle="Manage members, assign tenant-specific roles, and manage access."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsInviteUserOpen(true)}
            >
              Quick Invite
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<UserPlus className="w-4 h-4" />}
              onClick={() => setIsCreateUserOpen(true)}
            >
              Add Member
            </Button>
          </div>
        }
      />

      <div className="px-4 sm:px-6 py-6 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs">
          <div className="divide-y divide-zinc-100 dark:divide-slate-800">
            {users.map((u) => (
              <div
                key={u.id}
                onClick={() => {
                  setSelectedUserForDetail(u);
                  navigateTo('tenant-admin-user-detail');
                }}
                className="py-3 px-3 flex items-center justify-between gap-3 hover:bg-zinc-50 dark:hover:bg-slate-800/60 rounded-lg cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <UserAvatar user={u} size="md" showStatus />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-zinc-900 dark:text-slate-100 truncate">{u.name}</div>
                    <div className="text-xs text-zinc-500 dark:text-slate-400 truncate">{u.email}</div>
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${
                      u.status === 'ACTIVE'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60'
                        : u.status === 'INVITED'
                        ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/60'
                        : 'bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 border-zinc-200 dark:border-slate-700'
                    }`}
                  >
                    {u.status}
                  </span>
                  <RoleBadge role={u.role} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
