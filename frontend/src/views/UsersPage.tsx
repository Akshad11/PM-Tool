import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { UserPlus, Mail, Shield } from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { RoleBadge } from '@/components/common/RoleBadge';

export const UsersPage: React.FC = () => {
  const { users, setIsInviteUserOpen } = useUI();

  return (
    <div className="space-y-6">
      <PageHeader title="Members Directory"
        subtitle="View workspace members, roles, and status."
        actions={
          <Button variant="primary" leftIcon={<UserPlus className="w-4 h-4" />} onClick={() => setIsInviteUserOpen(true)}>
            Invite Member
          </Button>
        }
      />

      <div className="px-4 sm:px-6 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map(user => (
            <div key={user.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
              <UserAvatar name={user.name} size="md" />
              <div className="space-y-1 min-w-0 flex-1">
                <div className="text-sm font-semibold text-slate-100 truncate">{user.name}</div>
                <div className="text-xs text-slate-400 truncate">{user.email}</div>
                <div className="pt-1">
                  <RoleBadge role={user.role} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
