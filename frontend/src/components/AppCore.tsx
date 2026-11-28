import React from 'react';
import { UIProvider, useUI } from '@/context/UIContext';

// Shells
import { SuperAdminShell } from '@/components/shell/SuperAdminShell';
import { TenantAdminShell } from '@/components/shell/TenantAdminShell';
import { UserShell } from '@/components/shell/UserShell';

// Public & Auth Pages
import { LandingPage } from '@/views/LandingPage';
import { UserLogin } from '@/views/auth/UserLogin';
import { TenantAdminLogin } from '@/views/auth/TenantAdminLogin';
import { SuperAdminLogin } from '@/views/auth/SuperAdminLogin';

// Error Pages
import { NotFoundPage } from '@/views/NotFoundPage';
import { NotAuthorizedPage } from '@/views/NotAuthorizedPage';

// Standard User Workspace Pages
import { DashboardPage } from '@/views/DashboardPage';
import { MyWorkPage } from '@/views/MyWorkPage';
import { ProjectsPage } from '@/views/ProjectsPage';
import { ProjectOverviewPage } from '@/views/ProjectOverviewPage';
import { BacklogPage } from '@/views/BacklogPage';
import { EstimationPage } from '@/views/EstimationPage';
import { BoardPage } from '@/views/BoardPage';
import { SprintsPage } from '@/views/SprintsPage';
import { IssuesPage } from '@/views/IssuesPage';
import { TeamsPage } from '@/views/TeamsPage';
import { UsersPage } from '@/views/UsersPage';
import { RolesPage } from '@/views/RolesPage';
import { ReportsPage } from '@/views/ReportsPage';
import { SettingsPage } from '@/views/SettingsPage';

// Super Admin Pages
import { SuperAdminDashboard } from '@/views/super-admin/SuperAdminDashboard';
import { TenantsPage } from '@/views/super-admin/TenantsPage';
import { TenantDetailPage } from '@/views/super-admin/TenantDetailPage';
import { PlatformUsersPage } from '@/views/super-admin/PlatformUsersPage';
import { PlatformAuditLogsPage } from '@/views/super-admin/PlatformAuditLogsPage';
import { PlatformSettingsPage } from '@/views/super-admin/PlatformSettingsPage';
import { TenantAdminsPage } from '@/views/super-admin/TenantAdminsPage';
import { GlobalRolesPermissionsPage } from '@/views/super-admin/GlobalRolesPermissionsPage';

// Tenant Admin Pages
import { TenantAdminDashboard } from '@/views/tenant-admin/TenantAdminDashboard';
import { TenantUsersPage } from '@/views/tenant-admin/TenantUsersPage';
import { TenantUserDetailPage } from '@/views/tenant-admin/TenantUserDetailPage';
import { TenantRolesPage } from '@/views/tenant-admin/TenantRolesPage';
import { TenantRoleDetailPage } from '@/views/tenant-admin/TenantRoleDetailPage';
import { TenantInvitationsPage } from '@/views/tenant-admin/TenantInvitationsPage';
import { TenantSettingsPage } from '@/views/tenant-admin/TenantSettingsPage';

// Common Modals & Global Overlays
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { ToastContainer } from '@/components/common/Toast';
import { CreateTenantModal } from '@/components/modals/CreateTenantModal';
import { ProvisionTenantAdminModal } from '@/components/modals/ProvisionTenantAdminModal';
import { CreateUserModal } from '@/components/modals/CreateUserModal';
import { InviteUserModal } from '@/components/modals/InviteUserModal';
import { CreateRoleModal } from '@/components/modals/CreateRoleModal';
import { ChangeRoleModal } from '@/components/modals/ChangeRoleModal';
import { ChangePasswordModal } from '@/components/modals/ChangePasswordModal';
import { IssueDetailDrawer } from '@/components/issue/IssueDetailDrawer';
import { CommandPalette } from '@/components/shell/CommandPalette';
import { NotificationsDrawer } from '@/components/shell/NotificationsDrawer';
import { QuickCreateModal } from '@/components/shell/QuickCreateModal';
import { CreateSprintModal } from '@/components/shell/CreateSprintModal';
import { CreateProjectModal } from '@/components/shell/CreateProjectModal';
import { CreateTeamModal } from '@/components/shell/CreateTeamModal';
import { ManageProjectAccessModal } from '@/components/modals/ManageProjectAccessModal';

const SuperAdminContentRouter: React.FC = () => {
  const { currentPage } = useUI();

  switch (currentPage) {
    case 'super-admin-dashboard':
    case 'super-admin':
      return <SuperAdminDashboard />;
    case 'super-admin-tenants':
      return <TenantsPage />;
    case 'super-admin-tenant-detail':
      return <TenantDetailPage />;
    case 'super-admin-users':
      return <PlatformUsersPage />;
    case 'super-admin-admin-users':
      return <TenantAdminsPage />;
    case 'super-admin-roles-permissions':
      return <GlobalRolesPermissionsPage />;
    case 'super-admin-audit-logs':
      return <PlatformAuditLogsPage />;
    case 'super-admin-settings':
      return <PlatformSettingsPage />;
    case 'not-found':
      return <NotFoundPage />;
    case 'not-authorized':
      return <NotAuthorizedPage />;
    default:
      return <SuperAdminDashboard />;
  }
};

const TenantAdminContentRouter: React.FC = () => {
  const { currentPage } = useUI();

  switch (currentPage) {
    case 'tenant-admin-dashboard':
    case 'dashboard':
      return <TenantAdminDashboard />;
    case 'tenant-admin-users':
    case 'users':
      return <TenantUsersPage />;
    case 'tenant-admin-user-detail':
      return <TenantUserDetailPage />;
    case 'tenant-admin-roles':
    case 'roles':
      return <TenantRolesPage />;
    case 'tenant-admin-role-detail':
      return <TenantRoleDetailPage />;
    case 'tenant-admin-invitations':
      return <TenantInvitationsPage />;
    case 'tenant-admin-settings':
    case 'settings':
      return <TenantSettingsPage />;
    case 'projects':
      return <ProjectsPage />;
    case 'project-overview':
      return <ProjectOverviewPage />;
    case 'backlog':
      return <BacklogPage />;
    case 'estimation':
      return <EstimationPage />;
    case 'board':
      return <BoardPage />;
    case 'sprints':
      return <SprintsPage />;
    case 'issues':
      return <IssuesPage />;
    case 'teams':
      return <TeamsPage />;
    case 'reports':
      return <ReportsPage />;
    case 'my-work':
      return <MyWorkPage />;
    case 'super-admin-dashboard':
    case 'super-admin-tenants':
    case 'super-admin-users':
    case 'super-admin-audit-logs':
    case 'super-admin-settings':
    case 'super-admin':
      return <NotAuthorizedPage />;
    case 'not-found':
      return <NotFoundPage />;
    case 'not-authorized':
      return <NotAuthorizedPage />;
    default:
      return <TenantAdminDashboard />;
  }
};

const UserContentRouter: React.FC = () => {
  const { currentPage, currentUser } = useUI();

  const isAdmin =
    currentUser?.authRole === 'TENANT_ADMIN' ||
    currentUser?.authRole === 'SUPER_ADMIN' ||
    (currentUser?.role && currentUser?.role.toLowerCase().includes('admin')) ||
    (currentUser?.role && (currentUser?.role.toLowerCase().includes('manager') || currentUser?.role.toLowerCase().includes('lead'))) ||
    currentUser?.permissions?.includes('project.manage') ||
    currentUser?.permissions?.includes('project.create') ||
    currentUser?.permissions?.includes('project.view') ||
    currentUser?.permissions?.includes('team.manage');

  switch (currentPage) {
    case 'dashboard':
      return <DashboardPage />;
    case 'my-work':
      return <MyWorkPage />;
    case 'projects':
      return isAdmin ? <ProjectsPage /> : <NotAuthorizedPage />;
    case 'project-overview':
      return <ProjectOverviewPage />;
    case 'backlog':
      return <BacklogPage />;
    case 'estimation':
      return <EstimationPage />;
    case 'board':
      return <BoardPage />;
    case 'sprints':
      return <SprintsPage />;
    case 'issues':
      return <IssuesPage />;
    case 'teams':
      return isAdmin ? <TeamsPage /> : <NotAuthorizedPage />;
    case 'users':
      return <UsersPage />;
    case 'roles':
      return <RolesPage />;
    case 'reports':
      return <ReportsPage />;
    case 'settings':
      return <SettingsPage />;
    // Guard against unauthorized admin access
    case 'super-admin-dashboard':
    case 'super-admin-tenants':
    case 'super-admin-tenant-detail':
    case 'super-admin-users':
    case 'super-admin-audit-logs':
    case 'super-admin-settings':
    case 'super-admin':
    case 'tenant-admin-dashboard':
    case 'tenant-admin-users':
    case 'tenant-admin-user-detail':
    case 'tenant-admin-roles':
    case 'tenant-admin-role-detail':
    case 'tenant-admin-invitations':
    case 'tenant-admin-settings':
      return <NotAuthorizedPage />;
    case 'not-found':
      return <NotFoundPage />;
    case 'not-authorized':
      return <NotAuthorizedPage />;
    default:
      return <DashboardPage />;
  }
};

const AppCore: React.FC = () => {
  const { currentPage, authRole, isLoggedIn, isInitializing } = useUI();

  // 0. Initializing session check
  if (isInitializing) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-950 text-slate-200">
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex items-center justify-center">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 animate-pulse">
              <span className="text-white font-bold text-lg tracking-wider">P</span>
            </div>
            <div className="absolute -inset-2 rounded-2xl border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
          </div>
          <div className="text-xs font-medium text-slate-400 tracking-wider uppercase">Loading Workspace</div>
        </div>
      </div>
    );
  }

  // 1. Unauthenticated: always render LandingPage on root /
  if (!isLoggedIn) {
    return <LandingPage />;
  }

  // 2. Authenticated shell routing based on authRole
  return (
    <>
      {authRole === 'SUPER_ADMIN' && (
        <SuperAdminShell>
          <SuperAdminContentRouter />
        </SuperAdminShell>
      )}

      {authRole === 'TENANT_ADMIN' && (
        <TenantAdminShell>
          <TenantAdminContentRouter />
        </TenantAdminShell>
      )}

      {authRole === 'USER' && (
        <UserShell>
          <UserContentRouter />
        </UserShell>
      )}

      {/* Global Modals & Notifications */}
      <ConfirmationDialog />
      <ToastContainer />
      <CreateTenantModal />
      <ProvisionTenantAdminModal />
      <CreateUserModal />
      <InviteUserModal />
      <CreateRoleModal />
      <ChangeRoleModal />
      <ChangePasswordModal />
      <IssueDetailDrawer />
      <CommandPalette />
      <NotificationsDrawer />
      <QuickCreateModal />
      <CreateSprintModal />
      <CreateProjectModal />
      <CreateTeamModal />
      <ManageProjectAccessModal />
    </>
  );
};

export const MockApp: React.FC = () => {
  return <AppCore />;
};
