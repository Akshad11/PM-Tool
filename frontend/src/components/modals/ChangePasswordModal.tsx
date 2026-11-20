import React, { useState, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import { Key, X, Eye, EyeOff, Sparkles, Copy, Check, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '../common/Button';

export const ChangePasswordModal: React.FC = () => {
  const {
    isChangePasswordOpen,
    setIsChangePasswordOpen,
    targetUserForPasswordChange,
    setTargetUserForPasswordChange,
    changeUserPassword,
  } = useUI();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successInfo, setSuccessInfo] = useState<{ email: string; password: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isChangePasswordOpen) {
      setPassword('');
      setShowPassword(false);
      setError('');
      setSuccessInfo(null);
      setCopied(false);
    }
  }, [isChangePasswordOpen, targetUserForPasswordChange]);

  if (!isChangePasswordOpen || !targetUserForPasswordChange) return null;

  const handleGeneratePassword = () => {
    const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*';
    let generated = 'User@';
    for (let i = 0; i < 8; i++) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    generated += '!1';
    setPassword(generated);
    setShowPassword(true);
    setError('');
  };

  const handleCopyPassword = () => {
    if (!successInfo?.password) return;
    navigator.clipboard.writeText(successInfo.password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Password is required');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      const res = await changeUserPassword(targetUserForPasswordChange.id, password.trim());
      setSuccessInfo({
        email: targetUserForPasswordChange.email,
        password: password.trim(),
      });
    } catch (err: any) {
      setError(err?.message || 'Failed to update member password');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsChangePasswordOpen(false);
    setTargetUserForPasswordChange(null);
    setSuccessInfo(null);
    setPassword('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-[8px] shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-98 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 flex items-center justify-center">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white">Change Member Password</h2>
              <p className="text-[11px] text-zinc-500 dark:text-slate-400">
                Updating credentials for <span className="font-semibold text-zinc-800 dark:text-slate-200">{targetUserForPasswordChange.name}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Success State */}
        {successInfo ? (
          <div className="space-y-4 py-1 text-xs">
            <div className="p-3 bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-lg space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Password Changed Successfully!</span>
              </div>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                The member can now log in immediately using their email (<span className="font-mono">{successInfo.email}</span>) and the new password below:
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-zinc-600 dark:text-slate-400 font-medium">New Password</label>
              <div className="flex items-center gap-2 p-2.5 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg">
                <span className="font-mono text-sm font-bold text-zinc-900 dark:text-white flex-1 select-all">
                  {successInfo.password}
                </span>
                <button
                  type="button"
                  onClick={handleCopyPassword}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-white dark:bg-slate-700 border border-zinc-200 dark:border-slate-600 hover:bg-zinc-100 dark:hover:bg-slate-600 text-zinc-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600 font-semibold">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="text-[11px] text-zinc-400 dark:text-slate-500 italic">
              Share this password with the member securely. It will not be shown again once you close this dialog.
            </p>

            <div className="flex items-center justify-end pt-3 border-t border-zinc-100 dark:border-slate-800">
              <Button type="button" variant="primary" size="sm" onClick={handleClose}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          /* Form State */
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {error && (
              <div className="p-2.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 rounded-md text-red-700 dark:text-red-300 flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-zinc-700 dark:text-slate-300 font-semibold">
                  New Password <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleGeneratePassword}
                  className="inline-flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-400 hover:underline font-medium cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Generate Strong</span>
                </button>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter new password (min. 6 chars)"
                  className="w-full pl-3 pr-10 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-300 dark:border-slate-700 rounded-[5px] text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-slate-500 focus:outline-none focus:border-zinc-900 dark:focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-zinc-400 dark:text-slate-500">
                Minimum 6 characters. The member can use this password on their next sign-in.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-slate-800">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSubmitting || !password.trim()}
                leftIcon={isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : undefined}
                className="bg-amber-600 hover:bg-amber-500 text-white font-medium"
              >
                {isSubmitting ? 'Updating...' : 'Set New Password'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
