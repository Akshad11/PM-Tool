'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUI } from '@/context/UIContext';
import {
  Crown,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Shield,
  Activity,
  CheckCircle2,
  Terminal,
  Server,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/common/Button';

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const { login, isLoggedIn, authRole, currentUser, logout } = useUI();

  const [email, setEmail] = useState('superadmin@system.com');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already logged in as super admin
  if (isLoggedIn && authRole === 'SUPER_ADMIN') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-amber-500/30 p-8 rounded-2xl shadow-2xl shadow-amber-500/10 text-center space-y-6">
          <div className="w-16 h-16 bg-gradient-to-tr from-amber-500 to-amber-600 rounded-2xl mx-auto flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/30">
            <Crown className="w-9 h-9" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-mono font-semibold mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              ROOT SESSION AUTHORIZED
            </div>
            <h2 className="text-xl font-bold text-white">Super Admin Connected</h2>
            <p className="text-xs text-slate-400 mt-1">
              Active identity: <span className="font-semibold text-amber-400">{currentUser?.name || currentUser?.email}</span>
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-3">
            <Button
              variant="primary"
              onClick={() => router.push('/')}
              className="w-full justify-center bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 shadow-lg shadow-amber-500/20"
              leftIcon={<ArrowRight className="w-4 h-4" />}
            >
              Enter Platform Control Console
            </Button>
            <Button
              variant="secondary"
              onClick={logout}
              className="w-full justify-center text-slate-400 hover:text-slate-200"
            >
              Disconnect Root Session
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
      setError(err?.message || 'Invalid Super Admin credentials. Platform root verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillCredentials = () => {
    setEmail('superadmin@system.com');
    setPassword('Admin@123');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#050811] relative overflow-hidden flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background Matrix/Cyber Glows */}
      <div className="absolute top-[-10%] right-[10%] w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-15%] left-[10%] w-[550px] h-[550px] bg-orange-600/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10">
        <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-950 shadow-xl shadow-amber-500/25 ring-4 ring-amber-500/20">
          <Crown className="w-8 h-8" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-semibold mb-3">
          <Shield className="w-3.5 h-3.5" />
          <span>RESTRICTED PLATFORM CONTROL</span>
        </div>

        <h1 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl">
          Platform Operations
        </h1>
        <p className="mt-2 text-xs text-slate-400 font-medium">
          Master control panel for multi-tenant cluster management, audit logs, and node provisioning.
        </p>
      </div>

      {/* Main Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-slate-900/90 border border-amber-500/20 py-8 px-6 sm:px-10 shadow-2xl rounded-2xl backdrop-blur-xl">
          {error && (
            <div className="mb-5 p-3.5 bg-red-950/70 border border-red-800 text-red-300 rounded-xl text-xs font-medium flex items-start gap-2.5">
              <span className="text-base leading-none">🚫</span>
              <div className="flex-1">{error}</div>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Identity */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Super Administrator Identity</span>
                <span className="text-[10px] text-amber-400/80 font-mono">ROOT CLEARANCE</span>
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
                  placeholder="superadmin@system.com"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-lg pl-10 pr-3.5 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition-all font-mono"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Master Security Key</span>
                <span className="text-[10px] text-slate-500 font-mono">ENCRYPTED</span>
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
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-lg pl-10 pr-10 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition-all font-mono"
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

            {/* Diagnostics Metrics Badge */}
            <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-lg space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Server className="w-3 h-3 text-emerald-400" />
                  Cluster Gateway:
                </span>
                <span className="font-mono text-emerald-400 font-semibold">Active (0.0.0.0:5000)</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Zap className="w-3 h-3 text-amber-400" />
                  Security Policy:
                </span>
                <span className="font-mono text-amber-300">Multi-Tenant Isolation</span>
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <Button
                variant="primary"
                type="submit"
                isLoading={isLoading}
                className="w-full justify-center bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 shadow-lg shadow-amber-500/25 transition-all text-xs"
                leftIcon={<ArrowRight className="w-4 h-4 text-slate-950" />}
              >
                Authenticate Root Console
              </Button>
            </div>
          </form>

          {/* Seed Credentials Quick Fill */}
          <div className="mt-6 pt-5 border-t border-slate-800/80">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2.5">
              <Terminal className="w-3 h-3 text-amber-400" />
              Seeded Super Admin Credentials
            </div>

            <button
              type="button"
              onClick={handleFillCredentials}
              className="w-full p-2.5 bg-slate-950/70 hover:bg-slate-800/80 border border-amber-500/20 hover:border-amber-500/40 rounded-lg flex items-center justify-between text-left transition-all group"
            >
              <div>
                <div className="text-xs font-semibold text-amber-400 group-hover:text-amber-300">
                  superadmin@system.com
                </div>
                <div className="text-[10px] text-slate-400 font-mono">Password: Admin@123</div>
              </div>
              <span className="text-[10px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded">
                Auto-Fill
              </span>
            </button>
          </div>
        </div>

        {/* Link back to Employee Login */}
        <div className="mt-6 text-center">
          <p className="text-xs text-slate-400">
            Looking for regular employee portal?{' '}
            <Link
              href="/login"
              className="font-semibold text-indigo-400 hover:text-indigo-300 underline underline-offset-4 transition-colors"
            >
              Go to Employee Login →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
