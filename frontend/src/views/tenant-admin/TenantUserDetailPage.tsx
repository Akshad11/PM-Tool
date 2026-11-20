import React from 'react';
import { useUI } from '@/context/UIContext';
import { User } from '@/types';
import {
  ArrowLeft,
  User as UserIcon,
  Mail,
  Shield,
  Clock,
  Activity,
  CheckCircle2,
  AlertCircle,
  FolderKanban,
  Edit2,
  Trash2,
  Key,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { RoleBadge } from '@/components/common/RoleBadge';

export const TenantUserDetailPage: React.FC = () => {
  const {
    selectedUserForDetail,
    users,
    navigateTo,
    deactivateUser,
    updateUser,
    teams,
    issues,
    setIsChangeRoleOpen,
    setTargetUserForRoleChange,
    setIsChangePasswordOpen,
    setTargetUserForPasswordChange,
    showConfirmation,
  } = useUI();

  // Pick freshest user data from users list, falling back to selectedUserForDetail
  const user = users.find((u) => u.id === selectedUserForDetail?.id) || selectedUserForDetail;

  if (!user) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-xs text-zinc-500">No member selected.</p>
        <Button variant="secondary" size="sm" onClick={() => navigateTo('tenant-admin-users')}>
          Back to Users
        </Button>
      </div>
    );
  }

  const assignedTeam = teams.find((t) => t.id === user.teamId);
  const userIssues = issues.filter((i) => i.assigneeId === user.id);

  const handleToggleDeactivation = () => {
    if (user.status === 'INACTIVE') {
      updateUser(user.id, { status: 'ACTIVE' });
    } else {
      showConfirmation({
        title: `Deactivate Member "${user.name}"?`,
        description: `This member will immediately lose access to the workspace. Assigned issues will remain assigned.`,
        confirmLabel: 'Deactivate Member',
        variant: 'danger',
        onConfirm: () => deactivateUser(user.id),
      });
    }
  };

  const handleChangeRole = () => {
    setTargetUserForRoleChange(user);
    setIsChangeRoleOpen(true);
  };

  const handleChangePassword = () => {
    setTargetUserForPasswordChange(user);
    setIsChangePasswordOpen(true);
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-100">
      {/* Back button */}
      <div>
        <button
          type="button"
          onClick={() => navigateTo('tenant-admin-users')}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-white transition-colors font-medium cursor-pointer mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Member Directory</span>
        </button>

        {/* Top Header Card */}
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-[6px] p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-zinc-900 dark:bg-purple-600 text-white font-bold text-base flex items-center justify-center shrink-0">
              {user.initials}
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-lg font-bold text-zinc-900 dark:text-white leading-tight">{user.name}</h1>
                <RoleBadge role={user.role} />
                <span
                  className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                    user.status === 'ACTIVE'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60'
                      : user.status === 'INVITED'
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/60'
                      : 'bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 border-zinc-200 dark:border-slate-700'
                  }`}
                >
                  {user.status}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-slate-400 mt-1 font-mono break-all sm:break-normal">
                {user.email} • {assignedTeam ? assignedTeam.name : 'No Team Assigned'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleChangePassword} leftIcon={<Key className="w-3.5 h-3.5" />}>
              Change Password
            </Button>
            <Button variant="secondary" size="sm" onClick={handleChangeRole}>
              Change Role
            </Button>
            <Button
              variant={user.status === 'INACTIVE' ? 'secondary' : 'destructive'}
              size="sm"
              onClick={handleToggleDeactivation}
            >
              {user.status === 'INACTIVE' ? 'Reactivate Account' : 'Deactivate'}
            </Button>
          </div>
        </div>
      </div>

      {/* Grid: Profile Summary & Work Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Account Info */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-[6px] p-5 shadow-2xs space-y-3.5 text-xs">
            <h2 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider border-b border-zinc-100 dark:border-slate-800 pb-2">
              Member Profile Details
            </h2>

            <div>
              <span className="text-zinc-500 dark:text-slate-400 font-medium">Job Title / Role:</span>
              <p className="font-semibold text-zinc-900 dark:text-white mt-0.5">{user.role}</p>
            </div>

            <div>
              <span className="text-zinc-500 dark:text-slate-400 font-medium">Assigned Team:</span>
              <p className="font-semibold text-zinc-900 dark:text-white mt-0.5">{assignedTeam?.name || 'Unassigned'}</p>
            </div>

            <div>
              <span className="text-zinc-500 dark:text-slate-400 font-medium">Last Activity:</span>
              <p className="font-semibold text-zinc-900 dark:text-white mt-0.5 font-mono">{user.lastActivity}</p>
            </div>

            <div>
              <span className="text-zinc-500 dark:text-slate-400 font-medium">Member Since:</span>
              <p className="font-semibold text-zinc-900 dark:text-white mt-0.5 font-mono">{user.createdAt || '2025-01-15'}</p>
            </div>
          </div>
        </div>

        {/* Right 2 Cols: Assigned Work */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-[6px] p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-slate-800 pb-3">
              <h2 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                Assigned Issues & Tasks ({userIssues.length})
              </h2>
            </div>

            {userIssues.length === 0 ? (
              <div className="p-6 text-center text-xs text-zinc-500 dark:text-slate-400 bg-zinc-50 dark:bg-slate-800/60 border border-zinc-200/60 dark:border-slate-800 rounded">
                No active issues assigned to this member.
              </div>
            ) : (
              <div className="space-y-2">
                {userIssues.map((iss) => (
                  <div
                    key={iss.id}
                    className="p-3 bg-zinc-50/70 dark:bg-slate-800/60 border border-zinc-200 dark:border-slate-700/70 rounded-[5px] flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-zinc-900 dark:text-white">{iss.key}</span>
                        <span className="font-medium text-zinc-800 dark:text-slate-200 truncate">{iss.title}</span>
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-slate-400 mt-1">
                        Status: <span className="font-mono text-zinc-700 dark:text-slate-300">{iss.status}</span> • Priority:{' '}
                        <span className="font-mono text-zinc-700 dark:text-slate-300">{iss.priority}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
