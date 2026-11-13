import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import {
  ArrowLeft,
  Building2,
  Users2,
  HardDrive,
  Clock,
  ShieldCheck,
  CreditCard,
  Trash2,
  PowerOff,
  CheckCircle2,
  Activity,
  Lock,
  LogIn,
  UserPlus,
  Shield,
  KeyRound,
  Copy,
  Check,
  X,
  RefreshCw,
  UserX,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { TenantStatusBadge } from '@/components/common/TenantStatusBadge';
import { TenantAdminUser } from '@/types';

export const TenantDetailPage: React.FC = () => {
  const {
    selectedTenantForDetail,
    navigateTo,
    updateTenant,
    suspendTenant,
    activateTenant,
    deleteTenant,
    showConfirmation,
    addToast,
    impersonateTenantAdmin,
    setIsProvisionAdminOpen,
    setTargetTenantForAdminProvision,
    tenantAdmins,
    resetTenantAdminPassword,
  } = useUI();

  const [activeTab, setActiveTab] = useState<'overview' | 'settings' | 'security'>('overview');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Reset Password Modal State for Tenant Admin
  const [resettingAdmin, setResettingAdmin] = useState<TenantAdminUser | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [resetSuccessInfo, setResetSuccessInfo] = useState<{ email: string; password: string } | null>(null);
  const [copiedPassword, setCopiedPassword] = useState(false);

  const tenant = selectedTenantForDetail;

  // Form states for Settings tab (must be declared unconditionally at top level)
  const [name, setName] = useState(tenant?.name || '');
  const [domain, setDomain] = useState(tenant?.domain || (tenant ? `${tenant.slug}.internal` : ''));
  const [plan, setPlan] = useState(tenant?.plan || 'Professional');
  const [timezone, setTimezone] = useState(tenant?.timezone || 'UTC');
  const [maxUsers, setMaxUsers] = useState(tenant?.maxUsers || 100);
  const [mfaEnforced, setMfaEnforced] = useState(tenant?.mfaEnforced ?? false);
  const [ssoEnabled, setSsoEnabled] = useState(tenant?.ssoEnabled ?? false);

  if (!tenant) {
    return (
      <div className="p-8 text-center space-y-4 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-xs">
        <Building2 className="w-10 h-10 text-zinc-400 dark:text-slate-500 mx-auto" />
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-slate-200">No Tenant Selected</h3>
        <p className="text-xs text-zinc-500 dark:text-slate-400">Select an organization from the tenants registry to inspect diagnostics.</p>
        <Button variant="primary" size="sm" onClick={() => navigateTo('super-admin-tenants')}>
          Back to Tenants Registry
        </Button>
      </div>
    );
  }

  const handleToggleSuspension = () => {
    if (tenant.status === 'SUSPENDED') {
      activateTenant(tenant.id);
      addToast({ title: 'Tenant Reactivated', description: `${tenant.name} access restored.`, type: 'success' });
    } else {
      showConfirmation({
        title: `Suspend Tenant "${tenant.name}"?`,
        description: `This will immediately revoke access for all members in ${tenant.name}. All database records and projects will be safely preserved.`,
        confirmLabel: 'Suspend Tenant Access',
        variant: 'danger',
        onConfirm: () => {
          suspendTenant(tenant.id);
          addToast({ title: 'Tenant Suspended', description: `${tenant.name} is now suspended.`, type: 'warning' });
        },
      });
    }
  };

  const handleLoginAsAdmin = async () => {
    setIsLoggingIn(true);
    try {
      await impersonateTenantAdmin(tenant.id);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleOpenProvisionAdmin = () => {
    setTargetTenantForAdminProvision(tenant);
    setIsProvisionAdminOpen(true);
  };

  const handleOpenResetPassword = (admin: TenantAdminUser) => {
    setResettingAdmin(admin);
    setNewPassword('Admin@123');
    setResetSuccessInfo(null);
    setCopiedPassword(false);
  };

  const handleGenerateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
    let res = '';
    for (let i = 0; i < 12; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(res);
  };

  const handleExecuteResetPassword = async () => {
    if (!resettingAdmin) return;
    setIsResettingPassword(true);
    try {
      const res = await resetTenantAdminPassword(resettingAdmin.id, newPassword.trim());
      setResetSuccessInfo({
        email: resettingAdmin.email,
        password: res.temporaryPassword || newPassword,
      });
      addToast({
        title: 'Password Reset',
        description: `Password for ${resettingAdmin.email} has been updated.`,
        type: 'success',
      });
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleDelete = () => {
    showConfirmation({
      title: `Delete Tenant "${tenant.name}"?`,
      description: `This action will soft-delete this tenant organization node and archive all audit logs.`,
      confirmLabel: 'Delete Tenant Organization',
      variant: 'danger',
      onConfirm: async () => {
        await deleteTenant(tenant.id);
        addToast({ title: 'Tenant Deleted', description: `${tenant.name} has been deleted.`, type: 'info' });
        navigateTo('super-admin-tenants');
      },
    });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateTenant(tenant.id, {
      name,
      domain,
      plan,
      timezone,
      maxUsers: Number(maxUsers),
      mfaEnforced,
      ssoEnabled,
    });
    addToast({ title: 'Configuration Saved', description: 'Tenant parameters updated successfully.', type: 'success' });
  };

  const currentUsers = tenant.userCount || 0;
  const userCap = tenant.maxUsers || 100;
  const userPercentage = Math.min(100, Math.round((currentUsers / userCap) * 100));

  const storageUsed = tenant.storageUsedGb || 12.5;
  const storageCap = tenant.storageLimitGb || 250;
  const storagePercentage = Math.min(100, Math.round((storageUsed / storageCap) * 100));

  return (
    <div className="px-4 sm:px-6 pb-6 space-y-6">
      {/* Back Button */}
      <button
        type="button"
        onClick={() => navigateTo('super-admin-tenants')}
        className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors font-medium cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Tenants Registry</span>
      </button>

      {/* Top Banner Card */}
      <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-bold text-base flex items-center justify-center shrink-0">
            {tenant.name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold text-zinc-900 dark:text-slate-100">{tenant.name}</h1>
              <TenantStatusBadge status={tenant.status} />
              <span className="text-xs font-mono text-zinc-600 dark:text-slate-400 px-2 py-0.5 bg-zinc-100 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded">
                {tenant.plan}
              </span>
            </div>
            <div className="text-xs text-zinc-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-2 font-mono">
              <span>Domain: {tenant.domain}</span>
              <span>•</span>
              <span>Slug: {tenant.slug}</span>
              <span>•</span>
              <span>Node ID: {tenant.id.substring(0, 8)}...</span>
            </div>
          </div>
        </div>

        {/* Top Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            disabled={isLoggingIn || tenant.status === 'SUSPENDED'}
            onClick={handleLoginAsAdmin}
            leftIcon={<LogIn className="w-3.5 h-3.5" />}
          >
            {isLoggingIn ? 'Logging In...' : 'Login as Tenant Admin'}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleOpenProvisionAdmin}
            leftIcon={<UserPlus className="w-3.5 h-3.5" />}
          >
            Provision Admin
          </Button>

          <Button
            variant={tenant.status === 'SUSPENDED' ? 'secondary' : 'destructive'}
            size="sm"
            onClick={handleToggleSuspension}
            leftIcon={tenant.status === 'SUSPENDED' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <PowerOff className="w-3.5 h-3.5" />}
          >
            {tenant.status === 'SUSPENDED' ? 'Activate' : 'Suspend'}
          </Button>

          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-zinc-200 dark:border-slate-800 gap-2 overflow-x-auto whitespace-nowrap pb-1 sm:pb-0">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`pb-2.5 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${activeTab === 'overview'
              ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 font-bold'
              : 'border-transparent text-zinc-500 dark:text-slate-400 hover:text-zinc-800 dark:hover:text-slate-200'
            }`}
        >
          Resource & Diagnostics
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`pb-2.5 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${activeTab === 'settings'
              ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 font-bold'
              : 'border-transparent text-zinc-500 dark:text-slate-400 hover:text-zinc-800 dark:hover:text-slate-200'
            }`}
        >
          Plan & Quotas Configuration
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`pb-2.5 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${activeTab === 'security'
              ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 font-bold'
              : 'border-transparent text-zinc-500 dark:text-slate-400 hover:text-zinc-800 dark:hover:text-slate-200'
            }`}
        >
          Security & Compliance Policies
        </button>
      </div>

      {/* Tab 1: Diagnostics & Resource Telemetry */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <div className="text-zinc-500 dark:text-slate-400 text-xs font-medium mb-1 flex items-center justify-between">
                <span>Active Seats</span>
                <Users2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-slate-100">{currentUsers}</div>
              <div className="w-full bg-zinc-100 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full" style={{ width: `${userPercentage}%` }} />
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-slate-400 mt-1">Quota limit: {userCap} seats</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <div className="text-zinc-500 dark:text-slate-400 text-xs font-medium mb-1 flex items-center justify-between">
                <span>Storage Utilized</span>
                <HardDrive className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-slate-100">{storageUsed} GB</div>
              <div className="w-full bg-zinc-100 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-purple-600 dark:bg-purple-500 h-full rounded-full" style={{ width: `${storagePercentage}%` }} />
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-slate-400 mt-1">Max Cap: {storageCap} GB</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <div className="text-zinc-500 dark:text-slate-400 text-xs font-medium mb-1 flex items-center justify-between">
                <span>Billing Frequency</span>
                <CreditCard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-slate-100">{tenant.billingCycle || 'Annual'}</div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium">Enterprise Agreement Active</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <div className="text-zinc-500 dark:text-slate-400 text-xs font-medium mb-1 flex items-center justify-between">
                <span>Timezone & Locale</span>
                <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="text-lg font-bold text-zinc-900 dark:text-slate-100 truncate">{tenant.timezone || 'UTC'}</div>
              <div className="text-[11px] text-zinc-500 dark:text-slate-400 mt-1">Provisioned Schema Node</div>
            </div>
          </div>

          {/* Diagnostics Card */}
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-5 space-y-3 shadow-xs">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-slate-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Tenant Infrastructure Health</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-zinc-50 dark:bg-slate-800/60 rounded-lg border border-zinc-200 dark:border-slate-700">
                  <div className="text-zinc-500 dark:text-slate-400">Database Schema Isolation</div>
                  <div className="font-semibold text-zinc-800 dark:text-slate-200 mt-1">Row-Level Security & Dedicated Scope</div>
                </div>
                  <div className="p-3 bg-zinc-50 dark:bg-slate-800/60 rounded-lg border border-zinc-200 dark:border-slate-700">
                    <div className="text-zinc-500 dark:text-slate-400">Encryption at Rest</div>
                    <div className="font-semibold text-emerald-600 dark:text-emerald-400 mt-1">AES-256 GCM Envelope Active</div>
                  </div>
                    <div className="p-3 bg-zinc-50 dark:bg-slate-800/60 rounded-lg border border-zinc-200 dark:border-slate-700">
                      <div className="text-zinc-500 dark:text-slate-400">Tenant Owner Contact</div>
                      <div className="font-semibold text-zinc-800 dark:text-slate-200 mt-1">{tenant.ownerEmail || 'admin@workspace.internal'}</div>
                    </div>
                  </div>
                </div>

                {/* Tenant Administrators & Authority Card (Multiple Admins Supported) */}
                <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 dark:border-slate-800 pb-3.5">
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-slate-100 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>Tenant Administrators ({tenantAdmins.filter(a => a.tenantId === tenant.id).length})</span>
                        <span className="text-[10px] font-mono font-normal px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-slate-800 text-purple-600 dark:text-purple-400 border border-zinc-200 dark:border-slate-700">
                          ID: {tenant.id}
                        </span>
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-slate-400 mt-0.5">
                        Authorized administrators for {tenant.name}. All administrators are scoped to Tenant ID <span className="font-mono text-purple-600 dark:text-purple-400 font-medium">{tenant.id}</span>.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="xs"
                        disabled={isLoggingIn || tenant.status === 'SUSPENDED'}
                        onClick={handleLoginAsAdmin}
                        leftIcon={<LogIn className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
                        className="border-blue-200 dark:border-blue-500/30 hover:bg-blue-50 dark:hover:bg-blue-500/10 text-blue-700 dark:text-blue-300"
                      >
                        {isLoggingIn ? 'Switching...' : 'Login as Admin'}
                      </Button>
                      <Button
                        variant="primary"
                        size="xs"
                        onClick={handleOpenProvisionAdmin}
                        leftIcon={<UserPlus className="w-3.5 h-3.5" />}
                      >
                        + Add Administrator
                      </Button>
                    </div>
                  </div>

                  {/* List of all Admins for this tenant */}
                  <div className="space-y-2">
                    {tenantAdmins.filter(a => a.tenantId === tenant.id).length === 0 ? (
                          <div className="p-4 bg-zinc-50 dark:bg-slate-800/40 border border-dashed border-zinc-300 dark:border-slate-700 rounded-xl text-xs text-zinc-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <UserX className="w-4 h-4 text-zinc-400 dark:text-slate-500 shrink-0" />
                              <span>Primary Owner: <strong className="font-medium text-zinc-700 dark:text-slate-300">{tenant.ownerEmail || 'No admin provisioned yet'}</strong></span>
                            </div>
                            <Button variant="secondary" size="xs" onClick={handleOpenProvisionAdmin} leftIcon={<UserPlus className="w-3.5 h-3.5" />}>
                              Provision Primary Admin
                            </Button>
                          </div>
                          ) : (
                            <div className="divide-y divide-zinc-200 dark:divide-slate-800 border border-zinc-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
                              {tenantAdmins.filter(a => a.tenantId === tenant.id).map(admin => (
                                  <div key={admin.id} className="p-3.5 bg-zinc-50/60 hover:bg-zinc-100/60 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full bg-purple-100 dark:bg-purple-950/80 border border-purple-200 dark:border-purple-800 flex items-center justify-center font-bold text-xs text-purple-700 dark:text-purple-300 shadow-2xs shrink-0">
                                          {admin.name ? admin.name.substring(0, 2).toUpperCase() : 'AD'}
                                        </div>
                                            <div className="min-w-0">
                                              <div className="font-semibold text-zinc-900 dark:text-slate-100 flex flex-wrap items-center gap-2">
                                                <span>{admin.name}</span>
                                                  <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-slate-700/80 text-zinc-700 dark:text-slate-300 border border-zinc-300/60 dark:border-slate-600/60">
                                                    {admin.role}
                                                  </span>
                                                  {admin.status === 'ACTIVE' ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                Active
                              </span>
                                                  ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                Inactive
                              </span>
                                                  )}
                                              </div>
                                                <div className="text-[11px] text-zinc-500 dark:text-slate-400 font-mono truncate mt-0.5">
                                                  {admin.email}
                                                </div>
                                              </div>
                                            </div>

                                              <div className="flex items-center gap-2 shrink-0">
                                                <Button
                                                  variant="outline"
                                                  size="xs"
                                                  onClick={() => handleOpenResetPassword(admin)}
                                                  leftIcon={<KeyRound className="w-3 h-3 text-amber-600 dark:text-amber-400" />}
                                                  className="text-[11px] border-zinc-200 dark:border-slate-700 hover:bg-amber-50 dark:hover:bg-amber-500/10 text-zinc-700 dark:text-slate-200"
                                                >
                                                  Reset Password
                                                </Button>
                                                <Button
                                                  variant="secondary"
                                                  size="xs"
                                                  onClick={() => navigateTo('super-admin-admin-users')}
                                                  className="text-[11px]"
                                                >
                                                  Manage Permissions
                                                </Button>
                                              </div>
                                            </div>
                  ))}
                                          </div>
              )}
                                        </div>
                                      </div>
                                    </div>
      )}

                                    {/* Tab 2: Settings & Quotas Form */}
                                    {activeTab === 'settings' && (
                                      <form onSubmit={handleSaveSettings} className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-6 space-y-5 max-w-3xl text-xs shadow-xs">
                                        <div>
                                          <h3 className="text-sm font-bold text-zinc-900 dark:text-slate-100">Organization Parameters</h3>
                                          <p className="text-zinc-500 dark:text-slate-400 text-xs mt-0.5">Modify tenant branding, vanity domain, and resource limits.</p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                          <div>
                                            <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Organization Name</label>
                                            <input
                                              type="text"
                                              value={name}
                                              onChange={(e) => setName(e.target.value)}
                                              className="w-full px-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                                              required
                                            />
                                          </div>

                                          <div>
                                            <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Custom Subdomain / Domain</label>
                                            <input
                                              type="text"
                                              value={domain}
                                              onChange={(e) => setDomain(e.target.value)}
                                              className="w-full px-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                                              required
                                            />
                                          </div>

                                          <div>
                                            <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Subscription Plan Tier</label>
                                            <select
                                              value={plan}
                                              onChange={(e) => setPlan(e.target.value as any)}
                                              className="w-full px-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                                            >
                                              <option value="Enterprise">Enterprise</option>
                                              <option value="Professional">Professional</option>
                                              <option value="Growth">Growth</option>
                                              <option value="Starter">Starter</option>
                                            </select>
                                          </div>

                                          <div>
                                            <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Maximum User Seat Limit</label>
                                            <input
                                              type="number"
                                              value={maxUsers}
                                              onChange={(e) => setMaxUsers(Number(e.target.value))}
                                              min="1"
                                              max="10000"
                                              className="w-full px-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                                              required
                                            />
                                          </div>
                                        </div>

                                        <div className="flex justify-end pt-4 border-t border-zinc-200 dark:border-slate-800">
                                          <Button type="submit" variant="primary" size="sm">
                                            Save Configuration Changes
                                          </Button>
                                        </div>
                                      </form>
                                    )}

                                    {/* Tab 3: Security & Compliance */}
                                    {activeTab === 'security' && (
                                      <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-6 space-y-5 max-w-3xl text-xs shadow-xs">
                                        <div>
                                          <h3 className="text-sm font-bold text-zinc-900 dark:text-slate-100">Enterprise Security Policies</h3>
                                          <p className="text-zinc-500 dark:text-slate-400 text-xs mt-0.5">Enforce mandatory multi-factor authentication and enterprise SSO.</p>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-slate-800/60 rounded-xl border border-zinc-200 dark:border-slate-700">
                                              <div className="space-y-0.5">
                                                <div className="text-sm font-semibold text-zinc-900 dark:text-slate-200 flex items-center gap-2">
                                                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                                  <span>Enforce Multi-Factor Authentication (MFA)</span>
                                                </div>
                                                <div className="text-zinc-500 dark:text-slate-400 text-[11px]">Requires all workspace members to configure TOTP authenticator app upon sign in.</div>
                                              </div>
                                              <input
                                                type="checkbox"
                                                checked={mfaEnforced}
                                                onChange={(e) => {
                                                  setMfaEnforced(e.target.checked);
                                                  updateTenant(tenant.id, { mfaEnforced: e.target.checked });
                                                  addToast({ title: 'MFA Policy Updated', type: 'info' });
                                                }}
                                                className="w-4 h-4 rounded border-zinc-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                              />
                                            </div>

                                              <div className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-slate-800/60 rounded-xl border border-zinc-200 dark:border-slate-700">
                                                <div className="space-y-0.5">
                                                  <div className="text-sm font-semibold text-zinc-900 dark:text-slate-200 flex items-center gap-2">
                                                    <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                                    <span>Single Sign-On (SSO / SAML 2.0)</span>
                                                  </div>
                                                  <div className="text-zinc-500 dark:text-slate-400 text-[11px]">Authorize login via Okta, Azure AD, or Google Workspace SAML gateways.</div>
                                                </div>
                                                <input
                                                  type="checkbox"
                                                  checked={ssoEnabled}
                                                  onChange={(e) => {
                                                    setSsoEnabled(e.target.checked);
                                                    updateTenant(tenant.id, { ssoEnabled: e.target.checked });
                                                    addToast({ title: 'SSO Policy Updated', type: 'info' });
                                                  }}
                                                  className="w-4 h-4 rounded border-zinc-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                                />
                                              </div>
                                            </div>
                                          </div>
      )}

                                          {/* Reset Password Modal */}
                                          {resettingAdmin && (
                                            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                                              <div
                                                className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
                                                onClick={() => setResettingAdmin(null)}
                                              />
                                              <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-2xl p-5 z-10 animate-in fade-in zoom-in-95 duration-150 space-y-4">
                                                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-slate-800 pb-3">
                                                  <div className="flex items-center gap-2">
                                                    <div className="w-7 h-7 rounded-md bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                                                      <KeyRound className="w-4 h-4" />
                                                    </div>
                                                    <h3 className="font-semibold text-zinc-900 dark:text-slate-100 text-sm">
                                                      Reset Administrator Password
                                                    </h3>
                                                  </div>
                                                  <button
                                                    onClick={() => setResettingAdmin(null)}
                                                    className="text-zinc-400 hover:text-zinc-600 dark:text-slate-400 dark:hover:text-slate-200 p-1"
                                                  >
                                                    <X className="w-4 h-4" />
                                                  </button>
                                                </div>

                                                {resetSuccessInfo ? (
                                                  <div className="space-y-4 text-xs">
                                                    <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg space-y-2">
                                                      <div className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                                                        <CheckCircle2 className="w-4 h-4" />
                                                        <span>Password Reset Successfully!</span>
                                                      </div>
                                                      <p className="text-zinc-600 dark:text-slate-300 text-[11px]">
                                                        Credentials for <strong className="text-zinc-900 dark:text-white">{resetSuccessInfo.email}</strong> have been updated:
                                                      </p>
                                                      <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-2 rounded border border-zinc-200 dark:border-slate-800 font-mono">
                                                        <span className="text-amber-600 dark:text-amber-400 font-bold">{resetSuccessInfo.password}</span>
                                                        <button
                                                          type="button"
                                                          onClick={() => {
                                                            navigator.clipboard.writeText(resetSuccessInfo.password);
                                                            setCopiedPassword(true);
                                                            setTimeout(() => setCopiedPassword(false), 2000);
                                                          }}
                                                          className="text-zinc-500 hover:text-zinc-800 dark:text-slate-400 dark:hover:text-slate-200 flex items-center gap-1 text-[11px]"
                                                        >
                                                          {copiedPassword ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                                          {copiedPassword ? 'Copied' : 'Copy'}
                                                        </button>
                                                      </div>
                                                    </div>
                                                    <div className="flex justify-end">
                                                      <Button variant="primary" size="sm" onClick={() => setResettingAdmin(null)}>
                                                        Done
                                                      </Button>
                                                    </div>
                                                  </div>
                                                ) : (
                                                  <div className="space-y-4 text-xs">
                                                    <p className="text-zinc-600 dark:text-slate-400">
                                                      Assign a new password for <span className="font-semibold text-zinc-900 dark:text-slate-100">{resettingAdmin.name}</span> (<span className="font-mono text-zinc-500 dark:text-slate-400">{resettingAdmin.email}</span>) in <strong className="text-purple-600 dark:text-purple-400">{tenant.name}</strong>.
                                                    </p>

                                                    <div className="space-y-1.5">
                                                      <label className="font-medium text-zinc-700 dark:text-slate-300">
                                                        New Password
                                                      </label>
                                                      <div className="flex gap-2">
                                                        <input
                                                          type="text"
                                                          value={newPassword}
                                                          onChange={(e) => setNewPassword(e.target.value)}
                                                          required
                                                          placeholder="e.g. Admin@123"
                                                          className="flex-1 p-2 font-mono text-xs bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-md text-zinc-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                                                        />
                                                        <Button
                                                          type="button"
                                                          variant="secondary"
                                                          size="xs"
                                                          onClick={handleGenerateRandomPassword}
                                                          className="text-[11px]"
                                                        >
                                                          Generate Strong
                                                        </Button>
                                                      </div>
                                                      <p className="text-[10px] text-zinc-500 dark:text-slate-500">
                                                        Must be at least 6 characters. The administrator can change this upon subsequent logins.
                                                      </p>
                                                    </div>

                                                    <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-slate-800">
                                                      <Button
                                                        type="button"
                                                        variant="secondary"
                                                        size="sm"
                                                        onClick={() => setResettingAdmin(null)}
                                                        disabled={isResettingPassword}
                                                      >
                                                        Cancel
                                                      </Button>
                                                      <Button
                                                        type="button"
                                                        variant="primary"
                                                        size="sm"
                                                        onClick={handleExecuteResetPassword}
                                                        disabled={isResettingPassword || newPassword.length < 6}
                                                        className="bg-amber-600 hover:bg-amber-700 text-white"
                                                      >
                                                        {isResettingPassword ? (
                                                          <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1.5" />
                                                        ) : (
                                                          <KeyRound className="w-3.5 h-3.5 mr-1.5" />
                                                        )}
                                                        Reset Password
                                                      </Button>
                                                    </div>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                        );
};
