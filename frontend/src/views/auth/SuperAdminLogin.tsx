import React, { useState } from 'react';
import Link from 'next/link';
import { useUI } from '@/context/UIContext';
import { Crown, Mail, Lock, KeyRound } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';

export const SuperAdminLogin: React.FC = () => {
  const { login } = useUI();
  const [email, setEmail] = useState('superadmin@system.com');
  const [password, setPassword] = useState('Admin@123');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err?.message || 'Invalid Super Admin credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center mx-auto mb-4 text-slate-950 shadow-lg shadow-amber-500/30">
          <Crown className="w-7 h-7" />
        </div>
        <h2 className="text-3xl font-extrabold text-white">Platform Control Console</h2>
        <p className="mt-2 text-sm text-amber-400/80 font-medium">Multi-tenant Super Admin Operations</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 border border-amber-500/20 py-8 px-4 shadow-2xl rounded-xl sm:px-10">
          {error && (
            <div className="mb-4 p-3 bg-red-950/60 border border-red-800 text-red-300 rounded-lg text-xs font-medium">
              {error}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              label="Super Admin Identity"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="superadmin@system.com"
              leftIcon={<Mail className="w-4 h-4 text-slate-500" />}
              required
            />
            <Input
              label="Master Password"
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
              className="w-full justify-center bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
              leftIcon={<KeyRound className="w-4 h-4" />}
            >
              Enter Platform Console
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800 text-center">
            <p className="text-xs text-slate-400">
              Employee or workspace member?{' '}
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
    </div>
  );
};
