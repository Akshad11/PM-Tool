import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { UserPlus, Shield, UserCog, Key } from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { RoleBadge } from '@/components/common/RoleBadge';

export const UsersPage: React.FC = () => {
  const {
    users,
    setIsCreateUserOpen,
    setIsInviteUserOpen,
    authRole,
    hasPermission,
    setTargetUserForRoleChange,
    setIsChangeRoleOpen,
    setIsChangePasswordOpen,
    setTargetUserForPasswordChange,
    setSelectedUserForDetail,
    navigateTo,
  } = useUI();

  const canManageRoles =
    authRole === 'TENANT_ADMIN' ||
    authRole === 'SUPER_ADMIN' ||
    hasPermission('user.manage') ||
    hasPermission('role.manage');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Members Directory"
        subtitle="View workspace members, roles, and status."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => setIsInviteUserOpen(true)}>
              Invite Member
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<UserPlus className="w-4 h-4" />}
              onClick={() => setIsCreateUserOpen(true)}
              className="bg-blue-600 hover:bg-blue-500 text-white font-medium"
            >
              Add Employee
            </Button>
          </div>
        }
      />

      <div className="px-4 sm:px-6 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((user) => (
            <div
              key={user.id}
              onClick={() => {
                if (canManageRoles) {
                  setSelectedUserForDetail(user);
                  navigateTo('tenant-admin-user-detail');
                }
              }}
              className={`bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3 shadow-2xs transition-colors ${
                canManageRoles ? 'cursor-pointer hover:border-purple-300 dark:hover:border-purple-500/50' : ''
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <UserAvatar user={user} size="md" showStatus />
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="text-sm font-semibold text-zinc-900 dark:text-slate-100 truncate">{user.name}</div>
                  <div className="text-xs text-zinc-500 dark:text-slate-400 truncate">{user.email}</div>
                  <div className="pt-1">
                    <RoleBadge role={user.role} />
                  </div>
                </div>
              </div>

              {canManageRoles && (
                <div className="flex flex-col gap-1.5 shrink-0">
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTargetUserForPasswordChange(user);
                      setIsChangePasswordOpen(true);
                    }}
                    leftIcon={<Key className="w-3 h-3 text-blue-600 dark:text-blue-400" />}
                    className="text-[11px] border-zinc-300 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                  >
                    Password
                  </Button>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTargetUserForRoleChange(user);
                      setIsChangeRoleOpen(true);
                    }}
                    leftIcon={<UserCog className="w-3 h-3 text-purple-600 dark:text-purple-400" />}
                    className="text-[11px] border-zinc-300 dark:border-slate-700 hover:bg-purple-50 dark:hover:bg-purple-950/30"
                  >
                    Role
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
