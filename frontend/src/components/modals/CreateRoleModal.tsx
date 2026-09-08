import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { RolePermission } from '@/types';
import { Shield, X } from 'lucide-react';
import { Button } from '../common/Button';
import { PermissionMatrix } from '../common/PermissionMatrix';

const defaultCustomPermissions: RolePermission[] = [
  { module: 'Users', create: false, read: true, update: false, delete: false },
  { module: 'Projects', create: false, read: true, update: false, delete: false },
  { module: 'Issues', create: true, read: true, update: true, delete: false },
  { module: 'Sprints', create: false, read: true, update: false, delete: false },
  { module: 'Teams', create: false, read: true, update: false, delete: false },
  { module: 'Reports', create: false, read: true, update: false, delete: false },
  { module: 'Settings', create: false, read: false, update: false, delete: false },
];

export const CreateRoleModal: React.FC = () => {
  const { isCreateRoleOpen, setIsCreateRoleOpen, createRole } = useUI();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [permissions, setPermissions] = useState<RolePermission[]>(defaultCustomPermissions);

  if (!isCreateRoleOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    createRole({
      name: name.trim(),
      description: description.trim() || 'Custom organization role with granular resource permissions.',
      permissions,
    });

    setName('');
    setDescription('');
    setPermissions(defaultCustomPermissions);
    setIsCreateRoleOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-[8px] shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-98 duration-150 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white">Create Custom Access Role</h2>
              <p className="text-[11px] text-zinc-500 dark:text-slate-400">Define custom capabilities across resources</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateRoleOpen(false)}
            className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Role Title</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="e.g. Release Manager or QA Specialist"
                className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-slate-800 border border-zinc-300 dark:border-slate-700 rounded-[5px] text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-slate-500 focus:outline-none focus:border-zinc-900 dark:focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Authorizes deployment tagging and release candidate tracking"
                className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-slate-800 border border-zinc-300 dark:border-slate-700 rounded-[5px] text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-slate-500 focus:outline-none focus:border-zinc-900 dark:focus:border-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-2">Resource Permission Matrix</label>
            <PermissionMatrix
              permissions={permissions}
              editable={true}
              onChange={setPermissions}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-slate-800">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsCreateRoleOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Create Role
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
