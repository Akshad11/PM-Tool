import React, { useState, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import { RolePermission } from '@/types';
import {
  ArrowLeft,
  Shield,
  Lock,
  Users2,
  Trash2,
  Save,
  CheckCircle2,
  Copy,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { RoleBadge } from '@/components/common/RoleBadge';
import { PermissionMatrix } from '@/components/common/PermissionMatrix';

export const TenantRoleDetailPage: React.FC = () => {
  const {
    selectedRoleForDetail,
    navigateTo,
    updateRole,
    deleteRole,
    createRole,
    users,
    showConfirmation,
    addToast,
  } = useUI();

  const role = selectedRoleForDetail;

  const [name, setName] = useState(role?.name || '');
  const [description, setDescription] = useState(role?.description || '');
  const [permissions, setPermissions] = useState<RolePermission[]>(role?.permissions || []);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (selectedRoleForDetail) {
      setName(selectedRoleForDetail.name || '');
      setDescription(selectedRoleForDetail.description || '');
      setPermissions(selectedRoleForDetail.permissions || []);
    }
  }, [selectedRoleForDetail]);

  if (!role) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-xs text-zinc-500">No role selected.</p>
        <Button variant="secondary" size="sm" onClick={() => navigateTo('tenant-admin-roles')}>
          Back to Roles
        </Button>
      </div>
    );
  }

  const assignedUsers = users.filter((u) => u.role === role.name);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    try {
      setIsSaving(true);
      await updateRole(role.id, {
        name,
        description,
        permissions,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (assignedUsers.length > 0) {
      addToast(
        `Cannot delete role "${role.name}" because ${assignedUsers.length} active member(s) are currently assigned to it. Please reassign them to another role first.`,
        'error'
      );
      return;
    }

    showConfirmation({
      title: `Delete Custom Role "${role.name}"?`,
      description: `This role will be permanently removed from this workspace.`,
      confirmLabel: 'Delete Role',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deleteRole(role.id);
          navigateTo('tenant-admin-roles');
        } catch (_) {}
      },
    });
  };

  const handleCloneRole = async () => {
    const cloned = await createRole({
      name: `${role.name} (Custom Copy)`,
      description: `Customized policy cloned from ${role.name}.`,
      permissions: JSON.parse(JSON.stringify(permissions)),
    });
    if (cloned?.name) {
      addToast(`Cloned role to "${cloned.name}"`, 'success');
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-100">
      {/* Back button */}
      <div>
        <button
          type="button"
          onClick={() => navigateTo('tenant-admin-roles')}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-white transition-colors font-medium cursor-pointer mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Roles</span>
        </button>

        {/* Top Header Card */}
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-[6px] p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-zinc-900 dark:bg-purple-600 text-white font-bold flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-bold text-zinc-900 dark:text-white">{role.name}</h1>
                <RoleBadge role={role.name} isSystem={role.isSystem} />
                <span className="text-xs text-zinc-500 dark:text-slate-400 font-mono">
                  {assignedUsers.length} assigned member{assignedUsers.length !== 1 ? 's' : ''}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-slate-400 mt-1">{role.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCloneRole}
              leftIcon={<Copy className="w-3.5 h-3.5" />}
            >
              Clone to Custom Role
            </Button>

            {!role.isSystem && (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                leftIcon={<Trash2 className="w-3.5 h-3.5" />}
              >
                Delete Role
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Two Column Layout: Permissions Matrix & Assigned Members */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Editable / Configurable Permissions */}
        <div className="lg:col-span-2 space-y-4">
          <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-[6px] p-5 shadow-2xs space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-zinc-500 dark:text-slate-400" />
                <h2 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                  Role Identity & Description
                </h2>
              </div>
              {role.isSystem && (
                <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-2 py-0.5 rounded">
                  System Role (Permissions Read-Only)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Role Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={role.isSystem}
                  className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-slate-800 border border-zinc-300 dark:border-slate-700 rounded-[5px] text-zinc-900 dark:text-white disabled:opacity-60 focus:outline-none focus:border-zinc-900 dark:focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={role.isSystem}
                  className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-slate-800 border border-zinc-300 dark:border-slate-700 rounded-[5px] text-zinc-900 dark:text-white disabled:opacity-60 focus:outline-none focus:border-zinc-900 dark:focus:border-purple-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-zinc-900 dark:text-white">Module Access Control Matrix</h3>
                {!role.isSystem && (
                  <span className="text-[11px] text-zinc-500 dark:text-slate-400 font-medium">Click checkboxes to toggle privileges</span>
                )}
              </div>
              <PermissionMatrix
                permissions={permissions}
                onChange={setPermissions}
                editable={!role.isSystem}
              />
            </div>

            {!role.isSystem && (
              <div className="flex items-center justify-end pt-3 border-t border-zinc-100 dark:border-slate-800">
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isSaving}
                  leftIcon={isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                >
                  {isSaving ? 'Saving Policy...' : 'Save Policy Matrix'}
                </Button>
              </div>
            )}
          </form>
        </div>

        {/* Right Col: Assigned Members */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-[6px] p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Users2 className="w-4 h-4 text-zinc-500 dark:text-slate-400" />
                <h2 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                  Assigned Workspace Members ({assignedUsers.length})
                </h2>
              </div>
            </div>

            {assignedUsers.length === 0 ? (
                <div className="p-4 text-center text-xs text-zinc-500 dark:text-slate-400 bg-zinc-50 dark:bg-slate-800/60 border border-zinc-200/60 dark:border-slate-800 rounded">
                  No active members assigned to this role.
                </div>
                ) : (
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                  {assignedUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between p-2.5 bg-zinc-50 dark:bg-slate-800/60 border border-zinc-200/80 dark:border-slate-700/80 rounded-[5px] text-xs hover:border-zinc-300 dark:hover:border-slate-600 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-zinc-900 dark:bg-purple-600 text-white font-semibold text-[10px] flex items-center justify-center shrink-0">
                          {u.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-zinc-900 dark:text-white truncate">{u.name}</p>
                          <p className="text-[11px] text-zinc-500 dark:text-slate-400 truncate">{u.email}</p>
                        </div>
                      </div>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    </div>
                  ))}
                </div>
            )}
              </div>
        </div>
        </div>
      </div>
      );
};
