'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUI } from '@/context/UIContext';
import { Shield, Mail, Lock, ArrowRight, Building, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';

export default function TenantAdminLoginPage() {
  const router = useRouter();
  const { login, isLoggedIn, currentUser, logout, tenants, activeTenant, setActiveTenant } = useUI();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const cleanEmail = email.trim();
      const success = await login(cleanEmail, password, 'TENANT_ADMIN');
      if (success) {
        window.location.href = '/';
      }
    } catch (err: any) {
      setError(err?.message || 'Invalid organization administrator credentials.');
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

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4 text-white shadow-lg shadow-emerald-600/30">
          <Shield className="w-7 h-7" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Organization Portal</h1>
        <p className="mt-1.5 text-xs text-slate-400">Workspace Administrator Sign In</p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 border border-slate-800 py-8 px-6 shadow-2xl rounded-xl sm:px-10">
          {isLoggedIn && (
            <div className="mb-5 p-3.5 bg-emerald-950/40 border border-emerald-800/60 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-xs text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Signed in as <strong className="text-white">{currentUser?.email}</strong></span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Button
                  variant="primary"
                  size="sm"
                  type="button"
                  onClick={() => { window.location.href = '/'; }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] py-1 px-2.5 h-7"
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
            <div className="mb-4 p-3 bg-red-950/60 border border-red-800 text-red-300 rounded-lg text-xs font-medium">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <Input
              label="Admin Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@system.com"
              leftIcon={<Mail className="w-4 h-4 text-slate-500" />}
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              leftIcon={<Lock className="w-4 h-4 text-slate-500" />}
              required
            />

            <Button
              variant="primary"
              type="submit"
              isLoading={isLoading}
              className="w-full justify-center bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 mt-2"
              leftIcon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In to Tenant Admin
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800 text-center space-y-2">
            <p className="text-xs text-slate-400">
              Regular team member or engineer?{' '}
              <Link
                href="/login"
                className="font-semibold text-indigo-400 hover:text-indigo-300 underline underline-offset-4 transition-colors"
              >
                Go to Employee Login →
              </Link>
            </p>
            <p className="text-xs text-slate-400">
              Platform Super Admin?{' '}
              <Link
                href="/super-admin"
                className="font-semibold text-amber-400 hover:text-amber-300 underline underline-offset-4 transition-colors"
              >
                Super Admin Console →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
