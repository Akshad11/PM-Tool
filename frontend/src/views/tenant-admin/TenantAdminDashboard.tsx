import React from 'react';
import { useUI } from '@/context/UIContext';
import {
  Users2,
  FolderKanban,
  HardDrive,
  Shield,
  Activity,
  UserPlus,
  Settings,
  ArrowRight,
  TrendingUp,
  Clock,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/common/Button';

export const TenantAdminDashboard: React.FC = () => {
  const {
    activeTenant,
    users,
    projects,
    teams,
    roles,
    sprints,
    issues,
    navigateTo,
    setIsCreateUserOpen,
    setIsInviteUserOpen,
    setIsCreateRoleOpen,
  } = useUI();

  const activeSprintCount = sprints.filter((s) => s.status === 'ACTIVE').length;
  const totalIssuesCount = issues.length;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-100">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-zinc-900">
              Workspace Administration
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-zinc-900 text-white">
              {activeTenant.name}
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Manage organization members, custom security roles, team capacity, and tenant domain settings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsInviteUserOpen(true)}
            leftIcon={<UserPlus className="w-3.5 h-3.5" />}
          >
            Invite Members
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCreateUserOpen(true)}
            leftIcon={<UserPlus className="w-3.5 h-3.5" />}
          >
            Add Member
          </Button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Workspace Members */}
        <div className="bg-white border border-zinc-200 rounded-[6px] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-zinc-500 mb-1">
            <span className="text-xs font-medium">Organization Members</span>
            <Users2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-zinc-900">{users.length}</span>
            <span className="text-xs text-zinc-500 font-mono">/ {activeTenant.maxUsers || 100} limit</span>
          </div>
          <div className="mt-2.5 w-full bg-zinc-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full"
              style={{ width: `${(users.length / (activeTenant.maxUsers || 100)) * 100}%` }}
            />
          </div>
        </div>

        {/* Metric 2: Active Projects */}
        <div className="bg-white border border-zinc-200 rounded-[6px] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-zinc-500 mb-1">
            <span className="text-xs font-medium">Active Projects</span>
            <FolderKanban className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-zinc-900">{projects.length}</span>
            <span className="text-xs text-zinc-500 font-mono"> Across {teams.length} teams</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-2">Active engineering workstreams</p>
        </div>

        {/* Metric 3: Active Sprints */}
        <div className="bg-white border border-zinc-200 rounded-[6px] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-zinc-500 mb-1">
            <span className="text-xs font-medium">Active Sprints</span>
            <Layers className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-zinc-900">{activeSprintCount}</span>
            <span className="text-xs text-zinc-500 font-mono"> ({totalIssuesCount} total issues)</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-2">Sprint velocity tracking enabled</p>
        </div>

        {/* Metric 4: Storage Quota */}
        <div className="bg-white border border-zinc-200 rounded-[6px] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-zinc-500 mb-1">
            <span className="text-xs font-medium">Storage Quota</span>
            <HardDrive className="w-4 h-4 text-purple-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-zinc-900">
              {activeTenant.storageUsedGb} GB
            </span>
            <span className="text-xs text-zinc-500 font-mono">/ {activeTenant.storageLimitGb} GB</span>
          </div>
          <div className="mt-2.5 w-full bg-zinc-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-purple-600 h-full rounded-full"
              style={{ width: `${(activeTenant.storageUsedGb / activeTenant.storageLimitGb) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Grid: Management Shortcuts & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Management Modules */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-zinc-200 rounded-[6px] p-5 shadow-2xs space-y-4">
            <h2 className="text-xs font-bold text-zinc-900 uppercase tracking-wider border-b border-zinc-100 pb-2.5">
              Workspace Administration Modules
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => navigateTo('tenant-admin-users')}
                className="p-4 bg-zinc-50/80 border border-zinc-200 rounded-[6px] text-left hover:border-zinc-300 hover:bg-zinc-100/60 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded bg-blue-50 text-blue-700 flex items-center justify-center font-semibold">
                    <Users2 className="w-4 h-4" />
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <div className="mt-3 font-semibold text-xs text-zinc-900">Member Directory</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">
                  Manage users, reset credentials, and assign team affiliations ({users.length} members).
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('tenant-admin-roles')}
                className="p-4 bg-zinc-50/80 border border-zinc-200 rounded-[6px] text-left hover:border-zinc-300 hover:bg-zinc-100/60 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded bg-purple-50 text-purple-700 flex items-center justify-center font-semibold">
                    <Shield className="w-4 h-4" />
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <div className="mt-3 font-semibold text-xs text-zinc-900">Roles & Security Policies</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">
                  Configure custom RBAC policies, permissions matrices, and system access ({roles.length} roles).
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('tenant-admin-invitations')}
                className="p-4 bg-zinc-50/80 border border-zinc-200 rounded-[6px] text-left hover:border-zinc-300 hover:bg-zinc-100/60 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded bg-amber-50 text-amber-700 flex items-center justify-center font-semibold">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <div className="mt-3 font-semibold text-xs text-zinc-900">Pending Invitations</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">
                  Track pending user invitations and email invitation links.
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateTo('tenant-admin-settings')}
                className="p-4 bg-zinc-50/80 border border-zinc-200 rounded-[6px] text-left hover:border-zinc-300 hover:bg-zinc-100/60 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded bg-emerald-50 text-emerald-700 flex items-center justify-center font-semibold">
                    <Settings className="w-4 h-4" />
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <div className="mt-3 font-semibold text-xs text-zinc-900">Workspace Settings</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">
                  Custom domain, timezone defaults, MFA enforcement, and SSO integrations.
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Right Col: Quick Summary */}
        <div className="space-y-4">
          <div className="bg-white border border-zinc-200 rounded-[6px] p-5 shadow-2xs space-y-3">
            <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider border-b border-zinc-100 pb-2">
              Tenant Summary
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-zinc-500">Subscription Tier:</span>
                <span className="font-semibold text-zinc-900 font-mono">{activeTenant.plan}</span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-zinc-100 gap-2">
                <span className="text-zinc-500 shrink-0">Domain:</span>
                <span className="font-mono text-zinc-900 truncate max-w-[160px]">{activeTenant.domain}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-zinc-500">MFA Enforced:</span>
                <span className="font-semibold text-emerald-700">
                  {activeTenant.mfaEnforced ? 'Enabled' : 'Disabled'}
                </span>
              </div>

              <div className="flex justify-between py-1">
                <span className="text-zinc-500">SSO Configured:</span>
                <span className="font-semibold text-blue-700">
                  {activeTenant.ssoEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
