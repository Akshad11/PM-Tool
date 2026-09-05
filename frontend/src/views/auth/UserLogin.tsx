import React, { useState } from 'react';
import Link from 'next/link';
import { useUI } from '@/context/UIContext';
import { Briefcase, Mail, Lock, ArrowRight, Eye, EyeOff, Building2, Sparkles, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/common/Button';

export const UserLogin: React.FC = () => {
  const { login, tenants, activeTenant, setActiveTenant } = useUI();
  const [email, setEmail] = useState('alex.rivera@acme.internal');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err?.message || 'Invalid credentials. Please verify your email and password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickFill = (demoEmail: string, demoTenantSlug?: string) => {
    setEmail(demoEmail);
    setPassword('Admin@123');
    setError(null);
    if (demoTenantSlug && tenants.length > 0) {
      const found = tenants.find((t) => t.slug === demoTenantSlug);
      if (found) setActiveTenant(found);
    }
  };

  return (
    <div className="min-h-screen bg-[#070a12] relative overflow-hidden flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="absolute top-[-15%] left-[20%] w-[550px] h-[550px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[15%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-5 shadow-sm">
          <Briefcase className="w-3.5 h-3.5" />
          <span>Employee & Team Workspace</span>
        </div>

        <h1 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
          PulsePM <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Portal</span>
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Sign in with your organization work email to access your sprints and tasks.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-slate-900/80 border border-slate-800/90 py-8 px-6 sm:px-10 shadow-2xl rounded-2xl backdrop-blur-xl">
          {error && (
            <div className="mb-5 p-3.5 bg-red-950/70 border border-red-800 text-red-300 rounded-xl text-xs font-medium flex items-start gap-2.5">
              <span className="text-base leading-none">⚠️</span>
              <div className="flex-1">{error}</div>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {tenants && tenants.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    Organization Workspace
                  </span>
                  <span className="text-[10px] text-slate-500">Tenant Node</span>
                </label>
                <select
                  value={activeTenant?.id}
                  onChange={(e) => {
                    const t = tenants.find((x) => x.id === e.target.value);
                    if (t) setActiveTenant(t);
                  }}
                  className="w-full bg-slate-950/70 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id} className="bg-slate-900 text-slate-200">
                      {t.name} ({t.slug})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Work Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.internal"
                  className="w-full bg-slate-950/70 border border-slate-800 rounded-lg pl-10 pr-3.5 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950/70 border border-slate-800 rounded-lg pl-10 pr-10 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                />
                <span className="text-[11px] text-slate-400">Remember workstation</span>
              </label>

              <div className="flex items-center gap-1 text-[11px] text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>SSO Ready</span>
              </div>
            </div>

            <div className="pt-2">
              <Button
                variant="primary"
                type="submit"
                isLoading={isLoading}
                className="w-full justify-center bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 shadow-lg shadow-indigo-600/25 transition-all"
                leftIcon={<ArrowRight className="w-4 h-4" />}
              >
                Sign In to Workspace
              </Button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800/80">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Demo Employee Profiles
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Password: Admin@123</span>
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => handleQuickFill('alex.rivera@acme.internal', 'acme-technologies')}
                className="w-full p-2.5 bg-slate-950/60 hover:bg-slate-800/70 border border-slate-800 rounded-lg flex items-center justify-between text-left transition-all group"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-200 group-hover:text-indigo-300">Alex Rivera</div>
                  <div className="text-[10px] text-slate-400">Lead Engineer • Acme Tech</div>
                </div>
                <span className="text-[10px] font-mono bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800/60">
                  Fill
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('sarah.chen@acme.internal', 'acme-technologies')}
                className="w-full p-2.5 bg-slate-950/60 hover:bg-slate-800/70 border border-slate-800 rounded-lg flex items-center justify-between text-left transition-all group"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-200 group-hover:text-indigo-300">Sarah Chen</div>
                  <div className="text-[10px] text-slate-400">Product Owner • Acme Tech</div>
                </div>
                <span className="text-[10px] font-mono bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800/60">
                  Fill
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-slate-400">
            Platform Operator or Super Administrator?{' '}
            <Link
              href="/super-login"
              className="font-semibold text-amber-400 hover:text-amber-300 underline underline-offset-4 transition-colors"
            >
              Access Super Admin Console →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
