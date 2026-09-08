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
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/common/Button';

export default function EmployeeLoginPage() {
  const router = useRouter();
  const { login, isLoggedIn, currentUser, logout, tenants, activeTenant, setActiveTenant, addToast } = useUI();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const cleanEmail = email.trim();
      const success = await login(cleanEmail, password);
      if (success) {
        window.location.href = '/';
      }
    } catch (err: any) {
      setError(err?.message || 'Invalid email or password. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-800">
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <span>← Back to Overview</span>
        </Link>
      </div>

      {/* Header Branding */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300 text-xs font-medium mb-4">
          <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
          <span>Employee & Team Workspace</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Sign In to PulsePM
        </h1>
        <p className="mt-1.5 text-xs text-slate-400">
          Sign in with your organization work email to access your sprints, boards, and tasks.
        </p>
      </div>

      {/* Main Login Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-slate-900/80 border border-slate-800/90 py-8 px-6 sm:px-10 shadow-2xl rounded-2xl backdrop-blur-xl">
          {isLoggedIn && (
            <div className="mb-5 p-3.5 bg-indigo-950/40 border border-indigo-800/60 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-xs text-indigo-300">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Signed in as <strong className="text-white">{currentUser?.email}</strong></span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Button
                  variant="primary"
                  size="sm"
                  type="button"
                  onClick={() => { window.location.href = '/'; }}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] py-1 px-2.5 h-7"
                >
                  Continue to Workspace →
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  onClick={logout}
                  className="text-slate-400 hover:text-slate-200 text-[11px] py-1 px-2.5 h-7"
                >
                  Sign Out
                </Button>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3.5 bg-red-950/70 border border-red-800 text-red-300 rounded-xl text-xs font-medium flex items-start gap-2.5 animate-fadeIn">
              <span className="text-base leading-none">⚠️</span>
              <div className="flex-1">{error}</div>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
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
        </div>

        {/* Links to Tenant Admin & Super Admin */}
        <div className="mt-6 text-center space-y-2">
          <p className="text-xs text-slate-400">
            Organization Administrator?{' '}
            <Link
              href="/admin/login"
              className="font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-4 transition-colors"
            >
              Sign in to Tenant Admin Portal →
            </Link>
          </p>
          <p className="text-xs text-slate-400">
            Platform Operator or Super Administrator?{' '}
            <Link
              href="/super-admin"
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
