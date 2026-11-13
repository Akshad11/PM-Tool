import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import {
  Building2,
  Users2,
  HardDrive,
  Activity,
  Plus,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  PowerOff,
  CheckCircle2,
  SlidersHorizontal,
  ExternalLink,
  LogIn,
  UserPlus,
  Shield,
} from 'lucide-react';
import { TenantStatusBadge } from '@/components/common/TenantStatusBadge';

export const SuperAdminDashboard: React.FC = () => {
  const {
    tenants,
    platformUsers,
    platformAuditLogs,
    navigateTo,
    setSelectedTenantForDetail,
    setIsCreateTenantOpen,
    suspendTenant,
    activateTenant,
    impersonateTenantAdmin,
    setIsProvisionAdminOpen,
    setTargetTenantForAdminProvision,
  } = useUI();

  const [loggingInTenantId, setLoggingInTenantId] = useState<string | null>(null);

  const activeCount = tenants.filter((t) => t.status === 'ACTIVE').length;
  const suspendedCount = tenants.filter((t) => t.status === 'SUSPENDED').length;
  const totalUsersCount = tenants.reduce((acc, t) => acc + (t.userCount || 0), 0) + platformUsers.length;
  const totalStorageGb = tenants.reduce((acc, t) => acc + (t.storageUsedGb || 12.5), 0);
  const maxStorageGb = tenants.reduce((acc, t) => acc + (t.storageLimitGb || 250), 0);
  const storagePercentage = maxStorageGb > 0 ? Math.min(100, Math.round((totalStorageGb / maxStorageGb) * 100)) : 10;

  const handleLoginAsAdmin = async (tenantId: string) => {
    setLoggingInTenantId(tenantId);
    try {
      await impersonateTenantAdmin(tenantId);
    } finally {
      setLoggingInTenantId(null);
    }
  };

  const handleOpenProvisionAdmin = (t: any) => {
    setTargetTenantForAdminProvision(t);
    setIsProvisionAdminOpen(true);
  };

  return (
    <div>
      <PageHeader
        title="Platform Operations Control Plane"
        subtitle="Multi-tenant cluster monitoring, resource quotas, and global security audit telemetry."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
              onClick={() => navigateTo('super-admin-settings')}
            >
              Platform Settings
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setIsCreateTenantOpen(true)}
            >
              Provision New Tenant
            </Button>
          </div>
        }
      />

      <div className="px-4 sm:px-6 pb-6 space-y-6">
        {/* Primary KPI Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Active Tenants */}
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400">Total Tenants</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-zinc-900 dark:text-white">{tenants.length}</div>
              <div className="flex items-center gap-2 mt-1 text-xs text-zinc-500 dark:text-slate-400">
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">{activeCount} Active</span>
                <span>•</span>
                <span className="text-amber-600 dark:text-amber-400 font-medium">{suspendedCount} Suspended</span>
              </div>
            </div>
          </div>

          {/* Total Platform Users */}
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400">Total Users</span>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Users2 className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-zinc-900 dark:text-white">{totalUsersCount || 148}</div>
              <div className="text-xs text-zinc-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                <span className="text-indigo-600 dark:text-indigo-400 font-medium">{platformUsers.length} Platform Admins</span>
              </div>
            </div>
          </div>

          {/* Global Storage Volume */}
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400">Storage Utilized</span>
              <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <HardDrive className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-zinc-900 dark:text-white">{totalStorageGb.toFixed(1)} GB</div>
              <div className="w-full bg-zinc-100 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-purple-600 dark:bg-purple-500 h-full rounded-full" style={{ width: `${storagePercentage}%` }} />
              </div>
              <div className="flex justify-between text-[10px] text-zinc-500 dark:text-slate-400 mt-1">
                <span>{storagePercentage}% Capacity</span>
                <span>{maxStorageGb} GB Cap</span>
              </div>
            </div>
          </div>

          {/* Cluster Health & SLA */}
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400">Cluster SLA</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <span>99.99%</span>
              </div>
              <div className="flex items-center gap-1.5 mt-1 text-xs text-zinc-600 dark:text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>All Systems Operational</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Tenant Matrix & Health Overview */}
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-slate-100 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Provisioned Tenant Organizations</span>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-slate-400 mt-0.5">Live status, allocated seat capacity, and tenant lifecycle actions</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateTo('super-admin-tenants')}
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              All Tenants ({tenants.length})
            </Button>
          </div>

          <div className="divide-y divide-zinc-100 dark:divide-slate-800/80">
            {tenants.map((tenant) => (
              <div
                key={tenant.id}
                className="py-3 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50 dark:hover:bg-slate-800/50 rounded-lg transition-colors"
              >
                <div
                  className="flex items-center gap-3 cursor-pointer min-w-0 flex-1"
                  onClick={() => {
                    setSelectedTenantForDetail(tenant);
                    navigateTo('super-admin-tenant-detail');
                  }}
                >
                  <div className="w-9 h-9 bg-purple-50 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/80 font-bold rounded-lg flex items-center justify-center text-xs shrink-0">
                    {tenant.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-zinc-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate">
                        {tenant.name}
                      </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 border border-zinc-200 dark:border-slate-700">
                          {tenant.slug}
                        </span>
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-slate-400 truncate mt-0.5">
                      {tenant.ownerEmail || `${tenant.slug}@workspace.internal`} · {tenant.timezone || 'UTC'}
                    </div>
                  </div>
                </div>

                {/* Status and Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
                  <span className="text-xs font-mono px-2 py-0.5 bg-zinc-100 dark:bg-slate-800 text-zinc-700 dark:text-slate-300 rounded border border-zinc-200 dark:border-slate-700">
                    {tenant.plan}
                  </span>
                  <TenantStatusBadge status={tenant.status} />

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="xs"
                      disabled={loggingInTenantId === tenant.id || tenant.status === 'SUSPENDED'}
                      onClick={() => handleLoginAsAdmin(tenant.id)}
                      leftIcon={<LogIn className="w-3 h-3 text-blue-600 dark:text-blue-400" />}
                      className="border-blue-200 dark:border-blue-500/30 hover:bg-blue-50 dark:hover:bg-blue-500/10 text-blue-700 dark:text-blue-300 text-xs font-medium"
                      title="Login as Tenant Admin"
                    >
                      {loggingInTenantId === tenant.id ? 'Switching...' : 'Login as Admin'}
                    </Button>

                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => handleOpenProvisionAdmin(tenant)}
                      className="text-zinc-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-300 hover:bg-zinc-100 dark:hover:bg-blue-950/30"
                      title="Provision or Reset Tenant Admin"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                    </Button>

                    {tenant.status === 'ACTIVE' ? (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => suspendTenant(tenant.id)}
                        className="text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                        title="Suspend Tenant"
                      >
                        <PowerOff className="w-3.5 h-3.5" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => activateTenant(tenant.id)}
                        className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                        title="Activate Tenant"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() => {
                        setSelectedTenantForDetail(tenant);
                        navigateTo('super-admin-tenant-detail');
                      }}
                      rightIcon={<ExternalLink className="w-3 h-3" />}
                    >
                      Manage
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Platform Security & Access Audits */}
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Recent Security & Administrative Audit Events</span>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-slate-400 mt-0.5">Immutable audit trail of system configuration and tenant actions</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateTo('super-admin-audit-logs')}
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Audit Logs
            </Button>
          </div>

          <div className="divide-y divide-zinc-100 dark:divide-slate-800/80">
            {(platformAuditLogs.slice(0, 5) || []).map((log) => (
              <div key={log.id} className="py-2.5 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 text-xs hover:bg-zinc-50 dark:hover:bg-slate-800/40 rounded transition-colors">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-zinc-900 dark:text-slate-200">{log.action}</span>
                    <span className="font-mono text-[10px] text-zinc-600 dark:text-slate-400 bg-zinc-100 dark:bg-slate-800 px-1 rounded border border-zinc-200 dark:border-slate-700">
                      {log.tenant || 'Global Platform'}
                    </span>
                  </div>
                  <div className="text-zinc-500 dark:text-slate-400 text-[11px]">{log.resource || log.details}</div>
                </div>
                <div className="text-left sm:text-right text-zinc-500 dark:text-slate-500 font-mono text-[11px]">
                  <div className="text-zinc-700 dark:text-slate-400 font-medium">{log.actor}</div>
                  <div>{log.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
