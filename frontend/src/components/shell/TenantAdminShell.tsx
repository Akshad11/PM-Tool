import React, { ReactNode } from 'react';
import { useUI } from '@/context/UIContext';
import { PageId } from '@/types';
import {
  LayoutDashboard,
  Kanban,
  Zap,
  Layers,
  FolderKanban,
  ListTodo,
  Users,
  BarChart3,
  Shield,
  UserPlus,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  Building2,
  Users2,
  Lock,
  MailCheck,
  X,
  Sparkles,
} from 'lucide-react';
import { Topbar } from './Topbar';

interface TenantAdminShellProps {
  children: ReactNode;
}

export const TenantAdminShell: React.FC<TenantAdminShellProps> = ({ children }) => {
  const {
    currentPage,
    navigateTo,
    sidebarCollapsed,
    toggleSidebar,
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
    setIsInviteUserOpen,
    activeWorkspace,
    activeTenant,
    isImpersonating,
    exitImpersonation,
  } = useUI();

  const tenantNav = [
    {
      id: 'tenant-admin-dashboard' as PageId,
      label: 'Tenant Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'board' as PageId,
      label: 'Scrum Board',
      icon: <Kanban className="w-4 h-4" />,
    },
    {
      id: 'sprints' as PageId,
      label: 'Sprints',
      icon: <Zap className="w-4 h-4" />,
    },
    {
      id: 'backlog' as PageId,
      label: 'Backlog',
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: 'estimation' as PageId,
      label: 'Estimation Room',
      icon: <Sparkles className="w-4 h-4 text-amber-500" />,
    },
    {
      id: 'projects' as PageId,
      label: 'Projects',
      icon: <FolderKanban className="w-4 h-4" />,
    },
    {
      id: 'issues' as PageId,
      label: 'Issues',
      icon: <ListTodo className="w-4 h-4" />,
    },
    {
      id: 'teams' as PageId,
      label: 'Teams',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'reports' as PageId,
      label: 'Reports',
      icon: <BarChart3 className="w-4 h-4" />,
    },
  ];

  const adminNav = [
    {
      id: 'tenant-admin-users' as PageId,
      label: 'Users',
      icon: <Users2 className="w-4 h-4" />,
    },
    {
      id: 'tenant-admin-roles' as PageId,
      label: 'Roles',
      icon: <Shield className="w-4 h-4" />,
    },
    {
      id: 'tenant-admin-invitations' as PageId,
      label: 'Invitations',
      icon: <MailCheck className="w-4 h-4" />,
    },
    {
      id: 'tenant-admin-settings' as PageId,
      label: 'Tenant Settings',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Impersonation Banner */}
      {isImpersonating && (
        <div className="bg-gradient-to-r from-amber-600 via-amber-700 to-indigo-700 text-white px-4 py-2 flex items-center justify-between shadow-md z-40 text-xs shrink-0 font-medium border-b border-amber-500/30">
          <div className="flex items-center gap-2.5">
            <span className="bg-black/30 border border-white/20 px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider">
              🛡️ Super Admin Impersonation
            </span>
            <span className="text-amber-50">
              Active Control Session as Tenant Administrator for <strong className="text-white font-bold">{activeTenant.name}</strong> ({activeTenant.domain || `${activeTenant.slug}.internal`})
            </span>
          </div>
          <button
            type="button"
            onClick={exitImpersonation}
            className="bg-black/30 hover:bg-black/50 text-white px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-white/20 hover:border-white/40 shadow-sm"
          >
            <span>Exit & Return to Super Admin</span>
          </button>
        </div>
      )}

      {/* Mobile Drawer Overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full bg-[#fbfbfb] dark:bg-slate-900 border-r border-zinc-200 dark:border-slate-800 flex flex-col justify-between z-10 shadow-2xl animate-in slide-in-from-left duration-200">
            <div className="p-3 space-y-4 overflow-y-auto flex-1">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-md bg-zinc-900 dark:bg-purple-600 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-xs">
                    {activeTenant.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-zinc-900 dark:text-white truncate leading-tight">
                      {activeTenant.name}
                    </div>
                    <div className="text-[10px] text-zinc-400 dark:text-slate-500 font-mono truncate">
                      {activeTenant.domain || `${activeTenant.slug}.internal`}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-1 rounded-md text-zinc-400 hover:text-zinc-600 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-zinc-200/60 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileSidebarOpen(false);
                    setIsInviteUserOpen(true);
                  }}
                  className="w-full py-1.5 px-2.5 rounded-md bg-zinc-900 hover:bg-zinc-800 dark:bg-purple-600 dark:hover:bg-purple-500 text-white text-xs font-medium flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Invite User</span>
                </button>
              </div>

              <div>
                <div className="px-2 mb-1 text-[10px] font-semibold tracking-wider text-zinc-400 dark:text-slate-500 uppercase">
                  Workspace
                </div>
                <div className="space-y-0.5">
                  {tenantNav.map((item) => {
                    const isActive = currentPage === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => navigateTo(item.id)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-zinc-900 dark:bg-slate-800 text-white dark:text-purple-300 font-semibold shadow-xs'
                            : 'text-zinc-700 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-slate-800/60 hover:text-zinc-900 dark:hover:text-slate-200'
                        }`}
                      >
                        <span className="shrink-0">{item.icon}</span>
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="px-2 mb-1 text-[10px] font-semibold tracking-wider text-blue-600 dark:text-purple-400 uppercase">
                  Organization Settings
                </div>
                <div className="space-y-0.5">
                  {adminNav.map((item) => {
                    const isActive = currentPage === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => navigateTo(item.id)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-zinc-900 dark:bg-purple-600 text-white font-semibold shadow-xs'
                            : 'text-zinc-700 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-slate-800/60 hover:text-zinc-900 dark:hover:text-slate-200'
                        }`}
                      >
                        <span className="shrink-0">{item.icon}</span>
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-3 border-t border-zinc-200 dark:border-slate-800 bg-[#fbfbfb] dark:bg-slate-900">
              <div className="px-2 py-1 flex items-center justify-between text-[10px] font-mono text-zinc-400 dark:text-slate-500">
                <span>{activeTenant.plan} Plan</span>
                <span>{activeTenant.userCount} Seats</span>
              </div>
            </div>
          </aside>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden md:flex shrink-0 border-r border-zinc-200 dark:border-slate-800 bg-[#fbfbfb] dark:bg-slate-900 flex-col justify-between transition-all duration-200 ease-in-out ${
            sidebarCollapsed ? 'w-14' : 'w-56'
          }`}
        >
          <div className="p-3 space-y-4 overflow-y-auto">
            {/* Header: Workspace details and collapse */}
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200/80 dark:border-slate-800">
              {!sidebarCollapsed && (
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-md bg-zinc-900 dark:bg-purple-600 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-xs">
                    {activeTenant.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-zinc-900 dark:text-white truncate leading-tight">
                      {activeTenant.name}
                    </div>
                    <div className="text-[10px] text-zinc-400 dark:text-slate-500 font-mono truncate">
                      {activeTenant.domain || `${activeTenant.slug}.internal`}
                    </div>
                  </div>
                </div>
              )}
              {sidebarCollapsed && (
                <div className="w-7 h-7 mx-auto rounded-md bg-zinc-900 dark:bg-purple-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                  {activeTenant.name.substring(0, 2).toUpperCase()}
                </div>
              )}
              <button
                onClick={toggleSidebar}
                className={`p-1 rounded-md text-zinc-400 hover:text-zinc-600 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-zinc-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                  sidebarCollapsed ? 'mx-auto mt-2' : ''
                }`}
                title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {sidebarCollapsed ? (
                  <ChevronRight className="w-3.5 h-3.5" />
                ) : (
                  <ChevronLeft className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {/* TENANT SECTION */}
            <div>
              {!sidebarCollapsed && (
                <div className="px-2 mb-1 text-[10px] font-semibold tracking-wider text-zinc-400 dark:text-slate-500 uppercase">
                  Tenant
                </div>
              )}
              <div className="space-y-0.5">
                {tenantNav.map((item) => {
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigateTo(item.id)}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[5px] text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-zinc-200/80 dark:bg-slate-800 text-zinc-900 dark:text-white font-semibold shadow-2xs'
                          : 'text-zinc-600 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-slate-800/60 hover:text-zinc-900 dark:hover:text-slate-200'
                      } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
                    >
                      <span className="shrink-0 text-zinc-500 dark:text-slate-400">{item.icon}</span>
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ADMINISTRATION SECTION */}
            <div>
              {!sidebarCollapsed && (
                <div className="px-2 mb-1 text-[10px] font-semibold tracking-wider text-blue-600 dark:text-purple-400 uppercase">
                  Administration
                </div>
              )}
              <div className="space-y-0.5">
                {adminNav.map((item) => {
                  const isActive =
                    currentPage === item.id ||
                    (item.id === 'tenant-admin-users' && currentPage === 'tenant-admin-user-detail') ||
                    (item.id === 'tenant-admin-roles' && currentPage === 'tenant-admin-role-detail');
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigateTo(item.id)}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[5px] text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-zinc-900 dark:bg-purple-600 text-white font-semibold shadow-xs'
                          : 'text-zinc-700 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-slate-800/60 hover:text-zinc-900 dark:hover:text-slate-200'
                      } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
                    >
                      <span className="shrink-0">{item.icon}</span>
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer info */}
          <div className="p-2 border-t border-zinc-200 dark:border-slate-800 bg-[#fbfbfb] dark:bg-slate-900 space-y-1">
            {!sidebarCollapsed && (
              <div className="px-2 py-1 flex items-center justify-between text-[10px] font-mono text-zinc-400 dark:text-slate-500">
                <span>{activeTenant.plan} Plan</span>
                <span>{activeTenant.userCount} Seats</span>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
          <Topbar />
          <main className="flex-1 bg-[#fafafa] dark:bg-slate-950 overflow-y-auto transition-colors">{children}</main>
        </div>
      </div>
    </div>
  );
};
