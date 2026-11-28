'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback } from 'react';
import {
  Workspace,
  User,
  Team,
  Project,
  Epic,
  Sprint,
  Issue,
  NotificationItem,
  RoleDef,
  PageId,
  IssueStatus,
  Priority,
  IssueType,
  AuthRole,
  Tenant,
  PlatformUser,
  PlatformAuditLog,
  RolePermission,
  Subtask,
  TenantAdminUser,
  GlobalSeedRole,
  PlatformPermissionDef,
  TenantBackup,
} from '@/types';
import {
  api,
  setAuthToken,
  setRefreshToken,
  setHeaderTenantId,
  getAuthToken,
  getRefreshToken,
  clearAuthTokens,
  onAuthExpired,
  refreshTokens,
} from '@/api/client';

export interface Toast {
  id: string;
  title?: string;
  description?: string;
  message?: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface ConfirmationDialogConfig {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void;
}

interface UIContextType {
  // Auth & Role Persona
  isInitializing: boolean;
  authRole: AuthRole;
  setAuthRole: (role: AuthRole) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (loggedIn: boolean) => void;
  login: (email: string, pass: string, portal?: AuthRole, tenantId?: string, tenantSlug?: string) => Promise<boolean>;
  loginAs: (role: AuthRole, tenantId?: string) => Promise<void>;
  logout: () => void;

  // Platform & Multi-Tenant (Super Admin)
  tenants: Tenant[];
  activeTenant: Tenant;
  setActiveTenant: (tenant: Tenant) => void;
  selectedTenantId: string;
  setSelectedTenantId: (id: string) => void;
  createTenant: (data: Partial<Tenant>) => Promise<Tenant>;
  updateTenant: (id: string, updates: Partial<Tenant>) => Promise<void>;
  suspendTenant: (id: string) => Promise<void>;
  activateTenant: (id: string) => Promise<void>;
  deleteTenant: (id: string) => Promise<void>;
  provisionTenantAdmin: (tenantId: string, data: { email: string; name?: string; password?: string; jobTitle?: string; tenantId?: string }) => Promise<any>;
  impersonateTenantAdmin: (tenantId: string) => Promise<void>;
  exitImpersonation: () => Promise<void>;
  isImpersonating: boolean;
  impersonatedTenant: Tenant | null;
  isProvisionAdminOpen: boolean;
  setIsProvisionAdminOpen: (open: boolean) => void;
  targetTenantForAdminProvision: Tenant | null;
  setTargetTenantForAdminProvision: (tenant: Tenant | null) => void;

  // Platform Users & Audits (Super Admin)
  platformUsers: PlatformUser[];
  platformAuditLogs: PlatformAuditLog[];
  createPlatformUser: (data: Partial<PlatformUser>) => Promise<void>;
  addPlatformAuditLog: (action: string, resource: string, details?: string, status?: 'Success' | 'Failure' | 'Warning') => void;

  // Super Admin: Tenant Admin Users & Seed Roles
  tenantAdmins: TenantAdminUser[];
  seedRoles: GlobalSeedRole[];
  platformPermissions: PlatformPermissionDef[];
  fetchTenantAdmins: () => Promise<TenantAdminUser[]>;
  updateTenantAdminStatus: (userId: string, status: 'ACTIVE' | 'INACTIVE') => Promise<void>;
  updateTenantAdminPermissions: (userId: string, permissions: string[]) => Promise<void>;
  resetTenantAdminPassword: (userId: string, newPassword?: string) => Promise<{ temporaryPassword?: string; message: string }>;
  createTenantAdmin: (data: { tenantId: string; email: string; name: string; jobTitle?: string; password?: string }) => Promise<any>;
  fetchSeedRolesAndPermissions: () => Promise<{ roles: GlobalSeedRole[]; permissions: PlatformPermissionDef[] }>;
  updateSeedRole: (roleId: string, data: { name?: string; description?: string; permissions?: string[] }) => Promise<void>;
  createSeedRole: (data: { name: string; description: string; permissions: string[] }) => Promise<void>;
  syncSeedRolesToTenant: (tenantId: string) => Promise<{ count: number }>;

  // Workspace & Navigation
  workspaces: Workspace[];
  activeWorkspace: Workspace;
  setActiveWorkspace: (ws: Workspace) => void;
  currentPage: PageId;
  setCurrentPage: (page: PageId) => void;
  navigateTo: (page: PageId, projectId?: string) => void;

  // Projects
  projects: Project[];
  activeProjectId: string;
  activeProject: Project | undefined;
  setActiveProjectId: (id: string) => void;
  createProject: (data: Partial<Project> & { memberIds?: string[] }) => Promise<Project>;
  updateProject: (id: string, data: Partial<Project> & { memberIds?: string[] }) => Promise<Project>;
  addProjectMember: (projectId: string, userId: string, role?: string) => Promise<void>;
  removeProjectMember: (projectId: string, userId: string) => Promise<void>;
  isManageProjectAccessOpen: boolean;
  setIsManageProjectAccessOpen: (open: boolean) => void;
  targetProjectForAccess: Project | null;
  setTargetProjectForAccess: (p: Project | null) => void;
  openManageProjectAccess: (project: Project) => void;

  // Tenant Users & Teams (Tenant Admin & User)
  currentUser: User;
  setCurrentUser: (user: User) => void;
  users: User[];
  teams: Team[];
  createTeam: (data: {
    name: string;
    description?: string;
    leadId?: string;
    memberIds?: string[];
    capacityPoints?: number;
  }) => Promise<Team>;
  addTeamMember: (teamId: string, userId: string) => Promise<void>;
  removeTeamMember: (teamId: string, userId: string) => Promise<void>;
  deleteTeam: (teamId: string) => Promise<void>;
  hasPermission: (permissionCode: string) => boolean;
  createUser: (data: {
    firstName?: string;
    lastName?: string;
    fullName?: string;
    email: string;
    role?: string;
    roleId?: string;
    presetRole?: string;
    customPermissions?: string[];
    teamId?: string;
    department?: string;
    jobTitle?: string;
    password?: string;
    status?: 'ACTIVE' | 'INVITED' | 'INACTIVE';
  }) => Promise<User>;
  inviteUsers: (emails: string[], role: string, teamId: string) => Promise<any[]>;
  updateUser: (id: string, updates: Partial<User>) => Promise<void>;
  deactivateUser: (id: string) => Promise<void>;
  changeUserRole: (userId: string, newRole: string) => Promise<void>;
  changeUserPassword: (userId: string, newPassword?: string) => Promise<{ temporaryPassword?: string; message: string }>;

  // Roles & Permissions (Tenant Admin)
  roles: RoleDef[];
  createRole: (data: { name: string; description: string; permissions: RolePermission[] }) => Promise<RoleDef>;
  updateRole: (id: string, updates: Partial<RoleDef>) => Promise<void>;
  deleteRole: (id: string) => Promise<void>;
  fetchPermissions: () => Promise<any>;

  // Sprints & Epics
  sprints: Sprint[];
  epics: Epic[];
  createSprint: (data: Partial<Sprint>) => Promise<void>;
  startSprint: (sprintId: string) => Promise<void>;
  completeSprint: (sprintId: string, targetSprintId?: string | null) => Promise<void>;

  // Tenant Backups & Disaster Recovery
  backups: TenantBackup[];
  fetchBackups: () => Promise<TenantBackup[]>;
  createBackup: () => Promise<TenantBackup>;
  restoreBackup: (backupId: string, confirmationPhrase: string) => Promise<any>;
  uploadAndRestoreBackup: (file: File, confirmationPhrase: string) => Promise<any>;
  deleteBackup: (backupId: string) => Promise<void>;

  // Issues & Backlog Reordering
  issues: Issue[];
  selectedIssueId: string | null;
  setSelectedIssueId: (id: string | null) => void;
  createIssue: (data: Partial<Issue>) => Promise<Issue>;
  updateIssue: (id: string, updates: Partial<Issue>) => Promise<void>;
  bulkEstimate: (estimates: Array<{ issueId: string; storyPoints: number }>) => Promise<void>;
  moveIssuePosition: (issueId: string, newPosition: number, targetSprintId?: string | null) => Promise<void>;
  deleteIssue: (id: string) => Promise<void>;
  moveIssueStatus: (issueId: string, newStatus: IssueStatus) => Promise<void>;
  addCommentToIssue: (issueId: string, content: string) => Promise<void>;
  toggleSubtask: (issueId: string, subtaskId: string) => Promise<void>;
  addSubtask: (issueId: string, subtaskData: string | Partial<Subtask>) => Promise<void>;
  updateSubtask: (issueId: string, subtaskId: string, data: Partial<Subtask>) => Promise<void>;
  deleteSubtask: (issueId: string, subtaskId: string) => Promise<void>;

  // Notifications
  notifications: NotificationItem[];
  unreadNotifCount: number;
  markNotificationAsRead: (id: string) => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;

  // Active Selected Entity for Detail Pages / Drawers
  selectedTenantForDetail: Tenant | null;
  setSelectedTenantForDetail: (tenant: Tenant | null) => void;
  selectedUserForDetail: User | null;
  setSelectedUserForDetail: (user: User | null) => void;
  selectedRoleForDetail: RoleDef | null;
  setSelectedRoleForDetail: (role: RoleDef | null) => void;

  // Modals & Drawers State
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  isGlobalSearchOpen: boolean;
  setIsGlobalSearchOpen: (open: boolean) => void;
  isQuickCreateOpen: boolean;
  setIsQuickCreateOpen: (open: boolean) => void;
  isCreateProjectOpen: boolean;
  setIsCreateProjectOpen: (open: boolean) => void;
  isCreateSprintOpen: boolean;
  setIsCreateSprintOpen: (open: boolean) => void;
  isCreateTenantOpen: boolean;
  setIsCreateTenantOpen: (open: boolean) => void;
  isCreateTeamOpen: boolean;
  setIsCreateTeamOpen: (open: boolean) => void;
  isCreateUserOpen: boolean;
  setIsCreateUserOpen: (open: boolean) => void;
  isInviteUserOpen: boolean;
  setIsInviteUserOpen: (open: boolean) => void;
  isCreateRoleOpen: boolean;
  setIsCreateRoleOpen: (open: boolean) => void;
  isChangeRoleOpen: boolean;
  setIsChangeRoleOpen: (open: boolean) => void;
  targetUserForRoleChange: User | null;
  setTargetUserForRoleChange: (user: User | null) => void;
  isChangePasswordOpen: boolean;
  setIsChangePasswordOpen: (open: boolean) => void;
  targetUserForPasswordChange: User | null;
  setTargetUserForPasswordChange: (user: User | null) => void;
  isNotificationsDrawerOpen: boolean;
  setIsNotificationsDrawerOpen: (open: boolean) => void;

  // Generic Confirmation Dialog
  confirmationDialog: ConfirmationDialogConfig;
  showConfirmation: (config: Omit<ConfirmationDialogConfig, 'isOpen'>) => void;
  hideConfirmation: () => void;

  // Toasts
  toasts: Toast[];
  addToast: (
    messageOrOptions: string | { title?: string; description?: string; message?: string; type?: 'info' | 'success' | 'warning' | 'error' },
    type?: 'info' | 'success' | 'warning' | 'error'
  ) => void;
  removeToast: (id: string) => void;

  // Shell UI
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  isMobileSidebarOpen: boolean;
  setIsMobileSidebarOpen: (open: boolean) => void;
  toggleMobileSidebar: () => void;

  // Theme (Dark / Light Mode)
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export const UIProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Auth & Persona State
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [authRole, setAuthRoleState] = useState<AuthRole>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('pm_auth_role') as AuthRole;
      if (cached) return cached;
    }
    return 'TENANT_ADMIN';
  });
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return Boolean(localStorage.getItem('pm_auth_token') || localStorage.getItem('pm_refresh_token'));
    }
    return false;
  });

  const setAuthRole = useCallback((role: AuthRole) => {
    setAuthRoleState(role);
    if (typeof window !== 'undefined') {
      localStorage.setItem('pm_auth_role', role);
    }
  }, []);

  // Theme State (Dark / Light)
  const [theme, setThemeState] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('pm_theme') as 'light' | 'dark';
      if (cached === 'light' || cached === 'dark') {
        setThemeState(cached);
        if (cached === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      } else {
        document.documentElement.classList.add('dark');
      }
    }
  }, []);

  const setTheme = useCallback((newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('pm_theme', newTheme);
      if (newTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  // Multi-Tenant Platform State
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [activeTenant, setActiveTenant] = useState<Tenant>({
    id: '00000000-0000-0000-0000-000000000001',
    name: 'Acme Technologies',
    slug: 'acme-technologies',
    domain: 'acme.internal',
    plan: 'Enterprise',
    status: 'ACTIVE',
    ownerName: 'Sarah Chen',
    ownerEmail: 'sarah.chen@acme.internal',
    timezone: 'America/Los_Angeles (UTC-7)',
    userCount: 124,
    maxUsers: 250,
    projectCount: 18,
    teamCount: 12,
    storageUsedGb: 84.2,
    storageLimitGb: 500,
    monthlyActiveUsers: 118,
    createdAt: '2025-01-15',
    lastActivity: 'Just now',
    billingCycle: 'Annual',
    mfaEnforced: true,
    ssoEnabled: true,
  });
  const [selectedTenantId, setSelectedTenantId] = useState<string>('00000000-0000-0000-0000-000000000001');
  const [platformUsers, setPlatformUsers] = useState<PlatformUser[]>([]);
  const [platformAuditLogs, setPlatformAuditLogs] = useState<PlatformAuditLog[]>([]);
  const [tenantAdmins, setTenantAdmins] = useState<TenantAdminUser[]>([]);
  const [seedRoles, setSeedRoles] = useState<GlobalSeedRole[]>([]);
  const [platformPermissions, setPlatformPermissions] = useState<PlatformPermissionDef[]>([]);

  // Workspaces & Navigation
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace>({
    id: 'ws-acme',
    name: 'Acme Technologies',
    slug: 'acme-tech',
    plan: 'ENTERPRISE',
    logoText: 'AC',
    domain: 'acme.internal',
  });
  const [currentPage, setCurrentPageState] = useState<PageId>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('pm_current_page') as PageId;
      if (cached && !['landing', 'login', 'tenant-admin-login', 'super-admin-login'].includes(cached)) return cached;
    }
    return 'dashboard';
  });

  const setCurrentPage = useCallback((page: PageId) => {
    setCurrentPageState(page);
    if (typeof window !== 'undefined') {
      localStorage.setItem('pm_current_page', page);
    }
  }, []);

  const [activeProjectId, setActiveProjectId] = useState<string>('');

  // Entities
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User>({
    id: 'usr-1',
    name: 'Sarah Chen',
    email: 'admin@system.com',
    role: 'Administrator',
    teamId: 'team-frontend',
    status: 'ACTIVE',
    lastActivity: 'Just now',
    initials: 'SC',
  });
  const [teams, setTeams] = useState<Team[]>([]);
  const [roles, setRoles] = useState<RoleDef[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [epics, setEpics] = useState<Epic[]>([]);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Active Detail Targets
  const [selectedTenantForDetail, setSelectedTenantForDetail] = useState<Tenant | null>(null);
  const [selectedUserForDetail, setSelectedUserForDetail] = useState<User | null>(null);
  const [selectedRoleForDetail, setSelectedRoleForDetail] = useState<RoleDef | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [targetUserForRoleChange, setTargetUserForRoleChange] = useState<User | null>(null);
  const [targetUserForPasswordChange, setTargetUserForPasswordChange] = useState<User | null>(null);

  // Modals
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState<boolean>(false);
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState<boolean>(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState<boolean>(false);
  const [isManageProjectAccessOpen, setIsManageProjectAccessOpen] = useState<boolean>(false);
  const [targetProjectForAccess, setTargetProjectForAccess] = useState<Project | null>(null);
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState<boolean>(false);
  const [isCreateSprintOpen, setIsCreateSprintOpen] = useState<boolean>(false);
  const [isCreateTenantOpen, setIsCreateTenantOpen] = useState<boolean>(false);
  const [isCreateUserOpen, setIsCreateUserOpen] = useState<boolean>(false);
  const [isInviteUserOpen, setIsInviteUserOpen] = useState<boolean>(false);
  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState<boolean>(false);
  const [isChangeRoleOpen, setIsChangeRoleOpen] = useState<boolean>(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState<boolean>(false);
  const [isNotificationsDrawerOpen, setIsNotificationsDrawerOpen] = useState<boolean>(false);
  const [isProvisionAdminOpen, setIsProvisionAdminOpen] = useState<boolean>(false);
  const [targetTenantForAdminProvision, setTargetTenantForAdminProvision] = useState<Tenant | null>(null);
  const [isImpersonating, setIsImpersonating] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const isImp = localStorage.getItem('pm_is_impersonating') === 'true';
      const hasSuperAdminBackup = Boolean(localStorage.getItem('pm_super_admin_token'));
      return isImp && hasSuperAdminBackup;
    }
    return false;
  });
  const [impersonatedTenant, setImpersonatedTenant] = useState<Tenant | null>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('pm_impersonated_tenant');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (_) { }
      }
    }
    return null;
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const toggleMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen((prev) => !prev);
  }, []);

  // Confirmation & Toast
  const [confirmationDialog, setConfirmationDialog] = useState<ConfirmationDialogConfig>({
    isOpen: false,
    title: '',
    description: '',
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    variant: 'primary',
    onConfirm: () => { },
  });
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((
    messageOrOptions: string | { title?: string; description?: string; message?: string; type?: 'info' | 'success' | 'warning' | 'error' },
    fallbackType: 'info' | 'success' | 'warning' | 'error' = 'info'
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    if (typeof messageOrOptions === 'string') {
      setToasts((prev) => [...prev, { id, message: messageOrOptions, type: fallbackType }]);
    } else {
      setToasts((prev) => [
        ...prev,
        {
          id,
          title: messageOrOptions.title,
          description: messageOrOptions.description,
          message: messageOrOptions.message || messageOrOptions.description || messageOrOptions.title || '',
          type: messageOrOptions.type || fallbackType,
        },
      ]);
    }
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, [removeToast]);

  // Register auto-refresh expiration listener
  useEffect(() => {
    const unsubscribe = onAuthExpired(() => {
      setIsLoggedIn(false);
      clearAuthTokens();
      setHeaderTenantId(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('pm_auth_role');
        localStorage.removeItem('pm_current_page');
        localStorage.removeItem('pm_super_admin_token');
        localStorage.removeItem('pm_super_admin_refresh_token');
      }
      setCurrentPage('login');
      addToast({
        title: 'Session Expired',
        description: 'Your session has expired. Please sign in again.',
        type: 'warning',
      });
    });
    return unsubscribe;
  }, [addToast, setCurrentPage]);

  const showConfirmation = (config: Omit<ConfirmationDialogConfig, 'isOpen'>) => {
    setConfirmationDialog({ ...config, isOpen: true });
  };
  const hideConfirmation = () => {
    setConfirmationDialog((prev) => ({ ...prev, isOpen: false }));
  };

  // Initial Auto-Login & Data Fetching
  const loadData = useCallback(async (explicitTenantId?: string, explicitRole?: AuthRole) => {
    if (!isLoggedIn) return;
    try {
      const currentRole = explicitRole || authRole;
      const targetTenantId =
        currentRole === 'SUPER_ADMIN'
          ? null
          : explicitTenantId || currentUser?.tenantId || activeTenant?.id;

      if (currentRole === 'SUPER_ADMIN') {
        setHeaderTenantId(null);
      } else {
        setHeaderTenantId(targetTenantId || null);
      }

      // Super Admin Data
      if (currentRole === 'SUPER_ADMIN') {
        const tenantRes = await api.get('/super-admin/tenants').catch(() => []);
        if (Array.isArray(tenantRes)) {
          setTenants(tenantRes);
          if (tenantRes.length > 0 && !selectedTenantForDetail) {
            setSelectedTenantForDetail(tenantRes[0]);
          }
        }
        const pUsers = await api.get('/super-admin/users').catch(() => []);
        if (Array.isArray(pUsers)) setPlatformUsers(pUsers);

        const logs = await api.get('/super-admin/audit-logs').catch(() => []);
        if (Array.isArray(logs)) setPlatformAuditLogs(logs);

        const admins = await api.get('/super-admin/admin-users').catch(() => []);
        if (Array.isArray(admins)) setTenantAdmins(admins);

        const seedRes = await api.get('/super-admin/seed-roles').catch(() => null);
        if (seedRes && Array.isArray(seedRes.roles)) {
          setSeedRoles(seedRes.roles);
          if (Array.isArray(seedRes.permissions)) setPlatformPermissions(seedRes.permissions);
        }
      }

      // Projects
      const projList = await api.get('/projects').catch(() => []);
      if (Array.isArray(projList)) {
        setProjects(projList);
        if (projList.length > 0) {
          if (!activeProjectId || !projList.some((p: any) => p.id === activeProjectId)) {
            setActiveProjectId(projList[0].id);
          }
        } else {
          setActiveProjectId('');
        }
      }

      // Teams & Tenant Users
      const teamList = await api.get('/teams').catch(() => []);
      if (Array.isArray(teamList)) setTeams(teamList);

      const userList = await api.get('/tenant/users').catch(() => []);
      if (Array.isArray(userList)) {
        setUsers(userList);
      }

      const roleList = await api.get('/tenant/roles').catch(() => []);
      if (Array.isArray(roleList)) setRoles(roleList);

      // Sprints & Issues
      const sprintList = await api.get('/sprints').catch(() => []);
      if (Array.isArray(sprintList)) setSprints(sprintList);

      const issueList = await api.get('/issues').catch(() => []);
      if (Array.isArray(issueList)) setIssues(issueList);

      // Notifications
      const notifList = await api.get('/notifications').catch(() => []);
      if (Array.isArray(notifList)) setNotifications(notifList);
    } catch (err: any) {
      console.warn('API sync connection error:', err?.message || err);
    }
  }, [isLoggedIn, authRole, activeTenant.id, activeProjectId, selectedTenantForDetail, currentUser?.tenantId]);

  // Real Login Method
  const login = async (
    email: string,
    pass: string,
    portal?: AuthRole,
    tenantId?: string,
    tenantSlug?: string,
  ): Promise<boolean> => {
    try {
      const loginRes = await api.post('/auth/login', {
        email: email.trim(),
        password: pass,
        portal,
        tenantId,
        tenantSlug,
      });

      if (loginRes?.accessToken) {
        setAuthToken(loginRes.accessToken);
        if (loginRes.refreshToken) {
          setRefreshToken(loginRes.refreshToken);
        }
        setIsLoggedIn(true);

        // Clear any previous impersonation session when directly signing in
        setIsImpersonating(false);
        setImpersonatedTenant(null);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('pm_is_impersonating');
          localStorage.removeItem('pm_impersonated_tenant');
          localStorage.removeItem('pm_super_admin_token');
          localStorage.removeItem('pm_super_admin_refresh_token');
        }

        const profile = await api.get('/auth/me').catch(() => loginRes.user);
        if (profile) {
          // Determine role persona - Super Admin CANNOT belong to a tenant
          const isSuper =
            !profile.tenantId &&
            (profile.authRole === 'SUPER_ADMIN' ||
              profile.roles?.includes('super_admin') ||
              email.toLowerCase().includes('superadmin'));
          const isTenantAdmin =
            Boolean(profile.tenantId) &&
            (profile.authRole === 'TENANT_ADMIN' ||
              profile.roles?.some((r: string) => r.toLowerCase().includes('admin')));

          setCurrentUser({
            id: profile.id || 'usr-1',
            name: profile.name || profile.fullName || 'User',
            email: profile.email || email,
            role: profile.roles?.[0] || 'User',
            teamId: profile.teamId || 'team-core',
            status: 'ACTIVE',
            lastActivity: 'Just now',
            initials: profile.initials || 'US',
            tenantId: profile.tenantId || null,
            authRole: profile.authRole || (isSuper ? 'SUPER_ADMIN' : isTenantAdmin ? 'TENANT_ADMIN' : 'USER'),
          });

          if (isSuper) {
            setAuthRole('SUPER_ADMIN');
            setCurrentPage('super-admin-dashboard');
            addToast({ title: 'Welcome Super Admin', description: `Logged in as ${profile.name || email}`, type: 'success' });
          } else if (isTenantAdmin) {
            setAuthRole('TENANT_ADMIN');
            setCurrentPage('tenant-admin-dashboard');
            addToast({ title: 'Welcome Workspace Admin', description: `Logged in as ${profile.name || email}`, type: 'success' });
          } else {
            setAuthRole('USER');
            setCurrentPage('dashboard');
            addToast({ title: 'Welcome Back', description: `Logged in as ${profile.name || email}`, type: 'success' });
          }

          const targetRole = isSuper ? 'SUPER_ADMIN' : isTenantAdmin ? 'TENANT_ADMIN' : 'USER';
          const targetHome = isSuper ? 'super-admin-dashboard' : isTenantAdmin ? 'tenant-admin-dashboard' : 'dashboard';
          if (typeof window !== 'undefined') {
            localStorage.setItem('pm_auth_role', targetRole);
            localStorage.setItem('pm_current_page', targetHome);
            if (profile.tenantId) {
              localStorage.setItem('pm_tenant_id', profile.tenantId);
            }
          }

          // If tenant user, bind active tenant directly to user's assigned tenant
          if (profile.tenantId) {
            setHeaderTenantId(profile.tenantId);
            if (loginRes.tenant) {
              setActiveTenant(loginRes.tenant);
            } else {
              let matchedTenant = tenants.find((t) => t.id === profile.tenantId);
              if (!matchedTenant) {
                const publicWorkspaces = await api.get('/auth/workspaces').catch(() => []);
                if (Array.isArray(publicWorkspaces) && publicWorkspaces.length > 0) {
                  setTenants(publicWorkspaces);
                  matchedTenant = publicWorkspaces.find((w: any) => w.id === profile.tenantId);
                }
              }
              if (matchedTenant) {
                setActiveTenant(matchedTenant);
              }
            }
          }
        }
        await loadData(profile?.tenantId);
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('Login error:', err);
      addToast({
        title: 'Authentication Error',
        description: err?.message || 'Invalid credentials. Please check your email and password.',
        type: 'error',
      });
      throw err;
    }
  };

  const loginAs = async (role: AuthRole, tenantId?: string) => {
    const emailMap: Record<AuthRole, string> = {
      SUPER_ADMIN: 'superadmin@system.com',
      TENANT_ADMIN: 'admin@system.com',
      USER: 'alex.rivera@acme.internal',
    };
    await login(emailMap[role], 'Admin@123');
  };

  const logout = async () => {
    try {
      const rfToken = getRefreshToken();
      await api.post('/auth/logout', { refreshToken: rfToken }).catch(() => { });
    } finally {
      clearAuthTokens();
      setHeaderTenantId(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('pm_auth_role');
        localStorage.removeItem('pm_current_page');
        localStorage.removeItem('pm_super_admin_token');
        localStorage.removeItem('pm_super_admin_refresh_token');
        localStorage.removeItem('pm_is_impersonating');
        localStorage.removeItem('pm_impersonated_tenant');
      }
      setIsImpersonating(false);
      setImpersonatedTenant(null);
      setIsLoggedIn(false);
      setCurrentPage('landing');
      setIssues([]);
      setProjects([]);
      setSprints([]);
      setTeams([]);
      setUsers([]);
      setActiveProjectId('');
      addToast({ title: 'Signed Out', description: 'You have been logged out.', type: 'info' });
    }
  };

  // Check initial session on mount
  useEffect(() => {
    const checkSession = async () => {
      // Load public workspaces for login dropdown
      try {
        const publicWorkspaces = await api.get('/auth/workspaces').catch(() => []);
        if (Array.isArray(publicWorkspaces) && publicWorkspaces.length > 0) {
          setTenants(publicWorkspaces);
          setActiveTenant((prev) => {
            const found = publicWorkspaces.find((w) => w.id === prev.id);
            return found || publicWorkspaces[0];
          });
        }
      } catch (_) { }

      const token = getAuthToken();
      const rfToken = getRefreshToken();
      const hasSuperBackup = typeof window !== 'undefined' && Boolean(localStorage.getItem('pm_super_admin_token'));
      if (!hasSuperBackup) {
        setIsImpersonating(false);
        setImpersonatedTenant(null);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('pm_is_impersonating');
          localStorage.removeItem('pm_impersonated_tenant');
        }
      }
      if (token || rfToken) {
        try {
          const profile = await api.get('/auth/me');
          if (profile) {
            setIsLoggedIn(true);
            setCurrentUser({
              id: profile.id,
              name: profile.name,
              email: profile.email,
              role: profile.roles?.[0] || 'User',
              teamId: profile.teamId || '',
              status: 'ACTIVE',
              lastActivity: 'Just now',
              initials: profile.initials || 'US',
              tenantId: profile.tenantId || null,
              authRole: profile.authRole || 'USER',
            });

            const isSuper =
              !profile.tenantId &&
              (profile.authRole === 'SUPER_ADMIN' ||
                profile.roles?.includes('super_admin') ||
                profile.email?.includes('superadmin'));
            const isTenantAdmin =
              Boolean(profile.tenantId) &&
              (profile.authRole === 'TENANT_ADMIN' ||
                profile.roles?.some((r: string) => r.toLowerCase().includes('admin')));

            if (profile.tenantId) {
              setHeaderTenantId(profile.tenantId);
              let matchedTenant = tenants.find((t) => t.id === profile.tenantId);
              if (!matchedTenant) {
                const publicWorkspaces = await api.get('/auth/workspaces').catch(() => []);
                if (Array.isArray(publicWorkspaces) && publicWorkspaces.length > 0) {
                  setTenants(publicWorkspaces);
                  matchedTenant = publicWorkspaces.find((w: any) => w.id === profile.tenantId);
                }
              }
              if (matchedTenant) {
                setActiveTenant(matchedTenant);
              }
            }

            const savedPage = typeof window !== 'undefined' ? (localStorage.getItem('pm_current_page') as PageId) : null;

            const invalidPages = ['landing', 'login', 'tenant-admin-login', 'super-admin-login', 'not-authorized'];

            if (isSuper) {
              setAuthRole('SUPER_ADMIN');
              const targetPage = savedPage && !invalidPages.includes(savedPage) ? savedPage : 'super-admin-dashboard';
              setCurrentPage(targetPage);
            } else if (isTenantAdmin) {
              setAuthRole('TENANT_ADMIN');
              const isSuperPage = savedPage?.startsWith('super-admin');
              const targetPage = savedPage && !isSuperPage && !invalidPages.includes(savedPage) ? savedPage : 'tenant-admin-dashboard';
              setCurrentPage(targetPage);
            } else {
              setAuthRole('USER');
              const isAdminPage = savedPage?.startsWith('super-admin') || savedPage?.startsWith('tenant-admin');
              const targetPage = savedPage && !isAdminPage && !invalidPages.includes(savedPage) ? savedPage : 'dashboard';
              setCurrentPage(targetPage);
            }

            await loadData(profile.tenantId);
          }
        } catch (_) {
          clearAuthTokens();
          if (typeof window !== 'undefined') {
            localStorage.removeItem('pm_auth_role');
            localStorage.removeItem('pm_current_page');
          }
          setIsLoggedIn(false);
          setCurrentPage('login');
        } finally {
          setIsInitializing(false);
        }
      } else {
        setIsLoggedIn(false);
        const savedPage = typeof window !== 'undefined' ? (localStorage.getItem('pm_current_page') as PageId) : null;
        if (savedPage && ['tenant-admin-login', 'super-admin-login'].includes(savedPage)) {
          setCurrentPage(savedPage);
        } else {
          setCurrentPage('login');
        }
        setIsInitializing(false);
      }
    };

    checkSession();
  }, []);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K / Ctrl+K: Command Palette
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }

      // Cmd+B / Ctrl+B: Toggle Sidebar
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarCollapsed((prev) => !prev);
        return;
      }

      // STRICT: Never intercept Ctrl+C or Cmd+C so standard copy works everywhere!
      if (e.ctrlKey || e.metaKey) {
        return;
      }

      // Check if user is typing in an editable field
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
          target.isContentEditable ||
          target.getAttribute('contenteditable') === 'true');

      if (isInput) {
        return;
      }

      // Quick Create Issue: Alt+C, Alt+N, or Shift+C (only if no text is selected)
      const isAltTrigger = e.altKey && ['c', 'n'].includes(e.key.toLowerCase());
      const isShiftTrigger =
        e.shiftKey &&
        !e.altKey &&
        ['c', 'n'].includes(e.key.toLowerCase()) &&
        !(typeof window !== 'undefined' && window.getSelection()?.toString());

      if (isAltTrigger || isShiftTrigger) {
        e.preventDefault();
        if (authRole !== 'SUPER_ADMIN') {
          setIsQuickCreateOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authRole]);

  // Derived values
  const activeProject = useMemo(() => {
    return projects.find((p) => p.id === activeProjectId) || projects[0];
  }, [projects, activeProjectId]);

  const unreadNotifCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  const navigateTo = (page: PageId, projectId?: string) => {
    if (projectId) {
      setActiveProjectId(projectId);
    }
    setCurrentPage(page);
    setIsMobileSidebarOpen(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('pm_current_page', page);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addPlatformAuditLog = (action: string, resource: string, details?: string, status: 'Success' | 'Failure' | 'Warning' = 'Success') => {
    const newLog: PlatformAuditLog = {
      id: `log-${Date.now()}`,
      timestamp: 'Just now',
      actor: currentUser.name || 'Root Super Admin',
      actorEmail: currentUser.email || 'superadmin@system.com',
      actorRole: authRole,
      action,
      resource,
      tenant: activeTenant.name,
      tenantId: activeTenant.id,
      ipAddress: '127.0.0.1',
      status,
      severity: status === 'Warning' ? 'WARNING' : 'INFO',
      details: details || '',
    };
    setPlatformAuditLogs((prev) => [newLog, ...prev]);
  };

  // Tenant APIs
  const createTenant = async (data: Partial<Tenant>): Promise<Tenant> => {
    const res = await api.post('/super-admin/tenants', data);
    addToast(`Tenant ${res.name || data.name} created successfully`, 'success');
    loadData();
    return res;
  };

  const updateTenant = async (id: string, updates: Partial<Tenant>) => {
    await api.patch(`/super-admin/tenants/${id}`, updates);
    addToast('Tenant updated', 'success');
    loadData();
  };

  const suspendTenant = async (id: string) => {
    await api.post(`/super-admin/tenants/${id}/suspend`);
    addToast('Tenant suspended', 'warning');
    loadData();
  };

  const activateTenant = async (id: string) => {
    await api.post(`/super-admin/tenants/${id}/activate`);
    addToast('Tenant activated', 'success');
    loadData();
  };

  const deleteTenant = async (id: string) => {
    await api.delete(`/super-admin/tenants/${id}`);
    addToast('Tenant deleted', 'info');
    loadData();
  };

  const provisionTenantAdmin = async (
    tenantId: string,
    data: { email: string; name?: string; password?: string; jobTitle?: string; tenantId?: string }
  ) => {
    const res = await api.post(`/super-admin/tenants/${tenantId}/provision-admin`, data);
    addToast(`Tenant Administrator provisioned for ${res.tenant?.name || 'tenant'}`, 'success');
    loadData();
    return res;
  };

  const impersonateTenantAdmin = async (tenantId: string) => {
    const originalSuperToken = getAuthToken();
    const originalSuperRefreshToken = getRefreshToken();
    if (typeof window !== 'undefined') {
      if (originalSuperToken) localStorage.setItem('pm_super_admin_token', originalSuperToken);
      if (originalSuperRefreshToken) localStorage.setItem('pm_super_admin_refresh_token', originalSuperRefreshToken);
    }

    try {
      const res = await api.post(`/super-admin/tenants/${tenantId}/impersonate`);
      if (res?.accessToken) {
        setAuthToken(res.accessToken);
        if (res.refreshToken) {
          setRefreshToken(res.refreshToken);
        }
        setHeaderTenantId(res.tenant?.id || tenantId);
        if (typeof window !== 'undefined') {
          localStorage.setItem('pm_is_impersonating', 'true');
          localStorage.setItem('pm_impersonated_tenant', JSON.stringify(res.tenant));
          localStorage.setItem('pm_auth_role', 'TENANT_ADMIN');
          localStorage.setItem('pm_current_page', 'tenant-admin-dashboard');
        }
        setIsImpersonating(true);
        setImpersonatedTenant(res.tenant);
        setActiveTenant(res.tenant);
        setAuthRole('TENANT_ADMIN');
        if (res.user) {
          setCurrentUser({
            id: res.user.id,
            name: res.user.name,
            email: res.user.email,
            role: res.user.role || 'Tenant Administrator',
            teamId: 'team-admin',
            status: 'ACTIVE',
            lastActivity: 'Just now',
            initials: res.user.initials || 'TA',
            tenantId: res.tenant?.id || tenantId,
            authRole: 'TENANT_ADMIN',
            permissions: res.user.permissions || [],
          });
        }
        setCurrentPage('tenant-admin-dashboard');
        addToast({
          title: 'Tenant Admin Access Granted',
          description: `Logged in as Tenant Administrator for ${res.tenant?.name || 'tenant'}.`,
          type: 'success',
        });
        await loadData(res.tenant?.id || tenantId, 'TENANT_ADMIN');
      }
    } catch (err: any) {
      addToast({
        title: 'Impersonation Failed',
        description: err?.message || 'Could not log in as tenant administrator.',
        type: 'error',
      });
      throw err;
    }
  };

  const exitImpersonation = async () => {
    const superToken = typeof window !== 'undefined' ? localStorage.getItem('pm_super_admin_token') : null;
    const superRefreshToken = typeof window !== 'undefined' ? localStorage.getItem('pm_super_admin_refresh_token') : null;
    if (superToken) {
      setAuthToken(superToken);
      if (superRefreshToken) {
        setRefreshToken(superRefreshToken);
      }
      if (typeof window !== 'undefined') {
        localStorage.removeItem('pm_super_admin_token');
        localStorage.removeItem('pm_super_admin_refresh_token');
        localStorage.removeItem('pm_is_impersonating');
        localStorage.removeItem('pm_impersonated_tenant');
        localStorage.setItem('pm_auth_role', 'SUPER_ADMIN');
        localStorage.setItem('pm_current_page', 'super-admin-tenants');
      }
    }
    setIsImpersonating(false);
    setImpersonatedTenant(null);
    setHeaderTenantId(null);
    setAuthRole('SUPER_ADMIN');
    setCurrentPage('super-admin-tenants');
    addToast({
      title: 'Exited Impersonation',
      description: 'Returned to Super Admin control plane.',
      type: 'info',
    });
    await loadData(undefined, 'SUPER_ADMIN');
  };

  // --- Super Admin: Tenant Admin Users & Seed Roles ---
  const fetchTenantAdmins = async (): Promise<TenantAdminUser[]> => {
    try {
      const res = await api.get('/super-admin/admin-users');
      if (Array.isArray(res)) {
        setTenantAdmins(res);
        return res;
      }
      return [];
    } catch (err: any) {
      console.error('Failed to fetch tenant admins:', err);
      return [];
    }
  };

  const updateTenantAdminStatus = async (userId: string, status: 'ACTIVE' | 'INACTIVE') => {
    try {
      await api.patch(`/super-admin/admin-users/${userId}/status`, { status });
      setTenantAdmins((prev) =>
        prev.map((adm) =>
          adm.id === userId
            ? { ...adm, status, isActive: status === 'ACTIVE' }
            : adm
        )
      );
      addToast({
        title: 'Status Updated',
        description: `Admin user status set to ${status}.`,
        type: 'success',
      });
      loadData();
    } catch (err: any) {
      addToast({
        title: 'Update Failed',
        description: err?.message || 'Could not update admin user status.',
        type: 'error',
      });
      throw err;
    }
  };

  const updateTenantAdminPermissions = async (userId: string, permissions: string[]) => {
    try {
      await api.patch(`/super-admin/admin-users/${userId}/permissions`, { permissions });
      setTenantAdmins((prev) =>
        prev.map((adm) => (adm.id === userId ? { ...adm, permissions } : adm))
      );
      addToast({
        title: 'Permissions Saved',
        description: 'Tenant admin permissions updated successfully.',
        type: 'success',
      });
      loadData();
    } catch (err: any) {
      addToast({
        title: 'Update Failed',
        description: err?.message || 'Could not update permissions.',
        type: 'error',
      });
      throw err;
    }
  };

  const resetTenantAdminPassword = async (userId: string, newPassword?: string) => {
    try {
      const res = await api.post(`/super-admin/admin-users/${userId}/reset-password`, {
        password: newPassword,
      });
      addToast({
        title: 'Password Reset',
        description: `Password for ${res.email || 'administrator'} has been updated.`,
        type: 'success',
      });
      return res;
    } catch (err: any) {
      addToast({
        title: 'Reset Failed',
        description: err?.message || 'Could not reset password.',
        type: 'error',
      });
      throw err;
    }
  };

  const createTenantAdmin = async (data: {
    tenantId: string;
    email: string;
    name: string;
    jobTitle?: string;
    password?: string;
  }) => {
    try {
      const res = await api.post('/super-admin/admin-users', data);
      addToast({
        title: 'Admin Created',
        description: `New administrator ${data.name} added to tenant.`,
        type: 'success',
      });
      await loadData(undefined, 'SUPER_ADMIN');
      return res;
    } catch (err: any) {
      addToast({
        title: 'Creation Failed',
        description: err?.message || 'Could not create administrator.',
        type: 'error',
      });
      throw err;
    }
  };

  const fetchSeedRolesAndPermissions = async () => {
    try {
      const res = await api.get('/super-admin/seed-roles');
      if (res) {
        if (Array.isArray(res.roles)) setSeedRoles(res.roles);
        if (Array.isArray(res.permissions)) setPlatformPermissions(res.permissions);
        return res;
      }
      return { roles: [], permissions: [] };
    } catch (err: any) {
      console.error('Failed to fetch seed roles:', err);
      return { roles: [], permissions: [] };
    }
  };

  const updateSeedRole = async (
    roleId: string,
    data: { name?: string; description?: string; permissions?: string[] }
  ) => {
    try {
      const res = await api.patch(`/super-admin/seed-roles/${roleId}`, data);
      setSeedRoles((prev) =>
        prev.map((r) => (r.id === roleId ? { ...r, ...data } : r))
      );
      addToast({
        title: 'Seed Role Updated',
        description: `Template role ${data.name || 'role'} updated.`,
        type: 'success',
      });
      loadData();
    } catch (err: any) {
      addToast({
        title: 'Update Failed',
        description: err?.message || 'Could not update seed role.',
        type: 'error',
      });
      throw err;
    }
  };

  const createSeedRole = async (data: {
    name: string;
    description: string;
    permissions: string[];
  }) => {
    try {
      const res = await api.post('/super-admin/seed-roles', data);
      setSeedRoles((prev) => [...prev, res]);
      addToast({
        title: 'Seed Role Created',
        description: `Template role "${data.name}" added to global seed roles.`,
        type: 'success',
      });
      loadData();
    } catch (err: any) {
      addToast({
        title: 'Creation Failed',
        description: err?.message || 'Could not create seed role.',
        type: 'error',
      });
      throw err;
    }
  };

  const syncSeedRolesToTenant = async (tenantId: string) => {
    try {
      const res = await api.post(`/super-admin/seed-roles/sync/${tenantId}`);
      addToast({
        title: 'Sync Complete',
        description: `Successfully provisioned ${res.count || 'all'} seed roles to the tenant.`,
        type: 'success',
      });
      loadData();
      return res;
    } catch (err: any) {
      addToast({
        title: 'Sync Failed',
        description: err?.message || 'Could not sync seed roles to tenant.',
        type: 'error',
      });
      throw err;
    }
  };

  const createPlatformUser = async (data: Partial<PlatformUser>) => {
    setPlatformUsers((prev) => [
      {
        id: `pusr-${Date.now()}`,
        name: data.name || 'Platform User',
        email: data.email || 'user@pulsepm.cloud',
        role: data.role || 'Platform Admin',
        status: 'ACTIVE',
        tenantAccess: data.tenantAccess || 'ALL',
        lastActive: 'Just now',
        createdAt: new Date().toISOString().split('T')[0],
        initials: (data.name || 'User').split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2),
      },
      ...prev,
    ]);
    addToast(`Platform user created`, 'success');
  };

  // User Management APIs
  const createUser = async (data: {
    firstName?: string;
    lastName?: string;
    fullName?: string;
    email: string;
    role?: string;
    roleId?: string;
    presetRole?: string;
    customPermissions?: string[];
    teamId?: string;
    department?: string;
    jobTitle?: string;
    password?: string;
    status?: 'ACTIVE' | 'INVITED' | 'INACTIVE';
  }): Promise<User> => {
    const res = await api.post('/tenant/users', data);
    addToast(`User ${res.name || data.fullName || data.firstName || 'Member'} created successfully`, 'success');
    loadData();
    return res;
  };

  const fetchPermissions = async () => {
    try {
      return await api.get('/tenant/permissions');
    } catch (err: any) {
      console.error('Failed to fetch tenant permissions:', err);
      return [];
    }
  };

  const hasPermission = (permissionCode: string): boolean => {
    if (authRole === 'SUPER_ADMIN' || authRole === 'TENANT_ADMIN') return true;
    if (!currentUser || !currentUser.permissions) return false;
    const perms = currentUser.permissions;
    if (perms.includes(permissionCode)) return true;

    const code = permissionCode.toLowerCase();
    // Normalize permission checks between UI conventions and DB codes
    if (code === 'create_issue' || code === 'create.issue') {
      return perms.includes('issue.create') || perms.includes('feature.create');
    }
    if (code === 'create_feature' || code === 'create.feature') {
      return perms.includes('feature.create');
    }
    if (code === 'edit_issues' || code === 'edit.issues' || code === 'update.issue') {
      return perms.includes('issue.update') || perms.includes('issue.edit_own') || perms.includes('issue.edit_all');
    }
    if (code === 'edit_features' || code === 'edit.features' || code === 'update.feature') {
      return perms.includes('feature.update');
    }
    if (code === 'manage_sprints' || code === 'manage.sprints' || code === 'sprint.manage') {
      return perms.includes('sprint.manage');
    }
    if (code === 'delete_issue' || code === 'delete.issue' || code === 'issue.delete') {
      return perms.includes('issue.delete');
    }
    if (code === 'manage_subtasks' || code === 'subtask.manage') {
      return perms.includes('subtask.manage');
    }
    if (code === 'manage_projects' || code === 'manage.projects' || code === 'project.manage') {
      return perms.includes('project.manage') || perms.includes('project.update') || perms.includes('project.create');
    }
    if (code === 'create_project' || code === 'create.project' || code === 'project.create') {
      return perms.includes('project.create') || perms.includes('project.manage');
    }

    return perms.some(
      (p) =>
        p.toLowerCase() === code ||
        p.toLowerCase().replace(/_/g, '.') === code.replace(/_/g, '.') ||
        p.toLowerCase().includes(code)
    );
  };

  const inviteUsers = async (emails: string[], role: string, teamId: string): Promise<any[]> => {
    const created: any[] = [];
    for (const email of emails) {
      const res = await api.post('/tenant/invitations', { email, roleId: role, teamId });
      if (res) created.push(res);
    }
    addToast(`Sent invitations to ${emails.length} user${emails.length > 1 ? 's' : ''}`, 'success');
    loadData();
    return created;
  };

  const createTeam = async (data: {
    name: string;
    description?: string;
    leadId?: string;
    memberIds?: string[];
    capacityPoints?: number;
  }): Promise<Team> => {
    const res = await api.post('/teams', data);
    addToast(`Team "${res.name}" created`, 'success');
    loadData();
    return res;
  };

  const addTeamMember = async (teamId: string, userId: string) => {
    await api.post(`/teams/${teamId}/members`, { userId });
    addToast('Team member added', 'success');
    loadData();
  };

  const removeTeamMember = async (teamId: string, userId: string) => {
    await api.delete(`/teams/${teamId}/members/${userId}`);
    addToast('Team member removed', 'info');
    loadData();
  };

  const deleteTeam = async (teamId: string) => {
    await api.delete(`/teams/${teamId}`);
    addToast('Team deleted', 'info');
    loadData();
  };

  const updateUser = async (id: string, updates: Partial<User>) => {
    await api.patch(`/tenant/users/${id}`, updates);
    addToast('User updated', 'success');
    loadData();
  };

  const deactivateUser = async (id: string) => {
    await api.delete(`/tenant/users/${id}`);
    addToast('User deactivated', 'warning');
    loadData();
  };

  const changeUserRole = async (userId: string, newRoleIdOrName: string) => {
    try {
      // Find role definition from loaded roles to pass id and name cleanly
      const matchedRole = roles.find(
        (r) =>
          r.id === newRoleIdOrName ||
          r.name.toLowerCase() === newRoleIdOrName.toLowerCase() ||
          r.code?.toLowerCase() === newRoleIdOrName.toLowerCase()
      );
      const roleIdToSend = matchedRole?.id || newRoleIdOrName;
      const roleName = matchedRole?.name || newRoleIdOrName;

      const res = await api.patch(`/tenant/users/${userId}/role`, {
        roleId: roleIdToSend,
        role: roleName,
      });

      const finalRoleName = res?.role || roleName;
      const finalRoleId = res?.roleId || roleIdToSend;

      // Update users array immediately
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? { ...u, role: finalRoleName, roleId: finalRoleId, title: finalRoleName }
            : u
        )
      );

      // Update selectedUserForDetail if currently viewing this user
      setSelectedUserForDetail((prev) =>
        prev && prev.id === userId
          ? { ...prev, role: finalRoleName, roleId: finalRoleId, title: finalRoleName }
          : prev
      );

      // Update targetUserForRoleChange
      setTargetUserForRoleChange((prev) =>
        prev && prev.id === userId
          ? { ...prev, role: finalRoleName, roleId: finalRoleId, title: finalRoleName }
          : prev
      );

      // Update currentUser if updating self
      if (currentUser?.id === userId) {
        setCurrentUser((prev) => ({
          ...prev,
          role: finalRoleName,
        }));
      }

      addToast({
        title: 'Role Updated',
        description: `User role has been changed to ${finalRoleName}.`,
        type: 'success',
      });

      await loadData();
    } catch (err: any) {
      console.error('Failed to change user role:', err);
      addToast({
        title: 'Role Update Failed',
        description: err?.message || 'Failed to update user role.',
        type: 'error',
      });
      throw err;
    }
  };

  const changeUserPassword = async (
    userId: string,
    newPassword?: string
  ): Promise<{ temporaryPassword?: string; message: string }> => {
    try {
      const res = await api.patch(`/tenant/users/${userId}/password`, {
        password: newPassword,
      });
      addToast({
        title: 'Password Updated',
        description: res?.message || 'Member password has been updated.',
        type: 'success',
      });
      return res;
    } catch (err: any) {
      console.error('Failed to change member password:', err);
      addToast({
        title: 'Password Update Failed',
        description: err?.message || 'Failed to update member password.',
        type: 'error',
      });
      throw err;
    }
  };

  // Role APIs
  const createRole = async (data: { name: string; description: string; permissions: RolePermission[] }): Promise<RoleDef> => {
    try {
      const res = await api.post('/tenant/roles', data);
      addToast({
        title: 'Role Created',
        description: `Role "${data.name}" created successfully.`,
        type: 'success',
      });
      await loadData();
      return res;
    } catch (err: any) {
      console.error('Failed to create role:', err);
      addToast({
        title: 'Failed to Create Role',
        description: err?.message || 'Error creating custom role.',
        type: 'error',
      });
      throw err;
    }
  };

  const updateRole = async (id: string, updates: Partial<RoleDef>) => {
    try {
      const res = await api.patch(`/tenant/roles/${id}`, updates);
      setRoles((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
      );
      setSelectedRoleForDetail((prev) =>
        prev && prev.id === id ? { ...prev, ...updates } : prev
      );
      addToast({
        title: 'Role Updated',
        description: `Role "${updates.name || 'Policy'}" permissions saved successfully.`,
        type: 'success',
      });
      await loadData();
    } catch (err: any) {
      console.error('Failed to update role:', err);
      addToast({
        title: 'Role Update Failed',
        description: err?.message || 'Failed to update role permissions.',
        type: 'error',
      });
      throw err;
    }
  };

  const deleteRole = async (id: string) => {
    try {
      await api.delete(`/tenant/roles/${id}`);
      setRoles((prev) => prev.filter((r) => r.id !== id));
      if (selectedRoleForDetail?.id === id) {
        setSelectedRoleForDetail(null);
      }
      addToast({
        title: 'Role Deleted',
        description: 'Custom role has been removed.',
        type: 'info',
      });
      await loadData();
    } catch (err: any) {
      console.error('Failed to delete role:', err);
      addToast({
        title: 'Failed to Delete Role',
        description: err?.message || 'Cannot delete role.',
        type: 'error',
      });
      throw err;
    }
  };

  // Project API
  const createProject = async (data: Partial<Project> & { memberIds?: string[] }): Promise<Project> => {
    const payload = {
      ...data,
      teamId: data.teamId && data.teamId.trim() !== '' ? data.teamId.trim() : undefined,
    };
    const res = await api.post('/projects', payload);
    addToast(`Project ${res.name} created`, 'success');
    loadData();
    return res;
  };

  const updateProject = async (projectId: string, data: Partial<Project> & { memberIds?: string[] }): Promise<Project> => {
    const payload = {
      ...data,
      teamId: data.teamId && data.teamId.trim() !== '' ? data.teamId.trim() : undefined,
    };
    const res = await api.patch(`/projects/${projectId}`, payload);
    addToast(`Project ${res.name || ''} updated`, 'success');
    loadData();
    return res;
  };

  const addProjectMember = async (projectId: string, userId: string, role?: string): Promise<void> => {
    await api.post(`/projects/${projectId}/members`, { userId, role });
    addToast('Employee granted project access', 'success');
    loadData();
  };

  const removeProjectMember = async (projectId: string, userId: string): Promise<void> => {
    await api.delete(`/projects/${projectId}/members/${userId}`);
    addToast('Employee project access removed', 'info');
    loadData();
  };

  const openManageProjectAccess = (project: Project) => {
    setTargetProjectForAccess(project);
    setIsManageProjectAccessOpen(true);
  };

  // Sprint APIs
  const createSprint = async (data: Partial<Sprint>) => {
    await api.post('/sprints', { ...data, projectId: data.projectId || activeProjectId });
    addToast('Sprint created', 'success');
    loadData();
  };

  const startSprint = async (sprintId: string) => {
    await api.post(`/sprints/${sprintId}/start`);
    addToast('Sprint started', 'success');
    loadData();
  };

  const completeSprint = async (sprintId: string, targetSprintId?: string | null) => {
    await api.post(`/sprints/${sprintId}/complete`, { targetSprintId });
    addToast('Sprint completed and iteration metrics calculated', 'success');
    loadData();
  };

  // ─── Tenant Backups & Disaster Recovery ───
  const [backups, setBackups] = useState<TenantBackup[]>([]);

  const fetchBackups = async (): Promise<TenantBackup[]> => {
    try {
      const data = await api.get('/tenant/backups');
      setBackups(data || []);
      return data || [];
    } catch (err: any) {
      console.error('Failed to fetch backups:', err);
      return [];
    }
  };

  const createBackup = async (): Promise<TenantBackup> => {
    try {
      const newBackup = await api.post('/tenant/backups', { backupType: 'MANUAL' });
      addToast(`Backup ${newBackup.filename} created successfully`, 'success');
      await fetchBackups();
      return newBackup;
    } catch (err: any) {
      addToast(`Backup failed: ${err.message}`, 'error');
      throw err;
    }
  };

  const restoreBackup = async (backupId: string, confirmationPhrase: string) => {
    try {
      const res = await api.post(`/tenant/backups/${backupId}/restore`, { confirmationPhrase });
      addToast('Disaster recovery restore completed successfully!', 'success');
      await loadData();
      await fetchBackups();
      return res;
    } catch (err: any) {
      addToast(`Restore failed: ${err.message}`, 'error');
      throw err;
    }
  };

  const uploadAndRestoreBackup = async (file: File, confirmationPhrase: string) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('confirmationPhrase', confirmationPhrase);

      const res = await api.postFormData('/tenant/backups/upload-restore', formData);
      addToast('Snapshot archive uploaded and restored successfully!', 'success');
      await loadData();
      await fetchBackups();
      return res;
    } catch (err: any) {
      addToast(`Upload restore failed: ${err.message}`, 'error');
      throw err;
    }
  };

  const deleteBackup = async (backupId: string) => {
    try {
      await api.delete(`/tenant/backups/${backupId}`);
      addToast('Backup archive deleted', 'info');
      setBackups((prev) => prev.filter((b) => b.id !== backupId));
    } catch (err: any) {
      addToast(`Delete failed: ${err.message}`, 'error');
    }
  };

  // Issue APIs & Optimistic Drag-and-Drop
  const createIssue = async (data: Partial<Issue>): Promise<Issue> => {
    const res = await api.post('/issues', {
      ...data,
      projectId: data.projectId || activeProjectId,
    });
    if (res && res.id) {
      setIssues((prev) => [res, ...prev.filter((i) => i.id !== res.id)]);
      addToast(`Created issue ${res.key}`, 'success');
    }
    await loadData();
    return res;
  };

  const updateIssue = async (id: string, updates: Partial<Issue>) => {
    // Optimistic UI state update
    setIssues((prev) =>
      prev.map((iss) => (iss.id === id ? { ...iss, ...updates, updatedAt: new Date().toISOString() } : iss))
    );
    try {
      await api.patch(`/issues/${id}`, updates);
      // Reload to capture hierarchy rollups if status changed
      if (updates.status !== undefined) {
        await loadData();
      }
    } catch (err: any) {
      addToast(`Failed to update issue: ${err.message}`, 'error');
      loadData();
    }
  };

  const bulkEstimate = async (estimates: Array<{ issueId: string; storyPoints: number }>) => {
    try {
      await api.patch('/issues/bulk-estimate', { estimates });
      addToast(`Successfully updated estimates for ${estimates.length} work items`, 'success');
      await loadData();
    } catch (err: any) {
      addToast(`Bulk estimation failed: ${err.message}`, 'error');
      throw err;
    }
  };

  const moveIssuePosition = async (issueId: string, newPosition: number, targetSprintId?: string | null) => {
    // Optimistic update for immediate drag & drop smoothness
    setIssues((prev) =>
      prev.map((iss) => {
        if (iss.id === issueId) {
          return {
            ...iss,
            position: newPosition,
            sprintId: targetSprintId !== undefined ? targetSprintId : iss.sprintId,
          };
        }
        return iss;
      })
    );

    try {
      await api.patch(`/issues/${issueId}/position`, {
        position: newPosition,
        sprintId: targetSprintId,
      });
    } catch (err: any) {
      addToast(`Reorder failed: ${err.message}`, 'error');
      loadData();
    }
  };

  const deleteIssue = async (id: string) => {
    const target = issues.find((i) => i.id === id);
    setIssues((prev) => prev.filter((i) => i.id !== id));
    if (selectedIssueId === id) setSelectedIssueId(null);
    try {
      await api.delete(`/issues/${id}`);
      addToast(`Deleted issue ${target?.key || ''}`, 'info');
    } catch (err: any) {
      addToast(`Failed to delete: ${err.message}`, 'error');
      loadData();
    }
  };

  const moveIssueStatus = async (issueId: string, newStatus: IssueStatus) => {
    setIssues((prev) =>
      prev.map((i) => (i.id === issueId ? { ...i, status: newStatus } : i))
    );
    try {
      await api.patch(`/issues/${issueId}/status`, { status: newStatus });
      addToast(`Status updated to ${newStatus.replace('_', ' ')}`, 'info');
      await loadData();
    } catch (err: any) {
      addToast(`Status update failed: ${err.message}`, 'error');
      loadData();
    }
  };

  const addCommentToIssue = async (issueId: string, content: string) => {
    try {
      const res = await api.post(`/issues/${issueId}/comments`, { content });
      setIssues((prev) =>
        prev.map((i) => (i.id === issueId ? { ...i, comments: [...i.comments, res] } : i))
      );
      addToast('Comment posted', 'success');
    } catch (err: any) {
      addToast(`Failed to post comment: ${err.message}`, 'error');
    }
  };

  const toggleSubtask = async (issueId: string, subtaskId: string) => {
    let nextStatus: string = 'TODO';
    setIssues((prev) =>
      prev.map((i) => {
        if (i.id === issueId) {
          return {
            ...i,
            subtasks: i.subtasks.map((st) => {
              if (st.id === subtaskId) {
                const nextCompleted = !st.completed;
                nextStatus = nextCompleted ? 'DONE' : 'TODO';
                return { ...st, completed: nextCompleted, status: nextStatus as any };
              }
              return st;
            }),
          };
        }
        return i;
      })
    );
    try {
      await api.patch(`/issues/${issueId}/subtasks/${subtaskId}`, { status: nextStatus });
    } catch (err: any) {
      loadData();
    }
  };

  const addSubtask = async (issueId: string, titleOrData: string | Partial<Subtask>) => {
    try {
      const payload = typeof titleOrData === 'string' ? { title: titleOrData } : titleOrData;
      const res = await api.post(`/issues/${issueId}/subtasks`, payload);
      setIssues((prev) =>
        prev.map((i) => (i.id === issueId ? { ...i, subtasks: [...i.subtasks, res] } : i))
      );
    } catch (err: any) {
      loadData();
    }
  };

  const updateSubtask = async (issueId: string, subtaskId: string, data: Partial<Subtask>) => {
    setIssues((prev) =>
      prev.map((i) => {
        if (i.id === issueId) {
          return {
            ...i,
            subtasks: i.subtasks.map((st) => {
              if (st.id === subtaskId) {
                const updated = { ...st, ...data };
                if (data.status) {
                  updated.completed = data.status === 'DONE';
                }
                return updated;
              }
              return st;
            }),
          };
        }
        return i;
      })
    );
    try {
      await api.patch(`/issues/${issueId}/subtasks/${subtaskId}`, data);
    } catch (err: any) {
      loadData();
    }
  };

  const deleteSubtask = async (issueId: string, subtaskId: string) => {
    setIssues((prev) =>
      prev.map((i) => {
        if (i.id === issueId) {
          return {
            ...i,
            subtasks: i.subtasks.filter((st) => st.id !== subtaskId),
          };
        }
        return i;
      })
    );
    try {
      await api.delete(`/issues/${issueId}/subtasks/${subtaskId}`);
    } catch (err: any) {
      loadData();
    }
  };

  // Notification APIs
  const markNotificationAsRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    await api.patch(`/notifications/${id}/read`).catch(() => { });
  };

  const markAllNotificationsAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await api.post('/notifications/read-all').catch(() => { });
  };

  const toggleSidebar = () => setSidebarCollapsed((prev) => !prev);

  return (
    <UIContext.Provider
      value={{
        isInitializing,
        authRole,
        setAuthRole,
        isLoggedIn,
        setIsLoggedIn,
        login,
        loginAs,
        logout,
        tenants,
        activeTenant,
        setActiveTenant,
        selectedTenantId,
        setSelectedTenantId,
        createTenant,
        updateTenant,
        suspendTenant,
        activateTenant,
        deleteTenant,
        provisionTenantAdmin,
        impersonateTenantAdmin,
        exitImpersonation,
        isImpersonating,
        impersonatedTenant,
        isProvisionAdminOpen,
        setIsProvisionAdminOpen,
        targetTenantForAdminProvision,
        setTargetTenantForAdminProvision,
        platformUsers,
        platformAuditLogs,
        createPlatformUser,
        addPlatformAuditLog,
        tenantAdmins,
        seedRoles,
        platformPermissions,
        fetchTenantAdmins,
        updateTenantAdminStatus,
        updateTenantAdminPermissions,
        resetTenantAdminPassword,
        createTenantAdmin,
        fetchSeedRolesAndPermissions,
        updateSeedRole,
        createSeedRole,
        syncSeedRolesToTenant,
        workspaces,
        activeWorkspace,
        setActiveWorkspace,
        currentPage,
        setCurrentPage,
        navigateTo,
        projects,
        activeProjectId,
        activeProject,
        setActiveProjectId,
        createProject,
        updateProject,
        addProjectMember,
        removeProjectMember,
        isManageProjectAccessOpen,
        setIsManageProjectAccessOpen,
        targetProjectForAccess,
        setTargetProjectForAccess,
        openManageProjectAccess,
        currentUser,
        setCurrentUser,
        users,
        teams,
        createTeam,
        addTeamMember,
        removeTeamMember,
        deleteTeam,
        hasPermission,
        createUser,
        inviteUsers,
        updateUser,
        deactivateUser,
        changeUserRole,
        roles,
        createRole,
        updateRole,
        deleteRole,
        fetchPermissions,
        sprints,
        epics,
        createSprint,
        startSprint,
        completeSprint,
        backups,
        fetchBackups,
        createBackup,
        restoreBackup,
        uploadAndRestoreBackup,
        deleteBackup,
        issues,
        selectedIssueId,
        setSelectedIssueId,
        createIssue,
        updateIssue,
        bulkEstimate,
        moveIssuePosition,
        deleteIssue,
        moveIssueStatus,
        addCommentToIssue,
        toggleSubtask,
        addSubtask,
        updateSubtask,
        deleteSubtask,
        notifications,
        unreadNotifCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        selectedTenantForDetail,
        setSelectedTenantForDetail,
        selectedUserForDetail,
        setSelectedUserForDetail,
        selectedRoleForDetail,
        setSelectedRoleForDetail,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        isGlobalSearchOpen,
        setIsGlobalSearchOpen,
        isQuickCreateOpen,
        setIsQuickCreateOpen,
        isCreateProjectOpen,
        setIsCreateProjectOpen,
        isCreateTeamOpen,
        setIsCreateTeamOpen,
        isCreateSprintOpen,
        setIsCreateSprintOpen,
        isCreateTenantOpen,
        setIsCreateTenantOpen,
        isCreateUserOpen,
        setIsCreateUserOpen,
        isInviteUserOpen,
        setIsInviteUserOpen,
        isCreateRoleOpen,
        setIsCreateRoleOpen,
        isChangeRoleOpen,
        setIsChangeRoleOpen,
        targetUserForRoleChange,
        setTargetUserForRoleChange,
        isChangePasswordOpen,
        setIsChangePasswordOpen,
        targetUserForPasswordChange,
        setTargetUserForPasswordChange,
        changeUserPassword,
        isNotificationsDrawerOpen,
        setIsNotificationsDrawerOpen,
        confirmationDialog,
        showConfirmation,
        hideConfirmation,
        toasts,
        addToast,
        removeToast,
        sidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebar,
        isMobileSidebarOpen,
        setIsMobileSidebarOpen,
        toggleMobileSidebar,
        theme,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};
