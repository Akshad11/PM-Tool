import React, { useState } from 'react';
import Link from 'next/link';
import { useUI } from '@/context/UIContext';
import { Shield, Mail, Lock, ArrowRight, Building } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';

export const TenantAdminLogin: React.FC = () => {
  const { login, navigateTo, addToast } = useUI();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await login(email.trim(), password, 'TENANT_ADMIN');
    } catch (err: any) {
      setError(err?.message || 'Invalid administrator credentials');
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
        <h2 className="text-3xl font-extrabold text-white">Tenant Portal</h2>
        <p className="mt-2 text-sm text-slate-400">Organization Administrator Sign In</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 border border-slate-800 py-8 px-4 shadow-2xl rounded-xl sm:px-10">
          {error && (
            <div className="mb-4 p-3 bg-red-950/60 border border-red-800 text-red-300 rounded-lg text-xs font-medium">
              {error}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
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
              className="w-full justify-center bg-emerald-600 hover:bg-emerald-500"
              leftIcon={<ArrowRight className="w-4 h-4" />}
            >
              Access Tenant Dashboard
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800 text-center space-y-2">
            <p className="text-xs text-slate-400">
              Regular team member or employee?{' '}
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
};
