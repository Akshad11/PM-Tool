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
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { TenantStatusBadge } from '@/components/common/TenantStatusBadge';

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
  } = useUI();

  const [activeTab, setActiveTab] = useState<'overview' | 'settings' | 'security'>('overview');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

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
      <div className="p-8 text-center space-y-4 bg-slate-900 border border-slate-800 rounded-xl">
        <Building2 className="w-10 h-10 text-slate-500 mx-auto" />
        <h3 className="text-sm font-semibold text-slate-200">No Tenant Selected</h3>
        <p className="text-xs text-slate-400">Select an organization from the tenants registry to inspect diagnostics.</p>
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
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors font-medium cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Tenants Registry</span>
      </button>

      {/* Top Banner Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-950 text-blue-300 border border-blue-800 font-bold text-base flex items-center justify-center shrink-0">
            {tenant.name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold text-slate-100">{tenant.name}</h1>
              <TenantStatusBadge status={tenant.status} />
              <span className="text-xs font-mono text-slate-400 px-2 py-0.5 bg-slate-800 border border-slate-700 rounded">
                {tenant.plan}
              </span>
            </div>
            <div className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-2 font-mono">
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
      <div className="flex border-b border-slate-800 gap-2 overflow-x-auto whitespace-nowrap pb-1 sm:pb-0">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`pb-2.5 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${
            activeTab === 'overview'
              ? 'border-blue-500 text-blue-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Resource & Diagnostics
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`pb-2.5 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${
            activeTab === 'settings'
              ? 'border-blue-500 text-blue-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Plan & Quotas Configuration
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`pb-2.5 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${
            activeTab === 'security'
              ? 'border-blue-500 text-blue-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Security & Compliance Policies
        </button>
      </div>

      {/* Tab 1: Diagnostics & Resource Telemetry */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="text-slate-400 text-xs font-medium mb-1 flex items-center justify-between">
                <span>Active Seats</span>
                <Users2 className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-bold text-slate-100">{currentUsers}</div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${userPercentage}%` }} />
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Quota limit: {userCap} seats</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="text-slate-400 text-xs font-medium mb-1 flex items-center justify-between">
                <span>Storage Utilized</span>
                <HardDrive className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-2xl font-bold text-slate-100">{storageUsed} GB</div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-purple-500 h-full rounded-full" style={{ width: `${storagePercentage}%` }} />
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Max Cap: {storageCap} GB</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="text-slate-400 text-xs font-medium mb-1 flex items-center justify-between">
                <span>Billing Frequency</span>
                <CreditCard className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-slate-100">{tenant.billingCycle || 'Annual'}</div>
              <div className="text-[11px] text-emerald-400 mt-1">Enterprise Agreement Active</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
              <div className="text-slate-400 text-xs font-medium mb-1 flex items-center justify-between">
                <span>Timezone & Locale</span>
                <Clock className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-lg font-bold text-slate-100 truncate">{tenant.timezone || 'UTC'}</div>
              <div className="text-[11px] text-slate-400 mt-1">Provisioned Schema Node</div>
            </div>
          </div>

          {/* Diagnostics Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" />
              <span>Tenant Infrastructure Health</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-800/60 rounded-lg border border-slate-750">
                <div className="text-slate-400">Database Schema Isolation</div>
                <div className="font-semibold text-slate-200 mt-1">Row-Level Security & Dedicated Scope</div>
              </div>
              <div className="p-3 bg-slate-800/60 rounded-lg border border-slate-750">
                <div className="text-slate-400">Encryption at Rest</div>
                <div className="font-semibold text-emerald-400 mt-1">AES-256 GCM Envelope Active</div>
              </div>
              <div className="p-3 bg-slate-800/60 rounded-lg border border-slate-750">
                <div className="text-slate-400">Tenant Owner Contact</div>
                <div className="font-semibold text-slate-200 mt-1">{tenant.ownerEmail || 'admin@workspace.internal'}</div>
              </div>
            </div>
          </div>

          {/* Root Administrator & Tenant Authority Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
              <div>
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-indigo-400" />
                  <span>Tenant Administration & Root Authority</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Designated administrator responsible for user onboarding, team access, and tenant project structure.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="xs"
                  disabled={isLoggingIn || tenant.status === 'SUSPENDED'}
                  onClick={handleLoginAsAdmin}
                  leftIcon={<LogIn className="w-3.5 h-3.5 text-blue-400" />}
                >
                  {isLoggingIn ? 'Switching...' : 'Login as Admin'}
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={handleOpenProvisionAdmin}
                  leftIcon={<KeyRound className="w-3.5 h-3.5" />}
                >
                  Provision / Reset Credentials
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-850/70 border border-slate-800 rounded-lg">
                <span className="text-slate-400 text-[11px]">Administrator Name</span>
                <div className="font-semibold text-slate-200 mt-0.5">{tenant.ownerName || 'Sarah Chen'}</div>
              </div>
              <div className="p-3 bg-slate-850/70 border border-slate-800 rounded-lg">
                <span className="text-slate-400 text-[11px]">Primary Email</span>
                <div className="font-semibold text-blue-400 font-mono text-[11px] mt-0.5">
                  {tenant.ownerEmail || `${tenant.slug}@workspace.internal`}
                </div>
              </div>
              <div className="p-3 bg-slate-850/70 border border-slate-800 rounded-lg">
                <span className="text-slate-400 text-[11px]">Security Tier</span>
                <div className="font-semibold text-emerald-400 mt-0.5">Full Tenant Admin RBAC</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Settings & Quotas Form */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5 max-w-3xl text-xs">
          <div>
            <h3 className="text-sm font-bold text-slate-100">Organization Parameters</h3>
            <p className="text-slate-400 text-xs mt-0.5">Modify tenant branding, vanity domain, and resource limits.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Organization Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Custom Subdomain / Domain</label>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Subscription Plan Tier</label>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
              >
                <option value="Enterprise">Enterprise</option>
                <option value="Professional">Professional</option>
                <option value="Growth">Growth</option>
                <option value="Starter">Starter</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Maximum User Seat Limit</label>
              <input
                type="number"
                value={maxUsers}
                onChange={(e) => setMaxUsers(Number(e.target.value))}
                min="1"
                max="10000"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <Button type="submit" variant="primary" size="sm">
              Save Configuration Changes
            </Button>
          </div>
        </form>
      )}

      {/* Tab 3: Security & Compliance */}
      {activeTab === 'security' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5 max-w-3xl text-xs">
          <div>
            <h3 className="text-sm font-bold text-slate-100">Enterprise Security Policies</h3>
            <p className="text-slate-400 text-xs mt-0.5">Enforce mandatory multi-factor authentication and enterprise SSO.</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 bg-slate-800/60 rounded-xl border border-slate-750">
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Enforce Multi-Factor Authentication (MFA)</span>
                </div>
                <div className="text-slate-400 text-[11px]">Requires all workspace members to configure TOTP authenticator app upon sign in.</div>
              </div>
              <input
                type="checkbox"
                checked={mfaEnforced}
                onChange={(e) => {
                  setMfaEnforced(e.target.checked);
                  updateTenant(tenant.id, { mfaEnforced: e.target.checked });
                  addToast({ title: 'MFA Policy Updated', type: 'info' });
                }}
                className="w-4 h-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 bg-slate-800/60 rounded-xl border border-slate-750">
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-blue-400" />
                  <span>Single Sign-On (SSO / SAML 2.0)</span>
                </div>
                <div className="text-slate-400 text-[11px]">Authorize login via Okta, Azure AD, or Google Workspace SAML gateways.</div>
              </div>
              <input
                type="checkbox"
                checked={ssoEnabled}
                onChange={(e) => {
                  setSsoEnabled(e.target.checked);
                  updateTenant(tenant.id, { ssoEnabled: e.target.checked });
                  addToast({ title: 'SSO Policy Updated', type: 'info' });
                }}
                className="w-4 h-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
