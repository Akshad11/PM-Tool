import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { UserPlus, Users } from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { RoleBadge } from '@/components/common/RoleBadge';

export const TenantUsersPage: React.FC = () => {
  const { users, navigateTo, setIsInviteUserOpen } = useUI();

  return (
    <div>
      <PageHeader title="Tenant User Management"
        subtitle="Manage members, assign tenant-specific roles, and manage access."
        actions={
          <Button variant="primary" leftIcon={<UserPlus className="w-4 h-4" />} onClick={() => setIsInviteUserOpen(true)}>
            Invite User
          </Button>
        }
      />

      <div className="px-4 sm:px-6 pb-6 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="divide-y divide-slate-800">
            {users.map(u => (
              <div
                key={u.id}
                onClick={() => navigateTo('tenant-admin-user-detail')}
                className="py-3 px-2 flex items-center justify-between gap-3 hover:bg-slate-850 rounded-lg cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <UserAvatar name={u.name} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-200 truncate">{u.name}</div>
                    <div className="text-xs text-slate-400 truncate">{u.email}</div>
                  </div>
                </div>
                <div className="shrink-0">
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
