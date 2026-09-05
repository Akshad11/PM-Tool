import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { Layers, Mail, Lock, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';

export const UserLogin: React.FC = () => {
  const { login, navigateTo, addToast } = useUI();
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
      setError(err?.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4 text-white shadow-lg shadow-indigo-600/30">
          <Layers className="w-7 h-7" />
        </div>
        <h2 className="text-3xl font-extrabold text-white">PulsePM Workspace</h2>
        <p className="mt-2 text-sm text-slate-400">Sign in to platform control console</p>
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
              label="Work Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="superadmin@system.com"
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
              className="w-full justify-center bg-indigo-600 hover:bg-indigo-500"
              leftIcon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In
            </Button>
          </form>

          {/* Seed Account Helper */}
          <div className="mt-6 pt-5 border-t border-slate-800 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center mb-2">
              Seeded Super Admin Credentials
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('superadmin@system.com');
                setPassword('Admin@123');
              }}
              className="w-full p-2.5 bg-slate-800/80 hover:bg-slate-800 text-left rounded-lg border border-purple-900/50 flex items-center justify-between text-slate-200 transition-colors"
            >
              <div>
                <span className="font-semibold text-purple-400">Super Admin</span>
                <span className="text-[10px] text-slate-400 ml-2">superadmin@system.com</span>
              </div>
              <span className="text-[10px] font-mono bg-purple-950 text-purple-300 px-1.5 py-0.5 rounded">Fill</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
