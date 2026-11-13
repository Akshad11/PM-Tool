import React, { useState, useMemo, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import {
  ShieldCheck,
  Plus,
  Search,
  Building2,
  RefreshCw,
  Sliders,
  Check,
  CheckCircle2,
  Copy,
  FolderGit2,
  Layers,
  ArrowRightLeft,
  X,
  Lock,
  Sparkles,
  Info,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { GlobalSeedRole } from '@/types';

export const GlobalRolesPermissionsPage: React.FC = () => {
  const {
    seedRoles,
    platformPermissions,
    fetchSeedRolesAndPermissions,
    updateSeedRole,
    createSeedRole,
    syncSeedRolesToTenant,
    tenants,
  } = useUI();

  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [searchPermQuery, setSearchPermQuery] = useState('');
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Sync to tenant modal state
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [syncTargetTenantId, setSyncTargetTenantId] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState(false);

  // Create Seed Role modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newRolePerms, setNewRolePerms] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  // Active role permissions draft
  const [rolePermissionsDraft, setRolePermissionsDraft] = useState<string[]>([]);

  useEffect(() => {
    fetchSeedRolesAndPermissions();
  }, []);

  // When seedRoles load or change, default select first role if not set
  useEffect(() => {
    if (seedRoles.length > 0) {
      const active = seedRoles.find((r) => r.id === selectedRoleId) || seedRoles[0];
      if (active && (!selectedRoleId || active.id !== selectedRoleId)) {
        setSelectedRoleId(active.id);
        setRolePermissionsDraft(active.permissions || []);
      }
    }
  }, [seedRoles, selectedRoleId]);

  const activeRole = useMemo(() => {
    return seedRoles.find((r) => r.id === selectedRoleId) || seedRoles[0];
  }, [seedRoles, selectedRoleId]);

  const handleSelectRole = (role: GlobalSeedRole) => {
    setSelectedRoleId(role.id);
    setRolePermissionsDraft(role.permissions || []);
  };

  const handleTogglePermission = (code: string) => {
    setRolePermissionsDraft((prev) =>
      prev.includes(code) ? prev.filter((p) => p !== code) : [...prev, code]
    );
  };

  const handleToggleAllInModule = (moduleName: string, codes: string[]) => {
    const allChecked = codes.every((c) => rolePermissionsDraft.includes(c));
    if (allChecked) {
      setRolePermissionsDraft((prev) => prev.filter((c) => !codes.includes(c)));
    } else {
      setRolePermissionsDraft((prev) => Array.from(new Set([...prev, ...codes])));
    }
  };

  const handleSaveRole = async () => {
    if (!activeRole) return;
    setIsSaving(true);
    try {
      await updateSeedRole(activeRole.id, {
        permissions: rolePermissionsDraft,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSyncToTenant = async () => {
    if (!syncTargetTenantId) return;
    setIsSyncing(true);
    try {
      await syncSeedRolesToTenant(syncTargetTenantId);
      setIsSyncModalOpen(false);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    setIsCreating(true);
    try {
      await createSeedRole({
        name: newRoleName.trim(),
        description: newRoleDesc.trim(),
        permissions: newRolePerms,
      });
      setIsCreateModalOpen(false);
      setNewRoleName('');
      setNewRoleDesc('');
      setNewRolePerms([]);
    } finally {
      setIsCreating(false);
    }
  };

  // Modules list
  const availableModules = useMemo(() => {
    const set = new Set<string>();
    platformPermissions.forEach((p) => set.add(p.module));
    return Array.from(set);
  }, [platformPermissions]);

  // Group permissions by module
  const permissionsByModule = useMemo(() => {
    const map: Record<string, typeof platformPermissions> = {};
    platformPermissions.forEach((p) => {
      if (selectedModuleFilter !== 'ALL' && p.module !== selectedModuleFilter) return;
      if (
        searchPermQuery &&
        !p.name.toLowerCase().includes(searchPermQuery.toLowerCase()) &&
        !p.code.toLowerCase().includes(searchPermQuery.toLowerCase()) &&
        !p.description.toLowerCase().includes(searchPermQuery.toLowerCase())
      ) {
        return;
      }
      if (!map[p.module]) map[p.module] = [];
      map[p.module].push(p);
    });
    return map;
  }, [platformPermissions, selectedModuleFilter, searchPermQuery]);

  const hasUnsavedChanges = useMemo(() => {
    if (!activeRole) return false;
    const current = new Set(activeRole.permissions || []);
    const draft = new Set(rolePermissionsDraft);
    if (current.size !== draft.size) return true;
    for (const code of current) {
      if (!draft.has(code)) return true;
    }
    return false;
  }, [activeRole, rolePermissionsDraft]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <PageHeader
        title="Global Roles & Seed Permissions"
        subtitle="Configure master role templates and permission matrices that are automatically seeded into newly created or synchronized tenant workspaces."
        badge="Platform Templates"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsSyncModalOpen(true)}
              className="flex items-center gap-1.5"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              Sync Roles to Tenant
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              New Seed Role
            </Button>
          </div>
        }
      />

      {/* Info Callout */}
      <div className="bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 rounded-lg p-3.5 flex items-start gap-3 text-xs">
        <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-semibold text-purple-950 dark:text-purple-200">
            How Global Seed Roles work
          </p>
          <p className="text-purple-800 dark:text-purple-300/90 leading-relaxed">
            Roles defined here act as platform blueprints. When a new tenant registers or provisions their workspace, these seed roles (and their associated permission toggles) are copied directly into the tenant's isolated role database.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Seed Roles List */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-lg p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-1.5 font-semibold text-xs text-zinc-900 dark:text-slate-100 uppercase tracking-wider">
              <Layers className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>Master Seed Roles ({seedRoles.length})</span>
            </div>
            <button
              onClick={fetchSeedRolesAndPermissions}
              className="text-zinc-400 hover:text-zinc-600 dark:text-slate-500 dark:hover:text-slate-300 p-1"
              title="Refresh Roles"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {seedRoles.map((role) => {
              const isSelected = activeRole?.id === role.id;
              return (
                <div
                  key={role.id}
                  onClick={() => handleSelectRole(role)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all flex flex-col gap-1.5 ${isSelected
                      ? 'bg-purple-50/70 dark:bg-purple-950/40 border-purple-300 dark:border-purple-700 shadow-2xs'
                      : 'bg-zinc-50/60 dark:bg-slate-800/40 border-zinc-200 dark:border-slate-800 hover:border-zinc-300 dark:hover:border-slate-700'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-xs text-zinc-900 dark:text-slate-100 flex items-center gap-1.5">
                      <span>{role.displayName || role.name}</span>
                      {role.isSystem && (
                        <span className="text-[9px] font-mono px-1 py-0.5 bg-zinc-200 dark:bg-slate-700 text-zinc-700 dark:text-slate-300 rounded">
                          System
                        </span>
                      )}
                    </div>
                    <ChevronRight
                      className={`w-3.5 h-3.5 transition-transform ${
                        isSelected
                          ? 'text-purple-600 dark:text-purple-400 translate-x-0.5'
                          : 'text-zinc-400 dark:text-slate-600'
                      }`}
                    />
                  </div>

                    <p className="text-[11px] text-zinc-500 dark:text-slate-400 line-clamp-2">
                      {role.description || 'Pre-configured seed role for tenant teams.'}
                    </p>

                    <div className="flex items-center gap-3 pt-1 text-[10px] text-zinc-500 dark:text-slate-400 font-mono">
                      <span className="flex items-center gap-1 text-purple-700 dark:text-purple-300">
                        <ShieldCheck className="w-3 h-3" />
                        {role.permissions?.length || 0} Permissions
                      </span>
                      <span>Role ID: {role.name}</span>
                    </div>
                  </div>
                  );
            })}
                </div>
        </div>

          {/* Right Column: Permission Matrix for Selected Role */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-lg p-5 shadow-2xs space-y-5">
            {activeRole ? (
              <>
                {/* Active Role Header & Save Action */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 dark:border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-zinc-900 dark:text-slate-100">
                        {activeRole.displayName || activeRole.name}
                      </h3>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                        code: {activeRole.name}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-slate-400 mt-1">
                      {activeRole.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {hasUnsavedChanges && (
                      <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium animate-pulse">
                        Unsaved changes
                      </span>
                    )}
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleSaveRole}
                      disabled={isSaving || !hasUnsavedChanges}
                      className="flex items-center gap-1.5"
                    >
                      {isSaving ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                      Save Template
                    </Button>
                  </div>
                </div>

                {/* Filter / Search Permission Matrix */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search permissions..."
                      value={searchPermQuery}
                      onChange={(e) => setSearchPermQuery(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-zinc-50 dark:bg-slate-800/80 border border-zinc-200 dark:border-slate-700 rounded-md text-zinc-900 dark:text-slate-100 placeholder-zinc-400 dark:placeholder-slate-500 focus:outline-hidden focus:ring-1 focus:ring-purple-600"
                    />
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <span className="text-xs text-zinc-500 dark:text-slate-400 shrink-0">Module:</span>
                    <select
                      value={selectedModuleFilter}
                      onChange={(e) => setSelectedModuleFilter(e.target.value)}
                      className="text-xs bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-md px-2.5 py-1.5 text-zinc-700 dark:text-slate-300 focus:outline-hidden focus:ring-1 focus:ring-purple-600 w-full sm:w-auto"
                    >
                      <option value="ALL">All Modules</option>
                      {availableModules.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1 text-xs pl-2">
                      <button
                        type="button"
                        onClick={() => setRolePermissionsDraft(platformPermissions.map((p) => p.code))}
                        className="text-purple-600 dark:text-purple-400 hover:underline font-medium"
                      >
                        All
                      </button>
                      <span className="text-zinc-300 dark:text-slate-600">•</span>
                      <button
                        type="button"
                        onClick={() => setRolePermissionsDraft([])}
                        className="text-rose-600 dark:text-rose-400 hover:underline font-medium"
                      >
                        None
                      </button>
                    </div>
                  </div>
                </div>

                {/* Permission Matrix Modules */}
                <div className="space-y-4">
                  {Object.keys(permissionsByModule).length === 0 ? (
                    <div className="text-center py-10 text-xs text-zinc-400 dark:text-slate-500">
                      No permissions matched your search query.
                    </div>
                  ) : (
                    Object.entries(permissionsByModule).map(([modName, perms]) => {
                      const codes = perms.map((p) => p.code);
                      const allInModChecked = codes.every((c) => rolePermissionsDraft.includes(c));
                      const checkedCount = perms.filter((p) => rolePermissionsDraft.includes(p.code)).length;

                      return (
                        <div
                          key={modName}
                          className="border border-zinc-200 dark:border-slate-800 rounded-lg overflow-hidden"
                        >
                          <div className="bg-zinc-50 dark:bg-slate-800/80 px-4 py-2 flex items-center justify-between border-b border-zinc-200 dark:border-slate-800">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-xs text-zinc-900 dark:text-slate-100 uppercase tracking-wider">
                                {modName}
                              </span>
                              <span className="text-[11px] text-zinc-500 dark:text-slate-400">
                                ({checkedCount}/{perms.length} enabled)
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleToggleAllInModule(modName, codes)}
                              className="text-[11px] font-medium text-purple-600 dark:text-purple-400 hover:underline"
                            >
                              {allInModChecked ? 'Deselect Module' : 'Enable All in Module'}
                            </button>
                          </div>

                          <div className="p-3.5 grid grid-cols-1 md:grid-cols-2 gap-2.5 bg-white dark:bg-slate-900">
                            {perms.map((perm) => {
                              const isChecked = rolePermissionsDraft.includes(perm.code);
                              return (
                                <label
                                  key={perm.code}
                                  className={`flex items-start gap-2.5 p-2.5 rounded-md border cursor-pointer transition-colors ${isChecked
                                      ? 'bg-purple-50/50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800/80 text-zinc-900 dark:text-slate-100'
                                      : 'bg-transparent border-zinc-200 dark:border-slate-800 text-zinc-600 dark:text-slate-400 hover:bg-zinc-50 dark:hover:bg-slate-800/50'
                                    }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => handleTogglePermission(perm.code)}
                                    className="mt-0.5 rounded text-purple-600 focus:ring-purple-500 border-zinc-300 dark:border-slate-700 dark:bg-slate-800"
                                  />
                                  <div className="min-w-0">
                                    <div className="font-medium text-xs text-zinc-900 dark:text-slate-200">
                                      {perm.name}
                                    </div>
                                    <div className="text-[10px] font-mono text-zinc-400 dark:text-slate-500 mt-0.5">
                                      {perm.code}
                                    </div>
                                    <div className="text-[11px] text-zinc-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                                      {perm.description}
                                    </div>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-zinc-400 dark:text-slate-500 text-xs">
                Select a seed role from the left to view and modify its permission template.
              </div>
            )}
          </div>
        </div>

        {/* Sync Roles to Tenant Modal */}
        {isSyncModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
              onClick={() => setIsSyncModalOpen(false)}
            />
            <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-2xl p-5 z-10 animate-in fade-in zoom-in-95 duration-150 space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-md bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                    <ArrowRightLeft className="w-4 h-4" />
                  </div>
                  <h3 className="font-semibold text-zinc-900 dark:text-slate-100 text-sm">
                    Sync Seed Roles to Tenant
                  </h3>
                </div>
                <button
                  onClick={() => setIsSyncModalOpen(false)}
                  className="text-zinc-400 hover:text-zinc-600 dark:text-slate-400 dark:hover:text-slate-200 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-zinc-500 dark:text-slate-400">
                Select a tenant to copy all master seed roles and their default permission mappings into. Existing roles with identical codes will be refreshed with current seed permissions.
              </p>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700 dark:text-slate-300">
                  Target Tenant
                </label>
                <select
                  value={syncTargetTenantId}
                  onChange={(e) => setSyncTargetTenantId(e.target.value)}
                  className="w-full text-xs bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-md p-2 text-zinc-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-purple-600"
                >
                  <option value="">Select a tenant...</option>
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.slug})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsSyncModalOpen(false)}
                  disabled={isSyncing}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSyncToTenant}
                  disabled={!syncTargetTenantId || isSyncing}
                  className="flex items-center gap-1.5"
                >
                  {isSyncing ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                  )}
                  Run Role Sync
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Create New Seed Role Modal */}
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
              onClick={() => setIsCreateModalOpen(false)}
            />
            <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-2xl p-5 z-10 animate-in fade-in zoom-in-95 duration-150 space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-md bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </div>
                  <h3 className="font-semibold text-zinc-900 dark:text-slate-100 text-sm">
                    Create Master Seed Role
                  </h3>
                </div>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="text-zinc-400 hover:text-zinc-600 dark:text-slate-400 dark:hover:text-slate-200 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateRole} className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className="font-medium text-zinc-700 dark:text-slate-300">
                    Role Name / Identifier
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. QA Engineer or Security Auditor"
                    value={newRoleName}
                    onChange={(e) => setNewRoleName(e.target.value)}
                    required
                    className="w-full p-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-md text-zinc-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-purple-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-medium text-zinc-700 dark:text-slate-300">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Explain responsibilities and target scope for this seed role..."
                    value={newRoleDesc}
                    onChange={(e) => setNewRoleDesc(e.target.value)}
                    className="w-full p-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-md text-zinc-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-purple-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="font-medium text-zinc-700 dark:text-slate-300">
                      Default Permissions ({newRolePerms.length} selected)
                    </label>
                    <button
                      type="button"
                      onClick={() => setNewRolePerms(platformPermissions.map((p) => p.code))}
                      className="text-purple-600 dark:text-purple-400 hover:underline text-[11px]"
                    >
                      Select All
                    </button>
                  </div>
                  <div className="max-h-48 overflow-y-auto border border-zinc-200 dark:border-slate-800 rounded-md p-2 space-y-1 bg-zinc-50/50 dark:bg-slate-800/50">
                    {platformPermissions.map((perm) => {
                      const isChecked = newRolePerms.includes(perm.code);
                      return (
                        <label
                          key={perm.code}
                          className="flex items-center gap-2 p-1 rounded hover:bg-zinc-100 dark:hover:bg-slate-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() =>
                              setNewRolePerms((prev) =>
                                prev.includes(perm.code)
                                  ? prev.filter((c) => c !== perm.code)
                                  : [...prev, perm.code]
                              )
                            }
                            className="rounded text-purple-600 focus:ring-purple-500 border-zinc-300 dark:border-slate-700"
                          />
                          <span className="font-medium text-zinc-800 dark:text-slate-200">
                            {perm.name}
                          </span>
                          <span className="text-[10px] text-zinc-400 dark:text-slate-500">
                            ({perm.code})
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsCreateModalOpen(false)}
                    disabled={isCreating}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={!newRoleName.trim() || isCreating}
                    className="flex items-center gap-1.5"
                  >
                    {isCreating ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    Create Role Template
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
      );
};
