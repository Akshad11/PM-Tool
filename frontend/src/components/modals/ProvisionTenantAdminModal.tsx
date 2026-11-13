import React, { useState, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import { Shield, X, UserCheck, KeyRound, Mail, User, Briefcase, RefreshCw, CheckCircle2, Copy, Check } from 'lucide-react';
import { Button } from '../common/Button';

export const ProvisionTenantAdminModal: React.FC = () => {
  const {
    isProvisionAdminOpen,
    setIsProvisionAdminOpen,
    targetTenantForAdminProvision,
    setTargetTenantForAdminProvision,
    provisionTenantAdmin,
    addToast,
    tenants,
  } = useUI();

  const tenant = targetTenantForAdminProvision;

  const [mode, setMode] = useState<'create' | 'reset'>('create');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [jobTitle, setJobTitle] = useState('Workspace Administrator');
  const [password, setPassword] = useState('Admin@123');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [provisionSuccessInfo, setProvisionSuccessInfo] = useState<{ email: string; password: string } | null>(null);
  const [copiedTenantId, setCopiedTenantId] = useState(false);
  const [copiedCredentials, setCopiedCredentials] = useState(false);

  useEffect(() => {
    if (tenant) {
      const timer = setTimeout(() => {
        setName('');
        setEmail('');
        setJobTitle('Workspace Administrator');
        setPassword('Admin@123');
        setProvisionSuccessInfo(null);
        setMode('create');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [tenant]);

  if (!isProvisionAdminOpen || !tenant) return null;

  const handleFillOwnerCredentials = () => {
    setName(tenant.ownerName || 'Admin User');
    setEmail(tenant.ownerEmail || `admin@${tenant.slug}.internal`);
    setMode('reset');
  };

  const handleGeneratePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';
    let res = '';
    for (let i = 0; i < 12; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(res);
  };

  const handleClose = () => {
    setIsProvisionAdminOpen(false);
    setTargetTenantForAdminProvision(null);
    setProvisionSuccessInfo(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !tenant) return;

    setIsSubmitting(true);
    try {
      await provisionTenantAdmin(tenant.id, {
        tenantId: tenant.id,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        jobTitle: jobTitle.trim(),
        password: password.trim(),
      });

      setProvisionSuccessInfo({
        email: email.trim().toLowerCase(),
        password: password.trim(),
      });

      addToast({
        title: 'Tenant Admin Provisioned',
        description: `Administrator access generated for ${tenant.name} with Tenant ID ${tenant.id.substring(0, 8)}...`,
        type: 'success',
      });
    } catch (err: any) {
      addToast({
        title: 'Provisioning Error',
        description: err?.message || 'Failed to provision tenant admin.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyAllCredentials = () => {
    if (!provisionSuccessInfo || !tenant) return;
    const text = `Tenant Admin Credentials:
Tenant: ${tenant.name}
Tenant ID: ${tenant.id}
Tenant Slug: ${tenant.slug}
Admin Email: ${provisionSuccessInfo.email}
Password: ${provisionSuccessInfo.password}
Portal Login: /admin/login`;
    navigator.clipboard.writeText(text);
    setCopiedCredentials(true);
    setTimeout(() => setCopiedCredentials(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 dark:bg-black/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-2xl shadow-2xl p-4 sm:p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-slate-800 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-slate-100 flex items-center gap-2">
                <span>Provision Tenant Administrator</span>
                <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-zinc-100 dark:bg-slate-800 text-purple-700 dark:text-purple-300 border border-zinc-200 dark:border-slate-700">
                  {tenant.name}
                </span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-slate-400">
                Grant or configure root administrative workspace authority for this tenant
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {provisionSuccessInfo ? (
          <div className="space-y-4 py-2">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 rounded-xl space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold text-xs">
                <CheckCircle2 className="w-4 h-4" />
                <span>Tenant Administrator Ready</span>
              </div>
              <p className="text-xs text-zinc-700 dark:text-slate-300">
                The administrative credentials for <strong className="text-zinc-900 dark:text-white">{tenant.name}</strong> have been configured with Tenant ID assigned:
              </p>
              <div className="bg-white dark:bg-slate-900/90 rounded-lg p-3 space-y-1.5 font-mono text-xs border border-zinc-200 dark:border-slate-800">
                <div className="flex justify-between items-center text-zinc-800 dark:text-slate-300">
                  <span className="text-zinc-500 dark:text-slate-500">Tenant ID:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-purple-600 dark:text-purple-400 font-bold">{tenant.id}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(tenant.id);
                        setCopiedTenantId(true);
                        setTimeout(() => setCopiedTenantId(false), 2000);
                      }}
                      className="text-zinc-400 hover:text-zinc-700 dark:hover:text-slate-200"
                    >
                      {copiedTenantId ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="flex justify-between text-zinc-800 dark:text-slate-300">
                  <span className="text-zinc-500 dark:text-slate-500">Tenant Slug:</span>
                  <span className="text-zinc-900 dark:text-slate-100 font-semibold">{tenant.slug}</span>
                </div>
                <div className="flex justify-between text-zinc-800 dark:text-slate-300">
                  <span className="text-zinc-500 dark:text-slate-500">Email:</span>
                  <span className="text-blue-600 dark:text-blue-300 font-semibold">{provisionSuccessInfo.email}</span>
                </div>
                <div className="flex justify-between text-zinc-800 dark:text-slate-300">
                  <span className="text-zinc-500 dark:text-slate-500">Password:</span>
                  <span className="text-amber-600 dark:text-amber-300 font-semibold">{provisionSuccessInfo.password}</span>
                </div>
                <div className="flex justify-between text-zinc-800 dark:text-slate-300">
                  <span className="text-zinc-500 dark:text-slate-500">Role:</span>
                  <span className="text-emerald-600 dark:text-emerald-300 font-semibold">Tenant Administrator (Full Control)</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyAllCredentials}
                leftIcon={copiedCredentials ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              >
                {copiedCredentials ? 'Copied All Info' : 'Copy All Credentials'}
              </Button>
              <Button variant="primary" size="sm" onClick={handleClose}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="p-3 bg-zinc-50 dark:bg-slate-800/80 border border-zinc-200 dark:border-slate-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-semibold text-zinc-800 dark:text-slate-200">
                    Target Organization Workspace
                  </label>
                  <span className="font-mono text-zinc-500 dark:text-slate-400 text-[11px]">
                    {tenant.domain || `${tenant.slug}.internal`}
                  </span>
                </div>

                {/* Organization Switcher Dropdown */}
                <select
                  value={tenant.id}
                  onChange={(e) => {
                    const matched = tenants.find((t) => t.id === e.target.value);
                    if (matched) {
                      setTargetTenantForAdminProvision(matched);
                    }
                  }}
                  className="w-full p-2 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 text-xs focus:outline-hidden focus:ring-1 focus:ring-purple-600 font-medium cursor-pointer"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.slug})
                    </option>
                  ))}
                </select>

                <div className="text-zinc-600 dark:text-slate-400 flex items-center justify-between text-[11px] font-mono bg-white dark:bg-slate-900 p-1.5 px-2 rounded border border-zinc-200 dark:border-slate-800">
                  <span>Tenant ID: <strong className="text-purple-600 dark:text-purple-400">{tenant.id}</strong></span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(tenant.id);
                      setCopiedTenantId(true);
                      setTimeout(() => setCopiedTenantId(false), 2000);
                    }}
                    className="text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
                  >
                    {copiedTenantId ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    {copiedTenantId ? 'Copied' : 'Copy ID'}
                  </button>
                </div>

                <div className="flex items-center gap-2 pt-1 border-t border-zinc-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('create');
                      setName('');
                      setEmail('');
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${mode === 'create'
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                        : 'text-zinc-500 hover:text-zinc-800 dark:text-slate-400'
                      }`}
                  >
                    + Add New Admin
                  </button>
                  <button
                    type="button"
                    onClick={handleFillOwnerCredentials}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${mode === 'reset'
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                        : 'text-zinc-500 hover:text-zinc-800 dark:text-slate-400'
                      }`}
                  >
                    Reset Primary Owner Admin
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-slate-500">
                This administrator will have full management rights over users, roles, projects, and settings within this tenant.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-700 dark:text-slate-300 font-medium mb-1">Admin Full Name</label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-slate-500" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="e.g. Sarah Connor"
                      className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-700 dark:text-slate-300 font-medium mb-1">Admin Email Address</label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-slate-500" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="admin@company.com"
                      className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-700 dark:text-slate-300 font-medium mb-1">Job Title</label>
                  <div className="relative">
                    <Briefcase className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-slate-500" />
                    <input
                      type="text"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="e.g. Head of Engineering"
                      className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-zinc-700 dark:text-slate-300 font-medium">Initial Password</label>
                    <button
                      type="button"
                      onClick={handleGeneratePassword}
                      className="text-[10px] text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-2.5 h-2.5" />
                      Generate
                    </button>
                  </div>
                  <div className="relative">
                    <KeyRound className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-slate-500" />
                    <input
                      type="text"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Password"
                      className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 font-mono text-xs placeholder:text-zinc-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-200 dark:border-slate-800">
                <Button type="button" variant="ghost" size="sm" onClick={handleClose}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isSubmitting}
                  leftIcon={<UserCheck className="w-3.5 h-3.5" />}
                >
                  {isSubmitting ? 'Provisioning...' : 'Provision Admin'}
                </Button>
              </div>
          </form>
        )}
      </div>
    </div>
  );
};
