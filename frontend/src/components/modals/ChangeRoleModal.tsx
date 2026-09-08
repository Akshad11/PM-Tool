import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { Shield, X, Check } from 'lucide-react';
import { Button } from '../common/Button';
import { RoleBadge } from '../common/RoleBadge';

export const ChangeRoleModal: React.FC = () => {
  const {
    isChangeRoleOpen,
    setIsChangeRoleOpen,
    targetUserForRoleChange,
    roles,
    changeUserRole,
  } = useUI();

  const [selectedRole, setSelectedRole] = useState(
    targetUserForRoleChange?.role || roles[0]?.name || 'Developer'
  );

  if (!isChangeRoleOpen || !targetUserForRoleChange) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    changeUserRole(targetUserForRoleChange.id, selectedRole);
    setIsChangeRoleOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-[8px] shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-98 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white">Change Member Role</h2>
              <p className="text-[11px] text-zinc-500 dark:text-slate-400">
                Updating access for <span className="font-semibold text-zinc-800 dark:text-slate-200">{targetUserForRoleChange.name}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsChangeRoleOpen(false)}
            className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-2">
            <label className="block text-zinc-700 dark:text-slate-300 font-semibold">Select New Role</label>
            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {roles.map((role) => (
                <label
                  key={role.id}
                  className={`flex items-start justify-between p-2.5 rounded-[5px] border transition-colors cursor-pointer ${
                    selectedRole === role.name
                      ? 'border-zinc-900 dark:border-purple-500 bg-zinc-50 dark:bg-slate-800/80 shadow-2xs'
                      : 'border-zinc-200 dark:border-slate-800 hover:bg-zinc-50/50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <input
                      type="radio"
                      name="role"
                      value={role.name}
                      checked={selectedRole === role.name}
                      onChange={() => setSelectedRole(role.name)}
                      className="mt-0.5 text-zinc-900 dark:text-purple-500 focus:ring-zinc-900 dark:focus:ring-purple-500 bg-white dark:bg-slate-700 border-zinc-300 dark:border-slate-600"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-zinc-900 dark:text-white">{role.name}</span>
                        <RoleBadge role={role.name} isSystem={role.isSystem} />
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-slate-400 mt-0.5">{role.description}</p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-slate-800">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsChangeRoleOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Role Assignment
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
