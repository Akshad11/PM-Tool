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
  Server,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/common/Button';

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const { login, isLoggedIn, authRole, currentUser, logout } = useUI();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already logged in as super admin
  if (isLoggedIn && authRole === 'SUPER_ADMIN') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-amber-500/30 p-8 rounded-2xl shadow-2xl shadow-amber-500/10 text-center space-y-6">
          <div className="w-16 h-16 bg-amber-500 rounded-2xl mx-auto flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/30">
            <Crown className="w-9 h-9" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-mono font-semibold mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              ROOT SESSION AUTHORIZED
            </div>
            <h2 className="text-xl font-bold text-white">Super Admin Connected</h2>
            <p className="text-xs text-slate-400 mt-1">
              Active session as <span className="font-semibold text-amber-300">{currentUser?.email}</span>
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
      const success = await login(email, password, 'SUPER_ADMIN');
      if (success) {
        router.push('/');
      }
    } catch (err: any) {
      setError(err?.message || 'Invalid Super Admin credentials. Platform root verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-800">
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <span>← Back to Overview</span>
        </Link>
      </div>

      {/* Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center mx-auto mb-4 text-slate-950 shadow-lg shadow-amber-500/25">
          <Crown className="w-7 h-7" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-mono font-semibold mb-3">
          <Shield className="w-3.5 h-3.5" />
          <span>RESTRICTED PLATFORM CONTROL</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Platform Operations
        </h1>
        <p className="mt-1.5 text-xs text-slate-400">
          Master control panel for multi-tenant cluster management, audit logs, and node provisioning.
        </p>
      </div>

      {/* Main Card */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 border border-amber-500/20 py-8 px-6 sm:px-10 shadow-2xl rounded-xl">
          {error && (
            <div className="mb-5 p-3.5 bg-red-950/70 border border-red-800 text-red-300 rounded-xl text-xs font-medium space-y-2">
              <div className="flex items-start gap-2.5">
                <span className="text-base leading-none">🚫</span>
                <div className="flex-1">{error}</div>
              </div>
              {(error.includes('Organization Portal') || error.includes('/admin/login')) && (
                <div className="pt-1">
                  <Link
                    href="/admin/login"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
                  >
                    <span>Click here to go to Tenant Admin Login (/admin/login) →</span>
                  </Link>
                </div>
              )}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Identity */}
            <div>
              <label className="block text-xs font-mono font-medium text-amber-400/90 mb-1.5">
                PLATFORM ROOT EMAIL
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="superadmin@system.com"
                  required
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              </div>
            </div>

            {/* Secret Key */}
            <div>
              <label className="block text-xs font-mono font-medium text-amber-400/90 mb-1.5">
                ROOT PASSPHRASE
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-10 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              variant="primary"
              type="submit"
              isLoading={isLoading}
              className="w-full justify-center bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 shadow-lg shadow-amber-500/20 mt-4 text-xs"
              leftIcon={<ArrowRight className="w-4 h-4" />}
            >
              Authenticate Root Session
            </Button>
          </form>

          {/* Quick preset for dev */}
          <div className="mt-5 pt-4 border-t border-slate-800 text-center space-y-2">
            <button
              type="button"
              onClick={() => {
                setEmail('superadmin@system.com');
                setPassword('Admin@123');
              }}
              className="text-[11px] font-mono text-amber-400/80 hover:text-amber-300 underline"
            >
              Autofill Root Credentials (Demo)
            </button>
            <p className="text-xs text-slate-400">
              Workspace tenant admin?{' '}
              <Link
                href="/admin/login"
                className="font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-4 transition-colors"
              >
                Tenant Admin Portal →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
