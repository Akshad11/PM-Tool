'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUI } from '@/context/UIContext';
import {
  Briefcase,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Building2,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/common/Button';

export default function EmployeeLoginPage() {
  const router = useRouter();
  const { login, isLoggedIn, currentUser, logout, tenants, activeTenant, setActiveTenant, addToast } = useUI();

  const [email, setEmail] = useState('alex.rivera@acme.internal');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // If already logged in
  if (isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#070a12] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900/90 border border-slate-800 p-8 rounded-2xl shadow-2xl backdrop-blur-xl text-center space-y-6">
          <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-2xl mx-auto flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Active Session Detected</h2>
            <p className="text-xs text-slate-400 mt-1">
              You are currently signed in as <span className="font-semibold text-indigo-400">{currentUser?.name || currentUser?.email}</span>
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-3">
            <Button
              variant="primary"
              onClick={() => router.push('/')}
              className="w-full justify-center bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5"
              leftIcon={<ArrowRight className="w-4 h-4" />}
            >
              Continue to Workspace Dashboard
            </Button>
            <Button
              variant="secondary"
              onClick={logout}
              className="w-full justify-center text-slate-400 hover:text-slate-200"
            >
              Sign Out / Switch Account
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const success = await login(email, password);
      if (success) {
        router.push('/');
      }
    } catch (err: any) {
      setError(err?.message || 'Invalid email or password. Please verify your credentials.');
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
      {/* Dynamic Background Glows */}
      <div className="absolute top-[-15%] left-[20%] w-[550px] h-[550px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[15%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Header Branding */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-5 shadow-sm">
          <Briefcase className="w-3.5 h-3.5" />
          <span>Employee & Team Workspace</span>
        </div>

        <h1 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
          Welcome to <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">PulsePM</span>
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Sign in with your organization work email to access your sprints, boards, and tasks.
        </p>
      </div>

      {/* Main Login Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-slate-900/80 border border-slate-800/90 py-8 px-6 sm:px-10 shadow-2xl rounded-2xl backdrop-blur-xl">
          {error && (
            <div className="mb-5 p-3.5 bg-red-950/70 border border-red-800 text-red-300 rounded-xl text-xs font-medium flex items-start gap-2.5 animate-fadeIn">
              <span className="text-base leading-none">⚠️</span>
              <div className="flex-1">{error}</div>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Organization Selector */}
            {tenants && tenants.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    Organization Workspace
                  </span>
                  <span className="text-[10px] text-slate-500">Tenant Node</span>
                </label>
                <div className="relative">
                  <select
                    value={activeTenant?.id}
                    onChange={(e) => {
                      const t = tenants.find((x) => x.id === e.target.value);
                      if (t) setActiveTenant(t);
                    }}
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                  >
                    {tenants.map((t) => (
                      <option key={t.id} value={t.id} className="bg-slate-900 text-slate-200">
                        {t.name} ({t.slug})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            )}

            {/* Work Email */}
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

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(true)}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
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

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                />
                <span className="text-[11px] text-slate-400">Remember this workstation</span>
              </label>

              <div className="flex items-center gap-1 text-[11px] text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>SSO Ready</span>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <Button
                variant="primary"
                type="submit"
                isLoading={isLoading}
                className="w-full justify-center bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-medium py-2.5 shadow-lg shadow-indigo-600/25 transition-all"
                leftIcon={<ArrowRight className="w-4 h-4" />}
              >
                Sign In to Workspace
              </Button>
            </div>
          </form>

          {/* Quick Demo Employee Profiles */}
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

        {/* Link to Super Admin Console */}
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

      {/* Help / Password Reset Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="max-w-sm w-full bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-white">Employee Password Assistance</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Employee passwords are automatically managed by your organization administrator.
              Please reach out to your team lead or Super Admin at{' '}
              <span className="text-indigo-400 font-mono font-medium">superadmin@system.com</span> to request a credentials reset.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowHelpModal(false)}
              className="w-full justify-center bg-indigo-600 hover:bg-indigo-500 text-xs"
            >
              Understood
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
