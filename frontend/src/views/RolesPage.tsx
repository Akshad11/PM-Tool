import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { Shield, Lock, Check, X, Users } from 'lucide-react';
import { Button } from '@/components/common/Button';

export const RolesPage: React.FC = () => {
  const { roles, users } = useUI();
  const [selectedRoleId, setSelectedRoleId] = useState<string>(roles[0]?.id || 'role-admin');

  const activeRole = roles.find((r) => r.id === selectedRoleId) || roles[0];
  const assignedUsers = users.filter((u) => u.role === activeRole?.name);

  const modules = [
    { key: 'Issues', label: 'Issues & Tasks' },
    { key: 'Projects', label: 'Projects & Workspaces' },
    { key: 'Sprints', label: 'Sprints & Planning' },
    { key: 'Users', label: 'User & Team Management' },
    { key: 'Settings', label: 'Workspace Settings' },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-100">
      <div className="border-b border-zinc-200 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
            <Shield className="w-5 h-5 text-zinc-700" />
            <span>Roles & Permissions</span>
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Read-only overview of workspace roles and module level privileges.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Role List */}
        <div className="space-y-2">
          <h2 className="text-xs font-bold text-zinc-700 uppercase tracking-wider px-1">Workspace Roles</h2>
          <div className="bg-white border border-zinc-200 rounded-[6px] p-1.5 shadow-2xs space-y-1">
            {roles.map((role) => {
              const count = users.filter((u) => u.role === role.name).length;
              const isSelected = role.id === activeRole?.id;

              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`w-full text-left p-2.5 rounded-[5px] transition-colors cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-zinc-900 text-white shadow-xs font-semibold'
                      : 'text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-xs truncate flex items-center gap-1.5">
                      <span>{role.name}</span>
                      {role.isSystem && (
                        <span
                          className={`text-[9px] px-1 py-0.2 rounded font-mono ${
                            isSelected ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-500'
                          }`}
                        >
                          SYS
                        </span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded font-mono shrink-0 ${
                      isSelected ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-100 text-zinc-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Permission Overview */}
        {activeRole && (
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white border border-zinc-200 rounded-[6px] p-5 shadow-2xs space-y-4">
              <div className="flex items-start justify-between gap-4 border-b border-zinc-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-zinc-900">{activeRole.name}</h2>
                    {activeRole.isSystem && (
                      <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded font-mono">
                        System Default
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 mt-1">{activeRole.description}</p>
                </div>
              </div>

              {/* Permission Table */}
              <div className="overflow-x-auto border border-zinc-200 rounded-[5px]">
                <table className="w-full text-left text-xs border-collapse min-w-[450px]">
                  <thead>
                    <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-600 font-semibold uppercase tracking-wider text-[10px]">
                      <th className="py-2.5 px-4">Module</th>
                      <th className="py-2.5 px-4 text-center">Read</th>
                      <th className="py-2.5 px-4 text-center">Create</th>
                      <th className="py-2.5 px-4 text-center">Update</th>
                      <th className="py-2.5 px-4 text-center">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {modules.map((mod) => {
                      const perm = activeRole.permissions.find((p) => p.module === mod.key);
                      return (
                        <tr key={mod.key} className="hover:bg-zinc-50/60 transition-colors">
                          <td className="py-3 px-4 font-medium text-zinc-900">{mod.label}</td>
                          <td className="py-3 px-4 text-center">
                            {perm?.read ? (
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-50 text-emerald-700">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-zinc-100 text-zinc-400">
                                <X className="w-3 h-3" />
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {perm?.create ? (
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-50 text-emerald-700">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-zinc-100 text-zinc-400">
                                <X className="w-3 h-3" />
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {perm?.update ? (
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-50 text-emerald-700">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-zinc-100 text-zinc-400">
                                <X className="w-3 h-3" />
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {perm?.delete ? (
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-50 text-emerald-700">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-zinc-100 text-zinc-400">
                                <X className="w-3 h-3" />
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Assigned Members */}
              <div className="pt-3 border-t border-zinc-100 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
                  <Users className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Assigned Members ({assignedUsers.length})</span>
                </div>
                {assignedUsers.length === 0 ? (
                  <p className="text-xs text-zinc-400 italic">No users currently hold this role.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {assignedUsers.map((u) => (
                      <span
                        key={u.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-zinc-50 border border-zinc-200 rounded-full text-xs text-zinc-800"
                      >
                        <span className="w-4 h-4 rounded-full bg-zinc-900 text-white font-mono text-[9px] font-bold flex items-center justify-center">
                          {u.initials}
                        </span>
                        <span>{u.name}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
