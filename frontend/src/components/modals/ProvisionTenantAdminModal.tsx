import React, { useState, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import { Shield, X, UserCheck, KeyRound, Mail, User, Briefcase, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Button } from '../common/Button';

export const ProvisionTenantAdminModal: React.FC = () => {
  const {
    isProvisionAdminOpen,
    setIsProvisionAdminOpen,
    targetTenantForAdminProvision,
    setTargetTenantForAdminProvision,
    provisionTenantAdmin,
    addToast,
  } = useUI();

  const tenant = targetTenantForAdminProvision;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [jobTitle, setJobTitle] = useState('Workspace Administrator');
  const [password, setPassword] = useState('Admin@123');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [provisionSuccessInfo, setProvisionSuccessInfo] = useState<{ email: string; password: string } | null>(null);

  useEffect(() => {
    if (tenant) {
      const timer = setTimeout(() => {
        setName(tenant.ownerName || 'Admin User');
        setEmail(tenant.ownerEmail || `admin@${tenant.slug}.internal`);
        setJobTitle('Workspace Administrator');
        setPassword('Admin@123');
        setProvisionSuccessInfo(null);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [tenant]);

  if (!isProvisionAdminOpen || !tenant) return null;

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
        description: `Administrator access generated for ${tenant.name}.`,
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 sm:p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>Provision Tenant Administrator</span>
                <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-slate-800 text-blue-300 border border-slate-700">
                  {tenant.name}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Grant or configure root administrative workspace authority for this tenant
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {provisionSuccessInfo ? (
          <div className="space-y-4 py-2">
            <div className="p-4 bg-emerald-950/40 border border-emerald-800/80 rounded-xl space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                <CheckCircle2 className="w-4 h-4" />
                <span>Tenant Administrator Ready</span>
              </div>
              <p className="text-xs text-slate-300">
                The administrative credentials for <strong className="text-white">{tenant.name}</strong> have been configured:
              </p>
              <div className="bg-slate-900/90 rounded-lg p-3 space-y-1.5 font-mono text-xs border border-slate-800">
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-500">Email:</span>
                  <span className="text-blue-300 font-semibold">{provisionSuccessInfo.email}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-500">Password:</span>
                  <span className="text-amber-300 font-semibold">{provisionSuccessInfo.password}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-500">Role:</span>
                  <span className="text-emerald-300 font-semibold">Tenant Administrator (Full Control)</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="primary" size="sm" onClick={handleClose}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="p-3 bg-slate-850/80 border border-slate-800 rounded-xl space-y-1">
              <div className="text-slate-300 font-medium flex items-center justify-between text-xs">
                <span>Target Organization</span>
                <span className="font-mono text-slate-400">{tenant.domain || `${tenant.slug}.internal`}</span>
              </div>
              <p className="text-[11px] text-slate-500">
                This administrator will have full management rights over users, roles, projects, and settings within this tenant.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Admin Full Name</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Sarah Connor"
                    className="w-full pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Admin Email Address</label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="admin@company.com"
                    className="w-full pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Job Title</label>
                <div className="relative">
                  <Briefcase className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Head of Engineering"
                    className="w-full pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-300 font-medium">Initial Password</label>
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-2.5 h-2.5" />
                    Generate
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Password"
                    className="w-full pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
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
