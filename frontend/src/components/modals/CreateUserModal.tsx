import React, { useState, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import {
  UserPlus,
  X,
  ShieldCheck,
  Sliders,
  Key,
  RefreshCw,
  Check,
  Copy,
  Sparkles,
  Info,
  CheckSquare,
  Square,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '../common/Button';

interface PermissionItem {
  id?: string;
  name: string;
  description: string;
  module?: string;
  action?: string;
}

interface PermissionCategory {
  category: string;
  permissions: PermissionItem[];
}

const DEFAULT_PERMISSION_CATEGORIES: PermissionCategory[] = [
  {
    category: 'Tasks & Sub-tasks',
    permissions: [
      { name: 'issue.view', description: 'View tenant issues, tickets, and child work items' },
      { name: 'issue.create', description: 'Create new user stories, bugs, epics, and tasks' },
      { name: 'issue.update', description: 'Edit descriptions, story points, and transition issue states' },
      { name: 'issue.edit_own', description: 'Edit work items assigned to self' },
      { name: 'issue.edit_all', description: 'Edit any work item across the tenant' },
      { name: 'issue.assign', description: 'Assign or reassign tasks & sub-tasks to any member' },
      { name: 'issue.delete', description: 'Delete work items permanently' },
      { name: 'subtask.manage', description: 'Add, update, and decompose Azure DevOps sub-tasks' },
    ],
  },
  {
    category: 'Sprints & Boards',
    permissions: [
      { name: 'sprint.view', description: 'View sprint boards and iteration cadences' },
      { name: 'sprint.manage', description: 'Create, start, and complete sprints' },
      { name: 'board.reorder', description: 'Drag-and-drop reorder backlog & board cards' },
    ],
  },
  {
    category: 'Projects',
    permissions: [
      { name: 'project.view', description: 'Browse and view tenant project spaces' },
      { name: 'project.create', description: 'Create new project spaces and keys' },
      { name: 'project.update', description: 'Modify project details, leads, and workflows' },
      { name: 'project.delete', description: 'Archive or permanently delete project workspaces' },
    ],
  },
  {
    category: 'Teams & Collaboration',
    permissions: [
      { name: 'team.view', description: 'View team members and roster' },
      { name: 'comments.create', description: 'Post discussion notes and work logs' },
      { name: 'attachments.upload', description: 'Upload attachments and specifications' },
    ],
  },
  {
    category: 'Identity & Access',
    permissions: [
      { name: 'user.view', description: 'Browse and view workspace member profiles' },
      { name: 'user.manage', description: 'Invite members, modify accounts, and deactivate users' },
      { name: 'role.view', description: 'View tenant custom roles and permission maps' },
      { name: 'role.manage', description: 'Create, edit, and assign custom tenant roles' },
    ],
  },
  {
    category: 'Workspace & Compliance',
    permissions: [
      { name: 'tenant.update', description: 'Modify organization vanity domain, name, and timezone' },
      { name: 'tenant.billing', description: 'Manage billing subscriptions and invoices' },
      { name: 'audit.view', description: 'Inspect workspace security audit logs and member events' },
      { name: 'audit.export', description: 'Export compliance and security audit logs to CSV/JSON' },
      { name: 'settings.update', description: 'Configure integrations, webhooks, and default settings' },
    ],
  },
];

const PRESET_ROLES_CONFIG = [
  {
    id: 'developer',
    name: 'Contributor / Developer',
    badge: 'Popular',
    color: 'border-blue-500/40 bg-blue-500/5 text-blue-400',
    description: 'View tenant projects, edit assigned tasks, create & track sub-tasks, log work, and update work states.',
    permissionsCount: 8,
    highlight: 'Ideal for day-to-day engineers and task executors',
  },
  {
    id: 'manager',
    name: 'Project Lead / Manager',
    badge: 'Leadership',
    color: 'border-purple-500/40 bg-purple-500/5 text-purple-400',
    description: 'Full project management rights: create sprints, manage backlogs, assign any task, edit milestones and roadmaps.',
    permissionsCount: 15,
    highlight: 'Full project control and team workload delegation',
  },
  {
    id: 'admin',
    name: 'Workspace Administrator',
    badge: 'Tenant Admin',
    color: 'border-emerald-500/40 bg-emerald-500/5 text-emerald-400',
    description: 'Full workspace administration: manage employees, teams, custom roles, project settings, and iteration cadences within this tenant.',
    permissionsCount: 20,
    highlight: 'Complete tenant administration privileges (isolated to this workspace)',
  },
  {
    id: 'devops',
    name: 'DevOps / Release Engineer',
    badge: 'Operations',
    color: 'border-amber-500/40 bg-amber-500/5 text-amber-400',
    description: 'Manage work items, deployments, build tags, infrastructure sub-tasks, and cross-board sprint assignments.',
    permissionsCount: 11,
    highlight: 'Specialized for CI/CD, operations, and release management',
  },
  {
    id: 'viewer',
    name: 'Viewer / Stakeholder',
    badge: 'Read-only',
    color: 'border-zinc-500/40 bg-zinc-500/5 text-zinc-400',
    description: 'Read-only access to boards, roadmaps, sprint burndowns, and progress charts. Cannot mutate tasks.',
    permissionsCount: 4,
    highlight: 'External stakeholders and audit-only observers',
  },
];

export const CreateUserModal: React.FC = () => {
  const {
    isCreateUserOpen,
    setIsCreateUserOpen,
    createUser,
    teams,
    roles,
    fetchPermissions,
  } = useUI();

  // Basic Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [jobTitle, setJobTitle] = useState('Software Engineer');
  const [department, setDepartment] = useState('Engineering');
  const [teamId, setTeamId] = useState(teams[0]?.id || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);

  // Permission Mode: 'preset' vs 'custom'
  const [permissionMode, setPermissionMode] = useState<'preset' | 'custom'>('preset');
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [selectedPresetRole, setSelectedPresetRole] = useState<'developer' | 'manager' | 'devops' | 'viewer' | 'admin'>('developer');

  // Custom Matrix State
  const [permissionCategories, setPermissionCategories] = useState<PermissionCategory[]>(DEFAULT_PERMISSION_CATEGORIES);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([
    'issue.view',
    'issue.create',
    'issue.edit_own',
    'issue.assign',
    'subtask.manage',
    'sprint.view',
    'project.view',
    'team.view',
    'comments.create',
  ]);

  const [loading, setLoading] = useState(false);

  // Helper to generate secure password
  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let rand = '';
    for (let i = 0; i < 8; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const pwd = `Pulse@${rand}1`;
    setPassword(pwd);
  };

  useEffect(() => {
    if (isCreateUserOpen) {
      if (!password) {
        generatePassword();
      }
      if (teams.length > 0 && !teamId) {
        setTeamId(teams[0].id);
      }
      if (roles.length > 0 && !selectedRoleId) {
        const defaultRole =
          roles.find((r) => !r.isSystem && r.name.toLowerCase().includes('developer')) ||
          roles.find((r) => !r.isSystem) ||
          roles[0];
        if (defaultRole) {
          setSelectedRoleId(defaultRole.id);
        }
      }

      // Attempt to load live permissions from backend
      fetchPermissions().then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPermissionCategories(data);
        }
      });
    }
  }, [isCreateUserOpen, teams, roles]);

  if (!isCreateUserOpen) return null;

  const handleCopyPassword = () => {
    navigator.clipboard.writeText(password);
    setCopiedPassword(true);
    setTimeout(() => setCopiedPassword(false), 2000);
  };

  const togglePermission = (permName: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permName) ? prev.filter((p) => p !== permName) : [...prev, permName]
    );
  };

  const toggleCategoryAll = (category: PermissionCategory) => {
    const catPermNames = category.permissions.map((p) => p.name);
    const allSelected = catPermNames.every((p) => selectedPermissions.includes(p));
    if (allSelected) {
      setSelectedPermissions((prev) => prev.filter((p) => !catPermNames.includes(p)));
    } else {
      setSelectedPermissions((prev) => Array.from(new Set([...prev, ...catPermNames])));
    }
  };

  const selectAllPermissions = () => {
    const all = permissionCategories.flatMap((c) => c.permissions.map((p) => p.name));
    setSelectedPermissions(all);
  };

  const clearAllPermissions = () => {
    setSelectedPermissions([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;

    setLoading(true);
    try {
      const parts = fullName.trim().split(' ');
      const firstName = parts[0] || '';
      const lastName = parts.slice(1).join(' ') || '';

      const selectedRoleObj = roles.find((r) => r.id === selectedRoleId);

      await createUser({
        firstName,
        lastName,
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        jobTitle: jobTitle.trim() || selectedRoleObj?.name || 'Developer',
        department: department.trim(),
        teamId: teamId || undefined,
        password: password || undefined,
        roleId: permissionMode === 'preset' ? (selectedRoleId || undefined) : undefined,
        role: permissionMode === 'preset' ? (selectedRoleObj?.name || selectedPresetRole) : undefined,
        presetRole: permissionMode === 'preset' ? (selectedRoleObj?.name || selectedPresetRole) : undefined,
        customPermissions: permissionMode === 'custom' ? selectedPermissions : undefined,
        status: 'ACTIVE',
      });

      // Reset and close
      setFullName('');
      setEmail('');
      setPassword('');
      setSelectedRoleId('');
      setIsCreateUserOpen(false);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-3xl my-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/80 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-zinc-900 dark:text-zinc-100 animate-in fade-in zoom-in-98 duration-150">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-950/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                Add Workspace Employee
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  Tenant Member
                </span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Provision a new team member with preset role privileges or granular permission rules
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateUserOpen(false)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Section 1: Member Identity */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              <span>1. Employee Information</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Liam Sterling"
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-300 dark:border-zinc-700 rounded-lg text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Work Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="liam.sterling@company.com"
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-300 dark:border-zinc-700 rounded-lg text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Job Title</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Senior Backend Engineer"
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-300 dark:border-zinc-700 rounded-lg text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Department / Team</label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={teamId}
                    onChange={(e) => setTeamId(e.target.value)}
                    className="w-full px-2.5 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                  >
                    {teams.map((t) => (
                      <option key={t.id} value={t.id} className="bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white">
                        {t.name}
                      </option>
                    ))}
                    {teams.length === 0 && <option value="">No Team</option>}
                  </select>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Department"
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Temporary Password */}
          <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-200 dark:border-zinc-800 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-zinc-400" />
                Temporary Access Password
              </label>
              <button
                type="button"
                onClick={generatePassword}
                className="text-[11px] text-blue-600 dark:text-blue-400 hover:text-blue-500 flex items-center gap-1 cursor-pointer font-medium"
              >
                <RefreshCw className="w-3 h-3" />
                Auto-generate secure key
              </button>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Set login password..."
                  className="w-full px-3 py-1.5 pr-20 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-md text-xs font-mono text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-xs px-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <button
                type="button"
                onClick={handleCopyPassword}
                disabled={!password}
                className="px-3 py-1.5 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 rounded-md text-xs text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                {copiedPassword ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              The employee can use this credential to log in directly to this workspace at <code className="text-zinc-700 dark:text-zinc-300 font-mono">/login</code>.
            </p>
          </div>

          {/* Section 3: Permission Mode Selector */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                <span>2. Access Control & Permissions</span>
              </div>

              {/* Mode Toggle */}
              <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs">
                <button
                  type="button"
                  onClick={() => setPermissionMode('preset')}
                  className={`px-3 py-1 rounded-md font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    permissionMode === 'preset'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Preset Role
                </button>
                <button
                  type="button"
                  onClick={() => setPermissionMode('custom')}
                  className={`px-3 py-1 rounded-md font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    permissionMode === 'custom'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  Custom Permissions Matrix
                </button>
              </div>
            </div>

            {/* TAB 1: WORKSPACE ROLES (ALL STANDARD + CUSTOM ROLES) */}
            {permissionMode === 'preset' && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">
                  <span>Available Roles ({roles.length > 0 ? roles.length : PRESET_ROLES_CONFIG.length}):</span>
                  <span>Select any standard role or custom role created for this workspace</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                  {roles.length > 0 ? (
                    roles.map((role) => {
                      const isSelected = selectedRoleId === role.id;
                      const isSystem = role.isSystem;
                      const lowerName = role.name.toLowerCase();

                      let badgeText = 'Custom Role';
                      let badgeColor = 'border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300';
                      let highlight = 'Custom permission set configured in Tenant Custom Roles';

                      if (isSystem || lowerName.includes('admin')) {
                        badgeText = 'Workspace Admin';
                        badgeColor = 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400';
                        highlight = 'Full workspace administrative access and settings control';
                      } else if (lowerName.includes('manager') || lowerName.includes('lead')) {
                        badgeText = 'Leadership';
                        badgeColor = 'border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400';
                        highlight = 'Sprint iterations, backlog grooming, and team workload delegation';
                      } else if (lowerName.includes('developer') || lowerName.includes('contributor')) {
                        badgeText = 'Popular';
                        badgeColor = 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-400';
                        highlight = 'Execute tasks, decompose sub-tasks, and log sprint work';
                      } else if (lowerName.includes('devops') || lowerName.includes('release')) {
                        badgeText = 'Operations';
                        badgeColor = 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400';
                        highlight = 'Deployments, infrastructure sub-tasks, and release tags';
                      } else if (lowerName.includes('viewer') || lowerName.includes('stakeholder')) {
                        badgeText = 'Read-only';
                        badgeColor = 'border-zinc-400/40 bg-zinc-500/10 text-zinc-600 dark:text-zinc-400';
                        highlight = 'Audit & observer access to boards, metrics, and roadmaps';
                      }

                      return (
                        <div
                          key={role.id}
                          onClick={() => setSelectedRoleId(role.id)}
                          className={`relative p-3.5 rounded-xl border transition-all cursor-pointer ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-500/10 ring-1 ring-blue-500 shadow-2xs'
                              : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-800/40 hover:bg-zinc-100/60 dark:hover:bg-zinc-800/70 hover:border-zinc-300 dark:hover:border-zinc-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                                  isSelected ? 'border-blue-500 bg-blue-500' : 'border-zinc-400 dark:border-zinc-600'
                                }`}
                              >
                                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                              </span>
                              <h4 className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                                {role.name}
                              </h4>
                            </div>
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${badgeColor}`}>
                              {badgeText}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed mb-2 pl-5 line-clamp-2">
                            {role.description || highlight}
                          </p>
                          <div className="pl-5 flex items-center gap-1.5 text-[10px] text-zinc-500 dark:text-zinc-400">
                            <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="truncate">{highlight}</span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    PRESET_ROLES_CONFIG.map((preset) => {
                      const isSelected = selectedPresetRole === preset.id;
                      return (
                        <div
                          key={preset.id}
                          onClick={() => setSelectedPresetRole(preset.id as any)}
                          className={`relative p-3.5 rounded-xl border transition-all cursor-pointer ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-500/10 ring-1 ring-blue-500'
                              : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-800/40 hover:bg-zinc-100/60 dark:hover:bg-zinc-800/70 hover:border-zinc-300 dark:hover:border-zinc-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                  isSelected ? 'border-blue-500 bg-blue-500' : 'border-zinc-400 dark:border-zinc-600'
                                }`}
                              >
                                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                              </span>
                              <h4 className="text-xs font-semibold text-zinc-900 dark:text-white">{preset.name}</h4>
                            </div>
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${preset.color}`}>
                              {preset.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed mb-2 pl-5">
                            {preset.description}
                          </p>
                          <div className="pl-5 flex items-center gap-1 text-[10px] text-zinc-500 dark:text-zinc-400">
                            <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            <span>{preset.highlight}</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: CUSTOM PERMISSIONS MATRIX */}
            {permissionMode === 'custom' && (
              <div className="space-y-4 pt-1">
                <div className="flex items-center justify-between px-1">
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-zinc-400" />
                    Select exact capabilities granted to this user. A custom tenant role will be generated.
                  </p>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={selectAllPermissions}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
                    >
                      Select All
                    </button>
                    <span className="text-zinc-300 dark:text-zinc-600">|</span>
                    <button
                      type="button"
                      onClick={clearAllPermissions}
                      className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="space-y-3 max-h-72 overflow-y-auto pr-1 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 bg-zinc-50/40 dark:bg-zinc-950/30">
                  {permissionCategories.map((category) => {
                    const allCatSelected = category.permissions.every((p) =>
                      selectedPermissions.includes(p.name)
                    );
                    const someCatSelected =
                      !allCatSelected &&
                      category.permissions.some((p) => selectedPermissions.includes(p.name));

                    return (
                      <div key={category.category} className="space-y-2 border-b border-zinc-200 dark:border-zinc-800/80 pb-3 last:border-b-0">
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => toggleCategoryAll(category)}
                            className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                          >
                            {allCatSelected ? (
                              <CheckSquare className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                            ) : someCatSelected ? (
                              <div className="w-3.5 h-3.5 rounded-xs border border-blue-600 dark:border-blue-400 bg-blue-500/20 flex items-center justify-center">
                                <span className="w-1.5 h-0.5 bg-blue-600 dark:bg-blue-400" />
                              </div>
                            ) : (
                              <Square className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
                            )}
                            <span>{category.category}</span>
                          </button>
                          <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono">
                            {category.permissions.filter((p) => selectedPermissions.includes(p.name)).length} of{' '}
                            {category.permissions.length} enabled
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-5">
                          {category.permissions.map((perm) => {
                            const isChecked = selectedPermissions.includes(perm.name);
                            return (
                              <label
                                key={perm.name}
                                className={`flex items-start gap-2 p-2 rounded-md border text-xs cursor-pointer transition-colors ${
                                  isChecked
                                    ? 'border-blue-500/40 bg-blue-50/60 dark:bg-blue-500/5 text-zinc-900 dark:text-zinc-200'
                                    : 'border-zinc-200 dark:border-zinc-800/60 bg-white dark:bg-zinc-900/40 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/30'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => togglePermission(perm.name)}
                                  className="mt-0.5 rounded border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-blue-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="font-mono text-[11px] font-medium text-zinc-900 dark:text-white">
                                    {perm.name}
                                  </div>
                                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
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
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              {permissionMode === 'preset' ? (
                <span>
                  Role preset:{' '}
                  <strong className="text-blue-600 dark:text-blue-400 font-semibold">
                    {PRESET_ROLES_CONFIG.find((p) => p.id === selectedPresetRole)?.name}
                  </strong>
                </span>
              ) : (
                <span>
                  Custom matrix:{' '}
                  <strong className="text-blue-600 dark:text-blue-400 font-semibold">{selectedPermissions.length}</strong>{' '}
                  permissions active
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setIsCreateUserOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={loading || !fullName.trim() || !email.trim()}
              >
                {loading ? 'Adding Employee...' : 'Add Employee'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
