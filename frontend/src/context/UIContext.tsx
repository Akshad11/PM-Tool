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
} from '@/types';
import { api, setAuthToken, setHeaderTenantId, getAuthToken } from '@/api/client';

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
  login: (email: string, pass: string) => Promise<boolean>;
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
  provisionTenantAdmin: (tenantId: string, data: { email: string; name?: string; password?: string; jobTitle?: string }) => Promise<any>;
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
  createProject: (data: Partial<Project>) => Promise<Project>;

  // Tenant Users & Teams (Tenant Admin & User)
  currentUser: User;
  setCurrentUser: (user: User) => void;
  users: User[];
  teams: Team[];
  createUser: (data: { firstName: string; lastName: string; email: string; role: string; teamId: string; status?: 'ACTIVE' | 'INVITED' | 'INACTIVE' }) => Promise<User>;
  inviteUsers: (emails: string[], role: string, teamId: string) => Promise<void>;
  updateUser: (id: string, updates: Partial<User>) => Promise<void>;
  deactivateUser: (id: string) => Promise<void>;
  changeUserRole: (userId: string, newRole: string) => Promise<void>;

  // Roles & Permissions (Tenant Admin)
  roles: RoleDef[];
  createRole: (data: { name: string; description: string; permissions: RolePermission[] }) => Promise<RoleDef>;
  updateRole: (id: string, updates: Partial<RoleDef>) => Promise<void>;
  deleteRole: (id: string) => Promise<void>;

  // Sprints & Epics
  sprints: Sprint[];
  epics: Epic[];
  createSprint: (data: Partial<Sprint>) => Promise<void>;
  startSprint: (sprintId: string) => Promise<void>;
  completeSprint: (sprintId: string) => Promise<void>;

  // Issues & Backlog Reordering
  issues: Issue[];
  selectedIssueId: string | null;
  setSelectedIssueId: (id: string | null) => void;
  createIssue: (data: Partial<Issue>) => Promise<Issue>;
  updateIssue: (id: string, updates: Partial<Issue>) => Promise<void>;
  moveIssuePosition: (issueId: string, newPosition: number, targetSprintId?: string | null) => Promise<void>;
  deleteIssue: (id: string) => Promise<void>;
  moveIssueStatus: (issueId: string, newStatus: IssueStatus) => Promise<void>;
  addCommentToIssue: (issueId: string, content: string) => Promise<void>;
  toggleSubtask: (issueId: string, subtaskId: string) => Promise<void>;
  addSubtask: (issueId: string, title: string) => Promise<void>;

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
      return Boolean(localStorage.getItem('pm_auth_token'));
    }
    return false;
  });

  const setAuthRole = useCallback((role: AuthRole) => {
    setAuthRoleState(role);
    if (typeof window !== 'undefined') {
      localStorage.setItem('pm_auth_role', role);
    }
  }, []);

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
      if (cached) return cached;
    }
    return 'login';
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

  // Modals
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState<boolean>(false);
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState<boolean>(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState<boolean>(false);
  const [isCreateSprintOpen, setIsCreateSprintOpen] = useState<boolean>(false);
  const [isCreateTenantOpen, setIsCreateTenantOpen] = useState<boolean>(false);
  const [isCreateUserOpen, setIsCreateUserOpen] = useState<boolean>(false);
  const [isInviteUserOpen, setIsInviteUserOpen] = useState<boolean>(false);
  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState<boolean>(false);
  const [isChangeRoleOpen, setIsChangeRoleOpen] = useState<boolean>(false);
  const [isNotificationsDrawerOpen, setIsNotificationsDrawerOpen] = useState<boolean>(false);
  const [isProvisionAdminOpen, setIsProvisionAdminOpen] = useState<boolean>(false);
  const [targetTenantForAdminProvision, setTargetTenantForAdminProvision] = useState<Tenant | null>(null);
  const [isImpersonating, setIsImpersonating] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('pm_is_impersonating') === 'true';
    }
    return false;
  });
  const [impersonatedTenant, setImpersonatedTenant] = useState<Tenant | null>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('pm_impersonated_tenant');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (_) {}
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
    onConfirm: () => {},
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

  const showConfirmation = (config: Omit<ConfirmationDialogConfig, 'isOpen'>) => {
    setConfirmationDialog({ ...config, isOpen: true });
  };
  const hideConfirmation = () => {
    setConfirmationDialog((prev) => ({ ...prev, isOpen: false }));
  };

  // Initial Auto-Login & Data Fetching
  const loadData = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      setHeaderTenantId(activeTenant.id);

      // Super Admin Data
      if (authRole === 'SUPER_ADMIN') {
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
      }

      // Projects
      const projList = await api.get('/projects').catch(() => []);
      if (Array.isArray(projList)) {
        setProjects(projList);
        if (projList.length > 0 && !activeProjectId) {
          setActiveProjectId(projList[0].id);
        }
      }

      // Teams & Tenant Users
      const teamList = await api.get('/teams').catch(() => []);
      if (Array.isArray(teamList)) setTeams(teamList);

      const userList = await api.get('/tenant/users').catch(() => []);
      if (Array.isArray(userList)) {
        setUsers(userList);
        if (userList.length > 0) setCurrentUser(userList[0]);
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
  }, [isLoggedIn, authRole, activeTenant.id, activeProjectId, selectedTenantForDetail]);

  // Real Login Method
  const login = async (email: string, pass: string): Promise<boolean> => {
    try {
      const loginRes = await api.post('/auth/login', {
        email: email.trim(),
        password: pass,
      });

      if (loginRes?.accessToken) {
        setAuthToken(loginRes.accessToken);
        setIsLoggedIn(true);

        const profile = await api.get('/auth/me').catch(() => loginRes.user);
        if (profile) {
          setCurrentUser({
            id: profile.id || 'usr-1',
            name: profile.name || profile.fullName || 'User',
            email: profile.email || email,
            role: profile.roles?.[0] || 'User',
            teamId: profile.teamId || 'team-core',
            status: 'ACTIVE',
            lastActivity: 'Just now',
            initials: profile.initials || 'US',
          });

          // Determine role persona
          const isSuper = profile.roles?.includes('super_admin') || email.toLowerCase().includes('superadmin');
          const isTenantAdmin = profile.roles?.includes('acme_admin') || email.toLowerCase().includes('admin@system');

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
        }
        await loadData();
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
      await api.post('/auth/logout').catch(() => {});
    } finally {
      setAuthToken(null);
      setHeaderTenantId(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('pm_auth_role');
        localStorage.removeItem('pm_current_page');
      }
      setIsLoggedIn(false);
      setCurrentPage('login');
      addToast({ title: 'Signed Out', description: 'You have been logged out.', type: 'info' });
    }
  };

  // Check initial session on mount
  useEffect(() => {
    const checkSession = async () => {
      const token = getAuthToken();
      if (token) {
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
            });

            const isSuper = profile.roles?.includes('super_admin') || profile.email?.includes('superadmin');
            const isTenantAdmin = profile.roles?.includes('acme_admin') || profile.email?.includes('admin@system');

            const savedPage = typeof window !== 'undefined' ? (localStorage.getItem('pm_current_page') as PageId) : null;

            if (isSuper) {
              setAuthRole('SUPER_ADMIN');
              const targetPage = savedPage && !['login', 'tenant-admin-login', 'super-admin-login', 'not-authorized'].includes(savedPage) ? savedPage : 'super-admin-dashboard';
              setCurrentPage(targetPage);
            } else if (isTenantAdmin) {
              setAuthRole('TENANT_ADMIN');
              const isSuperPage = savedPage?.startsWith('super-admin');
              const targetPage = savedPage && !isSuperPage && !['login', 'tenant-admin-login', 'super-admin-login', 'not-authorized'].includes(savedPage) ? savedPage : 'tenant-admin-dashboard';
              setCurrentPage(targetPage);
            } else {
              setAuthRole('USER');
              const isAdminPage = savedPage?.startsWith('super-admin') || savedPage?.startsWith('tenant-admin');
              const targetPage = savedPage && !isAdminPage && !['login', 'tenant-admin-login', 'super-admin-login', 'not-authorized'].includes(savedPage) ? savedPage : 'dashboard';
              setCurrentPage(targetPage);
            }

            await loadData();
          }
        } catch (_) {
          setAuthToken(null);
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
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault();
        setSidebarCollapsed((prev) => !prev);
      }
      if (e.key === 'c' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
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
      actor: currentUser.name || 'Rahul Mehta',
      actorEmail: currentUser.email || 'rahul.mehta@pulsepm.cloud',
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
    data: { email: string; name?: string; password?: string; jobTitle?: string }
  ) => {
    const res = await api.post(`/super-admin/tenants/${tenantId}/provision-admin`, data);
    addToast(`Tenant Administrator provisioned for ${res.tenant?.name || 'tenant'}`, 'success');
    loadData();
    return res;
  };

  const impersonateTenantAdmin = async (tenantId: string) => {
    const originalSuperToken = getAuthToken();
    if (originalSuperToken && typeof window !== 'undefined') {
      localStorage.setItem('pm_super_admin_token', originalSuperToken);
    }

    try {
      const res = await api.post(`/super-admin/tenants/${tenantId}/impersonate`);
      if (res?.accessToken) {
        setAuthToken(res.accessToken);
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
          });
        }
        setCurrentPage('tenant-admin-dashboard');
        addToast({
          title: 'Tenant Admin Access Granted',
          description: `Logged in as Tenant Administrator for ${res.tenant?.name || 'tenant'}.`,
          type: 'success',
        });
        await loadData();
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
    if (superToken) {
      setAuthToken(superToken);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('pm_super_admin_token');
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
    await loadData();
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
  const createUser = async (data: { firstName: string; lastName: string; email: string; role: string; teamId: string; status?: 'ACTIVE' | 'INVITED' | 'INACTIVE' }): Promise<User> => {
    const res = await api.post('/tenant/users', data);
    addToast(`User ${res.name || data.firstName} created`, 'success');
    loadData();
    return res;
  };

  const inviteUsers = async (emails: string[], role: string, teamId: string) => {
    for (const email of emails) {
      await api.post('/tenant/invitations', { email, roleId: role, teamId });
    }
    addToast(`Sent invitations to ${emails.length} users`, 'success');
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

  const changeUserRole = async (userId: string, newRole: string) => {
    await api.patch(`/tenant/users/${userId}/role`, { roleId: newRole });
    addToast(`User role updated`, 'success');
    loadData();
  };

  // Role APIs
  const createRole = async (data: { name: string; description: string; permissions: RolePermission[] }): Promise<RoleDef> => {
    const res = await api.post('/tenant/roles', data);
    addToast(`Role "${data.name}" created`, 'success');
    loadData();
    return res;
  };

  const updateRole = async (id: string, updates: Partial<RoleDef>) => {
    await api.patch(`/tenant/roles/${id}`, updates);
    addToast('Role updated', 'success');
    loadData();
  };

  const deleteRole = async (id: string) => {
    await api.delete(`/tenant/roles/${id}`);
    addToast('Role deleted', 'info');
    loadData();
  };

  // Project API
  const createProject = async (data: Partial<Project>): Promise<Project> => {
    const payload = {
      ...data,
      teamId: data.teamId && data.teamId.trim() !== '' ? data.teamId.trim() : undefined,
    };
    const res = await api.post('/projects', payload);
    addToast(`Project ${res.name} created`, 'success');
    loadData();
    return res;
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

  const completeSprint = async (sprintId: string) => {
    await api.post(`/sprints/${sprintId}/complete`);
    addToast('Sprint completed', 'success');
    loadData();
  };

  // Issue APIs & Optimistic Drag-and-Drop
  const createIssue = async (data: Partial<Issue>): Promise<Issue> => {
    const res = await api.post('/issues', {
      ...data,
      projectId: data.projectId || activeProjectId,
    });
    addToast(`Created issue ${res.key}`, 'success');
    loadData();
    return res;
  };

  const updateIssue = async (id: string, updates: Partial<Issue>) => {
    // Optimistic UI state update
    setIssues((prev) =>
      prev.map((iss) => (iss.id === id ? { ...iss, ...updates, updatedAt: new Date().toISOString() } : iss))
    );
    try {
      await api.patch(`/issues/${id}`, updates);
    } catch (err: any) {
      addToast(`Failed to update issue: ${err.message}`, 'error');
      loadData();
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
    setIssues((prev) =>
      prev.map((i) => {
        if (i.id === issueId) {
          return {
            ...i,
            subtasks: i.subtasks.map((st) => (st.id === subtaskId ? { ...st, completed: !st.completed } : st)),
          };
        }
        return i;
      })
    );
    try {
      await api.patch(`/issues/${issueId}/subtasks/${subtaskId}`);
    } catch (err: any) {
      loadData();
    }
  };

  const addSubtask = async (issueId: string, title: string) => {
    try {
      const res = await api.post(`/issues/${issueId}/subtasks`, { title });
      setIssues((prev) =>
        prev.map((i) => (i.id === issueId ? { ...i, subtasks: [...i.subtasks, res] } : i))
      );
    } catch (err: any) {
      loadData();
    }
  };

  // Notification APIs
  const markNotificationAsRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    await api.patch(`/notifications/${id}/read`).catch(() => {});
  };

  const markAllNotificationsAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await api.post('/notifications/read-all').catch(() => {});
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
        currentUser,
        setCurrentUser,
        users,
        teams,
        createUser,
        inviteUsers,
        updateUser,
        deactivateUser,
        changeUserRole,
        roles,
        createRole,
        updateRole,
        deleteRole,
        sprints,
        epics,
        createSprint,
        startSprint,
        completeSprint,
        issues,
        selectedIssueId,
        setSelectedIssueId,
        createIssue,
        updateIssue,
        moveIssuePosition,
        deleteIssue,
        moveIssueStatus,
        addCommentToIssue,
        toggleSubtask,
        addSubtask,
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
