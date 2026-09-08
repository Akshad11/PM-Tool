import React from 'react';
import { RolePermission } from '@/types';
import { Check, X } from 'lucide-react';

interface PermissionMatrixProps {
  permissions: RolePermission[];
  editable?: boolean;
  onChange?: (permissions: RolePermission[]) => void;
}

export const PermissionMatrix: React.FC<PermissionMatrixProps> = ({
  permissions,
  editable = false,
  onChange,
}) => {
  const handleToggle = (module: string, action: 'read' | 'create' | 'update' | 'delete') => {
    if (!editable || !onChange) return;
    const updated = permissions.map((p) => {
      if (p.module === module) {
        return { ...p, [action]: !p[action] };
      }
      return p;
    });
    onChange(updated);
  };

  const handleSelectAll = () => {
    if (!editable || !onChange) return;
    const updated = permissions.map((p) => ({
      ...p,
      read: true,
      create: true,
      update: true,
      delete: true,
    }));
    onChange(updated);
  };

  const handleClearAll = () => {
    if (!editable || !onChange) return;
    const updated = permissions.map((p) => ({
      ...p,
      read: false,
      create: false,
      update: false,
      delete: false,
    }));
    onChange(updated);
  };

  return (
    <div className="space-y-2.5">
      {editable && (
        <div className="flex items-center justify-between pb-1 text-xs">
          <span className="text-zinc-500 dark:text-slate-400 font-medium">Configure resource capabilities:</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-zinc-700 dark:text-slate-300 hover:text-zinc-900 dark:hover:text-white hover:underline font-medium cursor-pointer"
            >
              Select all
            </button>
            <span className="text-zinc-300 dark:text-slate-600">·</span>
            <button
              type="button"
              onClick={handleClearAll}
              className="text-zinc-500 dark:text-slate-400 hover:text-zinc-800 dark:hover:text-slate-200 hover:underline cursor-pointer"
            >
              Clear all
            </button>
          </div>
        </div>
      )}

      <div className="border border-zinc-200 dark:border-slate-800 rounded-[6px] overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[500px]">
            <thead>
              <tr className="bg-zinc-50/80 dark:bg-slate-800/80 border-b border-zinc-200 dark:border-slate-800 text-zinc-600 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3.5 w-1/3">Resource / Module</th>
                <th className="py-2.5 px-3 text-center w-1/6">Read</th>
                <th className="py-2.5 px-3 text-center w-1/6">Create</th>
                <th className="py-2.5 px-3 text-center w-1/6">Update</th>
                <th className="py-2.5 px-3 text-center w-1/6">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-slate-800/70">
              {permissions.map((perm) => (
                <tr key={perm.module} className="hover:bg-zinc-50/50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-2 px-3.5 font-medium text-zinc-900 dark:text-slate-200 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 dark:bg-slate-600" />
                    <span>{perm.module}</span>
                  </td>

                  {/* Read */}
                  <td className="py-2 px-3 text-center">
                    {editable ? (
                      <input
                        type="checkbox"
                        checked={perm.read}
                        onChange={() => handleToggle(perm.module, 'read')}
                        className="rounded border-zinc-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer w-3.5 h-3.5 bg-white dark:bg-slate-800"
                      />
                    ) : perm.read ? (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-zinc-50 dark:bg-slate-800 text-zinc-400 dark:text-slate-500">
                        <X className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </td>

                  {/* Create */}
                  <td className="py-2 px-3 text-center">
                    {editable ? (
                      <input
                        type="checkbox"
                        checked={perm.create}
                        onChange={() => handleToggle(perm.module, 'create')}
                        className="rounded border-zinc-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer w-3.5 h-3.5 bg-white dark:bg-slate-800"
                      />
                    ) : perm.create ? (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-zinc-50 dark:bg-slate-800 text-zinc-400 dark:text-slate-500">
                        <X className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </td>

                  {/* Update */}
                  <td className="py-2 px-3 text-center">
                    {editable ? (
                      <input
                        type="checkbox"
                        checked={perm.update}
                        onChange={() => handleToggle(perm.module, 'update')}
                        className="rounded border-zinc-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer w-3.5 h-3.5 bg-white dark:bg-slate-800"
                      />
                    ) : perm.update ? (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-zinc-50 dark:bg-slate-800 text-zinc-400 dark:text-slate-500">
                        <X className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </td>

                  {/* Delete */}
                  <td className="py-2 px-3 text-center">
                    {editable ? (
                      <input
                        type="checkbox"
                        checked={perm.delete}
                        onChange={() => handleToggle(perm.module, 'delete')}
                        className="rounded border-zinc-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer w-3.5 h-3.5 bg-white dark:bg-slate-800"
                      />
                    ) : perm.delete ? (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-zinc-50 dark:bg-slate-800 text-zinc-400 dark:text-slate-500">
                        <X className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
