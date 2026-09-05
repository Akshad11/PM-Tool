import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import {
  Server,
  ShieldCheck,
  Zap,
  Mail,
  AlertTriangle,
  Lock,
  Radio,
  Sliders,
  CheckCircle2,
} from 'lucide-react';

export const PlatformSettingsPage: React.FC = () => {
  const { addToast } = useUI();
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [allowRegistration, setAllowRegistration] = useState(true);
  const [rateLimitRps, setRateLimitRps] = useState('100');
  const [defaultStorageGb, setDefaultStorageGb] = useState('250');
  const [defaultMaxUsers, setDefaultMaxUsers] = useState('100');
  const [trialDurationDays, setTrialDurationDays] = useState('14');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      addToast({
        title: 'Platform Settings Synchronized',
        description: 'Cluster parameters have been updated across all edge gateways.',
        type: 'success',
      });
    }, 400);
  };

  return (
    <div>
      <PageHeader
        title="Global Platform Configuration"
        subtitle="Platform-wide rate limiting, cluster maintenance gates, storage quota baselines, and security policies."
      />

      <div className="px-4 sm:px-6 pb-6 space-y-6 max-w-4xl">
        <form onSubmit={handleSave} className="space-y-6">
        {/* Cluster Operational Status */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 shadow-sm">
          <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400" />
            <span>Cluster Operational Gates</span>
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 bg-slate-800/60 rounded-xl border border-slate-750">
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-slate-200">Maintenance Mode</div>
                <div className="text-xs text-slate-400">
                  When enabled, all non-admin API requests will return 503 Service Unavailable.
                </div>
              </div>
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 bg-slate-800/60 rounded-xl border border-slate-750">
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-slate-200">Public Workspace Registration</div>
                <div className="text-xs text-slate-400">
                  Allow self-serve tenant onboarding via the public signup portal.
                </div>
              </div>
              <input
                type="checkbox"
                checked={allowRegistration}
                onChange={(e) => setAllowRegistration(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Resource Allocation Baselines */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 shadow-sm">
          <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <Server className="w-4 h-4 text-blue-400" />
            <span>Default Tenant Resource Baselines</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Default Tenant Storage Cap (GB)
              </label>
              <input
                type="number"
                value={defaultStorageGb}
                onChange={(e) => setDefaultStorageGb(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Default Seat Limit per Organization
              </label>
              <input
                type="number"
                value={defaultMaxUsers}
                onChange={(e) => setDefaultMaxUsers(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                API Rate Limiting Threshold (Req/Sec)
              </label>
              <input
                type="number"
                value={rateLimitRps}
                onChange={(e) => setRateLimitRps(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Free Trial Duration (Days)
              </label>
              <input
                type="number"
                value={trialDurationDays}
                onChange={(e) => setTrialDurationDays(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="sm" isLoading={isSaving}>
            Save Global Settings
          </Button>
        </div>
      </form>
      </div>
    </div>
  );
};
