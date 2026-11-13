import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { TenantPlan } from '@/types';
import { Building2, X, ShieldAlert, CheckCircle2, Globe, Users, HardDrive } from 'lucide-react';
import { Button } from '../common/Button';

export const CreateTenantModal: React.FC = () => {
  const { isCreateTenantOpen, setIsCreateTenantOpen, createTenant, addToast } = useUI();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [plan, setPlan] = useState<TenantPlan>('Enterprise');
  const [maxUsers, setMaxUsers] = useState(100);
  const [storageLimitGb, setStorageLimitGb] = useState(250);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isCreateTenantOpen) return null;

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(val.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-'));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !ownerEmail.trim()) return;

    setIsSubmitting(true);
    try {
      await createTenant({
        name: name.trim(),
        slug: slug.trim() || 'workspace',
        domain: `${slug.trim() || 'workspace'}.pulsepm.cloud`,
        ownerName: ownerName.trim() || 'Admin User',
        ownerEmail: ownerEmail.trim(),
        plan,
        maxUsers: Number(maxUsers),
        storageLimitGb: Number(storageLimitGb),
        status: 'ACTIVE',
        mfaEnforced: plan === 'Enterprise',
        ssoEnabled: plan === 'Enterprise',
      });

      addToast({
        title: 'Tenant Organization Provisioned',
        description: `Workspace partition created for ${name.trim()}.`,
        type: 'success',
      });
      setIsCreateTenantOpen(false);
    } catch (err: any) {
      addToast({
        title: 'Provisioning Error',
        description: err?.message || 'Failed to provision tenant.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 dark:bg-black/70 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-2xl p-4 sm:p-6 space-y-4 animate-in fade-in zoom-in-98 duration-150 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-slate-100">Provision Organization Tenant Node</h2>
              <p className="text-[11px] text-zinc-500 dark:text-slate-400">Configure new customer isolated database schema and SLA limits</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateTenantOpen(false)}
            className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Company / Tenant Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                required
                placeholder="e.g. Wayne Enterprises"
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Subdomain Slug</label>
              <div className="flex rounded-lg border border-zinc-200 dark:border-slate-700 overflow-hidden bg-zinc-50 dark:bg-slate-800">
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  required
                  placeholder="wayne-ent"
                  className="w-full pl-3 py-2 bg-transparent text-zinc-900 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500 focus:outline-none"
                />
                  <span className="bg-zinc-100 dark:bg-slate-800 px-2.5 py-2 text-zinc-500 dark:text-slate-400 font-mono text-[11px] border-l border-zinc-200 dark:border-slate-700">
                    .cloud
                  </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Primary Admin Name</label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                required
                placeholder="Bruce Wayne"
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Primary Admin Email</label>
              <input
                type="email"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                required
                placeholder="bruce@wayne.corp"
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Plan Tier</label>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value as TenantPlan)}
                className="w-full px-2.5 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 font-medium focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="Enterprise">Enterprise</option>
                <option value="Professional">Professional</option>
                <option value="Growth">Growth</option>
                <option value="Starter">Starter</option>
              </select>
            </div>
            <div>
              <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Seat Cap</label>
              <input
                type="number"
                value={maxUsers}
                onChange={(e) => setMaxUsers(Number(e.target.value))}
                min={1}
                className="w-full px-2.5 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Storage (GB)</label>
              <input
                type="number"
                value={storageLimitGb}
                onChange={(e) => setStorageLimitGb(Number(e.target.value))}
                min={10}
                className="w-full px-2.5 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-slate-800">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsCreateTenantOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
            >
              Provision Workspace
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
