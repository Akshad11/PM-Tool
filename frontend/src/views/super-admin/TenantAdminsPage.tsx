import React, { useState, useMemo, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import {
  UserCheck,
  Search,
  Building2,
  Shield,
  CheckCircle2,
  XCircle,
  Clock,
  Key,
  Filter,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Sliders,
  X,
  Lock,
  Plus,
  KeyRound,
  Copy,
  Check,
} from 'lucide-react';
import { TenantAdminUser } from '@/types';

export const TenantAdminsPage: React.FC = () => {
  const {
    tenantAdmins,
    fetchTenantAdmins,
    updateTenantAdminStatus,
    updateTenantAdminPermissions,
    resetTenantAdminPassword,
    createTenantAdmin,
    impersonateTenantAdmin,
    tenants,
    platformPermissions,
    fetchSeedRolesAndPermissions,
  } = useUI();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [selectedTenantId, setSelectedTenantId] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Edit Permissions Modal State
  const [editingAdmin, setEditingAdmin] = useState<TenantAdminUser | null>(null);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [isSavingPermissions, setIsSavingPermissions] = useState(false);

  // Reset Password Modal State
  const [resettingAdmin, setResettingAdmin] = useState<TenantAdminUser | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [resetSuccessInfo, setResetSuccessInfo] = useState<{ email: string; password: string } | null>(null);
  const [copiedPassword, setCopiedPassword] = useState(false);

  // Create New Tenant Admin Modal State
  const [isCreateAdminOpen, setIsCreateAdminOpen] = useState(false);
  const [newAdminTenantId, setNewAdminTenantId] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminJobTitle, setNewAdminJobTitle] = useState('Tenant Administrator');
  const [newAdminPassword, setNewAdminPassword] = useState('Admin@123');
  const [isCreatingAdmin, setIsCreatingAdmin] = useState(false);

  useEffect(() => {
    fetchTenantAdmins();
    fetchSeedRolesAndPermissions();
  }, []);

  const handleRefresh = async () => {
    setIsLoading(true);
    await fetchTenantAdmins();
    setIsLoading(false);
  };

  const handleToggleStatus = async (admin: TenantAdminUser) => {
    const nextStatus = admin.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setActionLoadingId(admin.id);
    try {
      await updateTenantAdminStatus(admin.id, nextStatus);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleOpenPermissionsModal = (admin: TenantAdminUser) => {
    setEditingAdmin(admin);
    setSelectedPermissions(admin.permissions || []);
  };

  const handleTogglePermission = (code: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(code) ? prev.filter((p) => p !== code) : [...prev, code]
    );
  };

  const handleToggleAllPermissionsInModule = (moduleCode: string, modulePermCodes: string[]) => {
    const allSelected = modulePermCodes.every((p) => selectedPermissions.includes(p));
    if (allSelected) {
      setSelectedPermissions((prev) => prev.filter((p) => !modulePermCodes.includes(p)));
    } else {
      setSelectedPermissions((prev) => Array.from(new Set([...prev, ...modulePermCodes])));
    }
  };

  const handleSavePermissions = async () => {
    if (!editingAdmin) return;
    setIsSavingPermissions(true);
    try {
      await updateTenantAdminPermissions(editingAdmin.id, selectedPermissions);
      setEditingAdmin(null);
    } finally {
      setIsSavingPermissions(false);
    }
  };

  const handleOpenResetPassword = (admin: TenantAdminUser) => {
    setResettingAdmin(admin);
    setNewPassword('Admin@123');
    setResetSuccessInfo(null);
  };

  const handleExecuteResetPassword = async () => {
    if (!resettingAdmin) return;
    setIsResettingPassword(true);
    try {
      const res = await resetTenantAdminPassword(resettingAdmin.id, newPassword.trim());
      setResetSuccessInfo({
        email: resettingAdmin.email,
        password: res.temporaryPassword || newPassword,
      });
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleCreateAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminTenantId || !newAdminEmail || !newAdminName) return;
    setIsCreatingAdmin(true);
    try {
      await createTenantAdmin({
        tenantId: newAdminTenantId,
        name: newAdminName.trim(),
        email: newAdminEmail.trim().toLowerCase(),
        jobTitle: newAdminJobTitle.trim(),
        password: newAdminPassword.trim(),
      });
      setIsCreateAdminOpen(false);
      setNewAdminName('');
      setNewAdminEmail('');
      setNewAdminTenantId('');
    } finally {
      setIsCreatingAdmin(false);
    }
  };

  // Group permissions by module
  const permissionsByModule = useMemo(() => {
    const map: Record<string, typeof platformPermissions> = {};
    platformPermissions.forEach((p) => {
      if (!map[p.module]) map[p.module] = [];
      map[p.module].push(p);
    });
    return map;
  }, [platformPermissions]);

  const filteredAdmins = useMemo(() => {
    return tenantAdmins.filter((adm) => {
      const matchesSearch =
        adm.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        adm.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        adm.tenantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        adm.tenantSlug.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && adm.status === 'ACTIVE') ||
        (statusFilter === 'INACTIVE' && adm.status !== 'ACTIVE');

      const matchesTenant =
        selectedTenantId === 'ALL' || adm.tenantId === selectedTenantId;

      return matchesSearch && matchesStatus && matchesTenant;
    });
  }, [tenantAdmins, searchQuery, statusFilter, selectedTenantId]);

  const activeCount = tenantAdmins.filter((a) => a.status === 'ACTIVE').length;
  const inactiveCount = tenantAdmins.filter((a) => a.status !== 'ACTIVE').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <PageHeader
        title="Tenant Admin Users"
        subtitle="Monitor active and inactive tenant administrators across all organizations and configure their tenant-level permissions."
        badge="Platform Governance"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleRefresh}
              className="flex items-center gap-1.5"
              disabled={isLoading}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateAdminOpen(true)}
              className="flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Tenant Admin
            </Button>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-lg p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-slate-400">Total Admin Users</span>
            <div className="w-8 h-8 rounded-md bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 flex items-center justify-center text-purple-700 dark:text-purple-300">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-zinc-900 dark:text-slate-100">{tenantAdmins.length}</span>
            <span className="text-xs text-zinc-500 dark:text-slate-400">across {tenants.length} tenants</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-lg p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-slate-400">Active Admins</span>
            <div className="w-8 h-8 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{activeCount}</span>
            <span className="text-xs text-zinc-500 dark:text-slate-400">authorized to log in</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-lg p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-slate-400">Inactive / Suspended</span>
            <div className="w-8 h-8 rounded-md bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-700 dark:text-rose-300">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-rose-600 dark:text-rose-400">{inactiveCount}</span>
            <span className="text-xs text-zinc-500 dark:text-slate-400">access revoked</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-lg p-3.5 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search by admin, email, or tenant..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-zinc-50 dark:bg-slate-800/80 border border-zinc-200 dark:border-slate-700 rounded-md text-zinc-900 dark:text-slate-100 placeholder-zinc-400 dark:placeholder-slate-500 focus:outline-hidden focus:ring-1 focus:ring-purple-600 dark:focus:ring-purple-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Status Tab Filters */}
          <div className="inline-flex rounded-md border border-zinc-200 dark:border-slate-700 p-0.5 bg-zinc-100 dark:bg-slate-800 text-xs">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-3 py-1 font-medium rounded transition-colors ${
                statusFilter === 'ALL'
                  ? 'bg-white dark:bg-slate-700 text-zinc-900 dark:text-slate-100 shadow-2xs'
                  : 'text-zinc-600 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-slate-200'
              }`}
            >
              All ({tenantAdmins.length})
            </button>
            <button
              onClick={() => setStatusFilter('ACTIVE')}
              className={`px-3 py-1 font-medium rounded transition-colors ${
                statusFilter === 'ACTIVE'
                  ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-2xs'
                  : 'text-zinc-600 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-slate-200'
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              onClick={() => setStatusFilter('INACTIVE')}
              className={`px-3 py-1 font-medium rounded transition-colors ${
                statusFilter === 'INACTIVE'
                  ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-2xs'
                  : 'text-zinc-600 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-slate-200'
              }`}
            >
              Inactive ({inactiveCount})
            </button>
          </div>

          {/* Tenant Selector */}
          <select
            value={selectedTenantId}
            onChange={(e) => setSelectedTenantId(e.target.value)}
            className="text-xs bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-md px-2.5 py-1.5 text-zinc-700 dark:text-slate-300 focus:outline-hidden focus:ring-1 focus:ring-purple-600"
          >
            <option value="ALL">All Tenants</option>
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Admin Users Table */}
      <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-lg overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-slate-800 bg-zinc-50/75 dark:bg-slate-800/60 text-zinc-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Admin User</th>
                <th className="py-3 px-4">Tenant Organization</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4">Permissions Assigned</th>
                <th className="py-3 px-4">Created Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-slate-800">
              {filteredAdmins.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-400 dark:text-slate-500">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    No tenant administrators found matching current filters.
                  </td>
                </tr>
              ) : (
                filteredAdmins.map((admin) => {
                  const isActive = admin.status === 'ACTIVE';
                  const isActionLoading = actionLoadingId === admin.id;

                  return (
                    <tr
                      key={admin.id}
                      className="hover:bg-zinc-50/50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      {/* User Info */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-950/80 border border-purple-200 dark:border-purple-800 flex items-center justify-center font-bold text-xs text-purple-700 dark:text-purple-300 shrink-0">
                            {admin.name
                              ? admin.name
                                  .split(' ')
                                  .map((n) => n[0])
                                  .join('')
                                  .substring(0, 2)
                                  .toUpperCase()
                              : 'AD'}
                          </div>
                          <div>
                            <div className="font-semibold text-zinc-900 dark:text-slate-100 flex items-center gap-1.5">
                              {admin.name}
                              <span className="text-[10px] font-mono px-1 py-0.2 bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 rounded border border-zinc-200 dark:border-slate-700">
                                {admin.role}
                              </span>
                            </div>
                            <div className="text-[11px] text-zinc-500 dark:text-slate-400">
                              {admin.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Tenant */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 font-medium text-zinc-800 dark:text-slate-200">
                          <Building2 className="w-3.5 h-3.5 text-zinc-400 dark:text-slate-500" />
                          <span>{admin.tenantName}</span>
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400 dark:text-slate-500 pl-5 flex items-center gap-1.5 mt-0.5">
                          <span>/{admin.tenantSlug}</span>
                          {admin.tenantId && (
                            <>
                              <span>•</span>
                              <span
                                className="text-[10px] text-purple-600 dark:text-purple-400 font-mono bg-purple-50 dark:bg-purple-950/40 px-1 py-0.2 rounded border border-purple-200 dark:border-purple-800/60"
                                title={`Full Tenant ID: ${admin.tenantId}`}
                              >
                                ID: {admin.tenantId.substring(0, 8)}...
                              </span>
                            </>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800/80">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                            Inactive
                          </span>
                        )}
                      </td>

                      {/* Permissions badge count */}
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleOpenPermissionsModal(admin)}
                          className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-100 hover:bg-purple-50 dark:bg-slate-800 dark:hover:bg-purple-950/50 border border-zinc-200 dark:border-slate-700 text-zinc-700 hover:text-purple-700 dark:text-slate-300 dark:hover:text-purple-300 transition-colors"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                          <span className="font-semibold text-xs">
                            {admin.permissions?.length || 0}
                          </span>
                          <span className="text-[11px] text-zinc-500 dark:text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-300">
                            permissions
                          </span>
                        </button>
                      </td>

                      {/* Date */}
                      <td className="py-3 px-4 text-zinc-500 dark:text-slate-400">
                        {new Date(admin.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Impersonate */}
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Log in to Tenant Workspace"
                            onClick={() => impersonateTenantAdmin(admin.tenantId)}
                            className="text-zinc-600 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>

                          {/* Reset Password */}
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Reset Administrator Password"
                            onClick={() => handleOpenResetPassword(admin)}
                            className="text-zinc-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </Button>

                          {/* Edit Permissions */}
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleOpenPermissionsModal(admin)}
                            className="flex items-center gap-1 text-[11px]"
                          >
                            <Key className="w-3 h-3" />
                            Manage
                          </Button>

                          {/* Toggle Status (Active / Deactive) */}
                          <Button
                            variant={isActive ? 'destructive' : 'primary'}
                            size="sm"
                            disabled={isActionLoading}
                            onClick={() => handleToggleStatus(admin)}
                            className="text-[11px] px-2.5"
                          >
                            {isActionLoading ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : isActive ? (
                              'Deactivate'
                            ) : (
                              'Activate'
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Permissions Management Modal */}
      {editingAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setEditingAdmin(null)}
          />
          <div className="relative w-full max-w-2xl max-h-[85vh] bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-2xl flex flex-col z-10 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-zinc-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-md bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                    <Shield className="w-4 h-4" />
                  </div>
                  <h3 className="font-semibold text-zinc-900 dark:text-slate-100 text-sm">
                    Manage Tenant Permissions
                  </h3>
                </div>
                <p className="text-xs text-zinc-500 dark:text-slate-400 mt-1">
                  Adjust active permissions for <span className="font-semibold text-zinc-800 dark:text-slate-200">{editingAdmin.name}</span> in{' '}
                  <span className="font-semibold text-purple-600 dark:text-purple-400">{editingAdmin.tenantName}</span>.
                </p>
              </div>
              <button
                onClick={() => setEditingAdmin(null)}
                className="p-1 rounded text-zinc-400 hover:text-zinc-600 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-zinc-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body - Permission Matrix by Module */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              <div className="flex items-center justify-between bg-zinc-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-zinc-200 dark:border-slate-800 text-xs">
                <span className="text-zinc-600 dark:text-slate-300">
                  <strong className="text-zinc-900 dark:text-white">{selectedPermissions.length}</strong> of{' '}
                  {platformPermissions.length} permissions assigned
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPermissions(platformPermissions.map((p) => p.code))}
                    className="text-purple-600 dark:text-purple-400 hover:underline font-medium"
                  >
                    Grant All
                  </button>
                  <span className="text-zinc-300 dark:text-slate-600">•</span>
                  <button
                    type="button"
                    onClick={() => setSelectedPermissions([])}
                    className="text-rose-600 dark:text-rose-400 hover:underline font-medium"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {Object.entries(permissionsByModule).map(([moduleName, perms]) => {
                const modulePermCodes = perms.map((p) => p.code);
                const allSelected = modulePermCodes.every((c) => selectedPermissions.includes(c));

                return (
                  <div
                    key={moduleName}
                    className="border border-zinc-200 dark:border-slate-800 rounded-lg overflow-hidden"
                  >
                    <div className="bg-zinc-100/80 dark:bg-slate-800/80 px-3.5 py-2 flex items-center justify-between border-b border-zinc-200 dark:border-slate-800">
                      <div className="font-semibold text-zinc-800 dark:text-slate-200 flex items-center gap-1.5 uppercase text-[11px] tracking-wider">
                        <span>{moduleName}</span>
                        <span className="text-[10px] font-normal text-zinc-500 dark:text-slate-400">
                          ({perms.filter((p) => selectedPermissions.includes(p.code)).length}/{perms.length})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleAllPermissionsInModule(moduleName, modulePermCodes)}
                        className="text-[11px] font-medium text-purple-600 dark:text-purple-400 hover:underline"
                      >
                        {allSelected ? 'Deselect Module' : 'Select All'}
                      </button>
                    </div>

                    <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-white dark:bg-slate-900">
                      {perms.map((perm) => {
                        const isChecked = selectedPermissions.includes(perm.code);
                        return (
                          <label
                            key={perm.code}
                            className={`flex items-start gap-2.5 p-2 rounded-md border cursor-pointer transition-colors ${
                              isChecked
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
                              <div className="text-[10px] text-zinc-500 dark:text-slate-400 line-clamp-1">
                                {perm.description}
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-zinc-200 dark:border-slate-800 bg-zinc-50/50 dark:bg-slate-800/50 flex items-center justify-end gap-2.5 rounded-b-xl">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setEditingAdmin(null)}
                disabled={isSavingPermissions}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSavePermissions}
                disabled={isSavingPermissions}
                className="flex items-center gap-1.5"
              >
                {isSavingPermissions ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Lock className="w-3.5 h-3.5" />
                )}
                Save Permissions
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resettingAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setResettingAdmin(null)}
          />
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-2xl p-5 z-10 animate-in fade-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-zinc-900 dark:text-slate-100 text-sm">
                  Reset Administrator Password
                </h3>
              </div>
              <button
                onClick={() => setResettingAdmin(null)}
                className="text-zinc-400 hover:text-zinc-600 dark:text-slate-400 dark:hover:text-slate-200 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {resetSuccessInfo ? (
              <div className="space-y-4 text-xs">
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg space-y-2">
                  <div className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Password Reset Successfully!</span>
                  </div>
                  <p className="text-zinc-600 dark:text-slate-300 text-[11px]">
                    Credentials for <strong className="text-zinc-900 dark:text-white">{resetSuccessInfo.email}</strong> have been updated:
                  </p>
                  <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-2 rounded border border-zinc-200 dark:border-slate-800 font-mono">
                    <span className="text-amber-600 dark:text-amber-400 font-bold">{resetSuccessInfo.password}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(resetSuccessInfo.password);
                        setCopiedPassword(true);
                        setTimeout(() => setCopiedPassword(false), 2000);
                      }}
                      className="text-zinc-500 hover:text-zinc-800 dark:text-slate-400 dark:hover:text-slate-200 flex items-center gap-1 text-[11px]"
                    >
                      {copiedPassword ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedPassword ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button variant="primary" size="sm" onClick={() => setResettingAdmin(null)}>
                    Done
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <p className="text-zinc-600 dark:text-slate-400">
                  Assign a new password for <span className="font-semibold text-zinc-900 dark:text-slate-100">{resettingAdmin.name}</span> (<span className="font-mono text-zinc-500 dark:text-slate-400">{resettingAdmin.email}</span>) in <strong className="text-purple-600 dark:text-purple-400">{resettingAdmin.tenantName}</strong>.
                </p>

                <div className="space-y-1.5">
                  <label className="font-medium text-zinc-700 dark:text-slate-300">
                    New Password
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      placeholder="e.g. Admin@123"
                      className="flex-1 p-2 font-mono text-xs bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-md text-zinc-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setNewPassword(`Pulse@${Math.random().toString(36).slice(-8)}!1`)}
                    >
                      Generate
                    </Button>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setResettingAdmin(null)}
                    disabled={isResettingPassword}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleExecuteResetPassword}
                    disabled={!newPassword.trim() || isResettingPassword}
                    className="flex items-center gap-1.5"
                  >
                    {isResettingPassword ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <KeyRound className="w-3.5 h-3.5" />
                    )}
                    Set Password
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create New Tenant Admin Modal */}
      {isCreateAdminOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsCreateAdminOpen(false)}
          />
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl shadow-2xl p-5 z-10 animate-in fade-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                  <UserCheck className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-zinc-900 dark:text-slate-100 text-sm">
                  Add Additional Tenant Administrator
                </h3>
              </div>
              <button
                onClick={() => setIsCreateAdminOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:text-slate-400 dark:hover:text-slate-200 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAdminSubmit} className="space-y-3.5 text-xs">
              <div className="space-y-1.5">
                <label className="font-medium text-zinc-700 dark:text-slate-300">
                  Target Tenant Organization *
                </label>
                <select
                  value={newAdminTenantId}
                  onChange={(e) => setNewAdminTenantId(e.target.value)}
                  required
                  className="w-full p-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-md text-zinc-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-purple-600"
                >
                  <option value="">Select Tenant Workspace...</option>
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.slug})
                    </option>
                  ))}
                </select>
                {newAdminTenantId && (
                  <div className="mt-2 p-2 rounded bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 flex items-center justify-between text-[11px]">
                    <span className="text-zinc-600 dark:text-slate-400 font-mono">
                      Tenant ID Assigned:{' '}
                      <strong className="text-purple-700 dark:text-purple-300 font-semibold">{newAdminTenantId}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(newAdminTenantId)}
                      className="text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 font-medium"
                    >
                      <Copy className="w-3 h-3" />
                      Copy ID
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-medium text-zinc-700 dark:text-slate-300">
                    Administrator Full Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Alex Rivera"
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    required
                    className="w-full p-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-md text-zinc-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-purple-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-medium text-zinc-700 dark:text-slate-300">
                    Admin Email Address *
                  </label>
                  <input
                    type="email"
                    placeholder="alex@organization.com"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    required
                    className="w-full p-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-md text-zinc-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-medium text-zinc-700 dark:text-slate-300">
                    Job Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Co-founder or Lead Admin"
                    value={newAdminJobTitle}
                    onChange={(e) => setNewAdminJobTitle(e.target.value)}
                    className="w-full p-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-md text-zinc-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-purple-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="font-medium text-zinc-700 dark:text-slate-300">
                      Login Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setNewAdminPassword(`Pulse@${Math.random().toString(36).slice(-8)}!1`)}
                      className="text-[10px] text-purple-600 dark:text-purple-400 hover:underline"
                    >
                      Generate
                    </button>
                  </div>
                  <input
                    type="text"
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    required
                    className="w-full p-2 font-mono bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-md text-zinc-900 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsCreateAdminOpen(false)}
                  disabled={isCreatingAdmin}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!newAdminTenantId || !newAdminEmail || !newAdminName || isCreatingAdmin}
                  className="flex items-center gap-1.5"
                >
                  {isCreatingAdmin ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                  Create Administrator
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
