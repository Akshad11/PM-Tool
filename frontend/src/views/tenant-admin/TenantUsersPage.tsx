import React, { useState, useMemo } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import {
  UserPlus,
  Users,
  Key,
  Search,
  Download,
  Filter,
  UserCheck,
  Mail,
  UserX,
  UserCog,
  X,
} from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { RoleBadge } from '@/components/common/RoleBadge';

export const TenantUsersPage: React.FC = () => {
  const {
    users,
    roles,
    navigateTo,
    setIsCreateUserOpen,
    setIsInviteUserOpen,
    setSelectedUserForDetail,
    setIsChangePasswordOpen,
    setTargetUserForPasswordChange,
    setIsChangeRoleOpen,
    setTargetUserForRoleChange,
  } = useUI();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INVITED' | 'INACTIVE'>('ALL');

  // Filtered members list
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // Search filter
      const matchesSearch =
        !searchQuery.trim() ||
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.jobTitle && u.jobTitle.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (u.department && u.department.toLowerCase().includes(searchQuery.toLowerCase()));

      // Role filter
      const matchesRole =
        selectedRole === 'ALL' ||
        u.role === selectedRole ||
        (roles.find((r) => r.id === selectedRole)?.name === u.role);

      // Status filter
      const matchesStatus =
        statusFilter === 'ALL' || u.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, selectedRole, statusFilter, roles]);

  // Statistics
  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === 'ACTIVE').length;
    const invited = users.filter((u) => u.status === 'INVITED').length;
    const inactive = users.filter((u) => u.status === 'INACTIVE').length;
    return { total, active, invited, inactive };
  }, [users]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Role', 'Status', 'Department', 'Job Title'];
    const rows = filteredUsers.map((u) => [
      `"${u.name.replace(/"/g, '""')}"`,
      `"${u.email.replace(/"/g, '""')}"`,
      `"${(u.role || '').replace(/"/g, '""')}"`,
      `"${u.status}"`,
      `"${(u.department || '').replace(/"/g, '""')}"`,
      `"${(u.jobTitle || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `workspace_members_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenant User Management"
        subtitle="Manage workspace members, assign fine-grained roles, and oversee account access."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={handleExportCSV}
              title="Export filtered members to CSV"
            >
              Export CSV
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsInviteUserOpen(true)}
            >
              Quick Invite
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<UserPlus className="w-4 h-4" />}
              onClick={() => setIsCreateUserOpen(true)}
            >
              Add Member
            </Button>
          </div>
        }
      />

      <div className="px-4 sm:px-6 pb-8 space-y-5">
        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div
            onClick={() => setStatusFilter('ALL')}
            className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
              statusFilter === 'ALL'
                ? 'bg-purple-50/60 dark:bg-purple-950/30 border-purple-300 dark:border-purple-800'
                : 'bg-white dark:bg-slate-900 border-zinc-200 dark:border-slate-800 hover:border-zinc-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-zinc-500 dark:text-slate-400 mb-1">
              <span className="text-xs font-medium">Total Members</span>
              <Users className="w-3.5 h-3.5" />
            </div>
            <div className="text-xl font-bold text-zinc-900 dark:text-white">{stats.total}</div>
          </div>

          <div
            onClick={() => setStatusFilter('ACTIVE')}
            className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
              statusFilter === 'ACTIVE'
                ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                : 'bg-white dark:bg-slate-900 border-zinc-200 dark:border-slate-800 hover:border-zinc-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 mb-1">
              <span className="text-xs font-medium">Active</span>
              <UserCheck className="w-3.5 h-3.5" />
            </div>
            <div className="text-xl font-bold text-zinc-900 dark:text-white">{stats.active}</div>
          </div>

          <div
            onClick={() => setStatusFilter('INVITED')}
            className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
              statusFilter === 'INVITED'
                ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800'
                : 'bg-white dark:bg-slate-900 border-zinc-200 dark:border-slate-800 hover:border-zinc-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-blue-600 dark:text-blue-400 mb-1">
              <span className="text-xs font-medium">Invited</span>
              <Mail className="w-3.5 h-3.5" />
            </div>
            <div className="text-xl font-bold text-zinc-900 dark:text-white">{stats.invited}</div>
          </div>

          <div
            onClick={() => setStatusFilter('INACTIVE')}
            className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
              statusFilter === 'INACTIVE'
                ? 'bg-zinc-100 dark:bg-slate-800/80 border-zinc-400 dark:border-slate-600'
                : 'bg-white dark:bg-slate-900 border-zinc-200 dark:border-slate-800 hover:border-zinc-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-zinc-500 dark:text-slate-400 mb-1">
              <span className="text-xs font-medium">Inactive</span>
              <UserX className="w-3.5 h-3.5" />
            </div>
            <div className="text-xl font-bold text-zinc-900 dark:text-white">{stats.inactive}</div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-3 shadow-2xs flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, department, or job title..."
              className="w-full pl-9 pr-8 py-2 text-xs bg-zinc-50 dark:bg-slate-800/60 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-48">
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full text-xs py-2 px-3 bg-zinc-50 dark:bg-slate-800/60 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
              >
                <option value="ALL">All Roles</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            {(searchQuery || selectedRole !== 'ALL' || statusFilter !== 'ALL') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedRole('ALL');
                  setStatusFilter('ALL');
                }}
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white shrink-0"
              >
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Members Table */}
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs">
          <div className="divide-y divide-zinc-100 dark:divide-slate-800">
            {filteredUsers.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <Users className="w-8 h-8 text-zinc-300 dark:text-slate-600 mx-auto" />
                <p className="text-xs text-zinc-500 dark:text-slate-400">No members match your current filters.</p>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedRole('ALL');
                    setStatusFilter('ALL');
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              filteredUsers.map((u) => (
                <div
                  key={u.id}
                  onClick={() => {
                    setSelectedUserForDetail(u);
                    navigateTo('tenant-admin-user-detail');
                  }}
                  className="py-3 px-4 flex items-center justify-between gap-3 hover:bg-zinc-50 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <UserAvatar user={u} size="md" showStatus />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-zinc-900 dark:text-slate-100 truncate">
                          {u.name}
                        </span>
                        {u.department && (
                          <span className="hidden md:inline-block text-[10px] text-zinc-500 dark:text-slate-400 bg-zinc-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                            {u.department}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-slate-400 truncate mt-0.5">
                        {u.email}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        u.status === 'ACTIVE'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60'
                          : u.status === 'INVITED'
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/60'
                          : 'bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 border-zinc-200 dark:border-slate-700'
                      }`}
                    >
                      {u.status}
                    </span>

                    <RoleBadge role={u.role} />

                    <button
                      type="button"
                      title="Change Role"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTargetUserForRoleChange(u);
                        setIsChangeRoleOpen(true);
                      }}
                      className="p-1.5 text-zinc-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-md transition-colors"
                    >
                      <UserCog className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Change Password"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTargetUserForPasswordChange(u);
                        setIsChangePasswordOpen(true);
                      }}
                      className="p-1.5 text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-md transition-colors"
                    >
                      <Key className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
