import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { SettingsLayout, SettingsSection } from '@/components/common/SettingsLayout';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { TenantBackupsSection } from '@/components/tenant/TenantBackupsSection';
import { Building2, Save, Trash2, Globe, ShieldCheck, HardDrive, Sliders } from 'lucide-react';

export const TenantSettingsPage: React.FC = () => {
  const { activeTenant, updateTenant, deleteTenant, showConfirmation, navigateTo } = useUI();

  const [activeTab, setActiveTab] = useState<'general' | 'backups'>('general');
  const [name, setName] = useState(activeTenant.name);
  const [domain, setDomain] = useState(activeTenant.domain);
  const [timezone, setTimezone] = useState(activeTenant.timezone);
  const [billingCycle, setBillingCycle] = useState(activeTenant.billingCycle || 'Annual');
  const [mfaEnforced, setMfaEnforced] = useState(activeTenant.mfaEnforced ?? false);
  const [ssoEnabled, setSsoEnabled] = useState(activeTenant.ssoEnabled ?? false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateTenant(activeTenant.id, {
      name,
      domain,
      timezone,
      billingCycle: billingCycle as any,
      mfaEnforced,
      ssoEnabled,
    });
  };

  const handleDeleteWorkspace = () => {
    showConfirmation({
      title: `Delete Workspace "${activeTenant.name}"?`,
      description: `This action will permanently delete all projects, issues, sprints, and user associations. This cannot be undone.`,
      confirmLabel: 'Delete Workspace',
      variant: 'danger',
      onConfirm: () => {
        deleteTenant(activeTenant.id);
        navigateTo('login');
      },
    });
  };

  return (
    <SettingsLayout
      title="Tenant & Workspace Settings"
      description="Configure workspace parameters, security policies, and manage disaster recovery backups."
    >
      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-slate-800 pb-3 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('general')}
          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'general'
              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
              : 'text-zinc-600 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          General & Security
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('backups')}
          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'backups'
              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
              : 'text-zinc-600 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-slate-800/60'
          }`}
        >
          <HardDrive className="w-3.5 h-3.5" />
          Backups & Disaster Recovery
        </button>
      </div>

      {activeTab === 'backups' ? (
        <TenantBackupsSection />
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
        <SettingsSection
          title="General Workspace Profile"
          description="Basic information visible to all organization members."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Organization Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Custom Domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              required
            />
          </div>

          <Select
            label="Default Organization Timezone"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            options={[
              { value: 'America/Los_Angeles (UTC-7)', label: 'Pacific Time (UTC-7)' },
              { value: 'America/New_York (UTC-4)', label: 'Eastern Time (UTC-4)' },
              { value: 'Europe/London (UTC+1)', label: 'London / GMT (UTC+1)' },
              { value: 'Asia/Singapore (UTC+8)', label: 'Singapore / Asia (UTC+8)' },
            ]}
          />

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              leftIcon={<Save className="w-3.5 h-3.5" />}
            >
              Save Organization Settings
            </Button>
          </div>
        </SettingsSection>

        {/* Security & Authentication Policies */}
        <SettingsSection
          title="Security & Access Policies"
          description="Enforce multi-factor authentication and single sign-on."
        >
          <div className="space-y-3">
            <label className="flex items-start gap-3 p-3 bg-zinc-50 dark:bg-slate-800/60 border border-zinc-200/80 dark:border-slate-700/80 rounded-[5px] cursor-pointer hover:bg-zinc-100/50 dark:hover:bg-slate-800 transition-colors">
              <input
                type="checkbox"
                checked={mfaEnforced}
                onChange={(e) => setMfaEnforced(e.target.checked)}
                className="mt-0.5 rounded border-zinc-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 bg-white dark:bg-slate-700 cursor-pointer"
              />
              <div>
                <div className="font-semibold text-xs text-zinc-900 dark:text-white">Enforce Multi-Factor Authentication (MFA)</div>
                <div className="text-zinc-500 dark:text-slate-400 text-[11px] mt-0.5">
                  Require all workspace members to configure TOTP authenticator apps before accessing resources.
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 bg-zinc-50 dark:bg-slate-800/60 border border-zinc-200/80 dark:border-slate-700/80 rounded-[5px] cursor-pointer hover:bg-zinc-100/50 dark:hover:bg-slate-800 transition-colors">
              <input
                type="checkbox"
                checked={ssoEnabled}
                onChange={(e) => setSsoEnabled(e.target.checked)}
                className="mt-0.5 rounded border-zinc-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 bg-white dark:bg-slate-700 cursor-pointer"
              />
              <div>
                <div className="font-semibold text-xs text-zinc-900 dark:text-white">SAML 2.0 / Okta Single Sign-On (SSO)</div>
                <div className="text-zinc-500 dark:text-slate-400 text-[11px] mt-0.5">
                  Route organization logins through your central identity provider.
                </div>
              </div>
            </label>
          </div>
        </SettingsSection>

        {/* Danger Zone */}
        <SettingsSection
          title="Danger Zone"
          description="Irreversible actions regarding this tenant organization."
          danger
        >
          <div className="p-4 bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/60 rounded-[5px] flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-red-900 dark:text-red-300">Delete this Workspace</div>
              <div className="text-red-700 dark:text-red-400 text-[11px] mt-0.5">
                Permanently destroys all project data, sprints, and membership records.
              </div>
            </div>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleDeleteWorkspace}
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Delete Workspace
            </Button>
          </div>
        </SettingsSection>
      </form>
    )}
  </SettingsLayout>
  );
};
