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
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Sparkles,
} from 'lucide-react';
import { Topbar } from './Topbar';

interface UserShellProps {
  children: ReactNode;
}

export const UserShell: React.FC<UserShellProps> = ({ children }) => {
  const {
    currentPage,
    navigateTo,
    sidebarCollapsed,
    toggleSidebar,
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
    setIsQuickCreateOpen,
    activeTenant,
    currentUser,
  } = useUI();

  const workspaceNav = [
    {
      id: 'dashboard' as PageId,
      label: 'My Work & Dashboard',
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
      label: 'All Issues',
      icon: <ListTodo className="w-4 h-4" />,
    },
    {
      id: 'teams' as PageId,
      label: 'Teams',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'reports' as PageId,
      label: 'Reports & Velocity',
      icon: <BarChart3 className="w-4 h-4" />,
    },
  ];

  const isAdmin =
    currentUser?.authRole === 'TENANT_ADMIN' ||
    currentUser?.authRole === 'SUPER_ADMIN' ||
    (currentUser?.role && currentUser?.role.toLowerCase().includes('admin')) ||
    currentUser?.permissions?.includes('project.manage') ||
    currentUser?.permissions?.includes('team.manage');

  const visibleWorkspaceNav = workspaceNav.filter((item) => {
    if (item.id === 'projects' || item.id === 'teams') {
      return isAdmin;
    }
    return true;
  });

  const personalNav = [
    {
      id: 'settings' as PageId,
      label: 'Profile & Settings',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#090d16] text-zinc-900 dark:text-slate-100 flex font-sans antialiased selection:bg-zinc-900 selection:text-white dark:selection:bg-slate-700 transition-colors">
      {/* Mobile Drawer Overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsMobileSidebarOpen(false)}
          />

          {/* Slide-in sidebar drawer */}
          <aside className="relative w-64 max-w-[80vw] h-full bg-[#fbfbfb] dark:bg-slate-900 border-r border-zinc-200 dark:border-slate-800 flex flex-col justify-between z-10 shadow-2xl animate-in slide-in-from-left duration-200">
            {/* Header */}
            <div className="h-12 border-b border-zinc-200 dark:border-slate-800 px-3.5 flex items-center justify-between shrink-0 bg-[#fbfbfb] dark:bg-slate-900">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 rounded bg-zinc-900 dark:bg-indigo-600 text-white font-semibold text-xs flex items-center justify-center tracking-wider shrink-0">
                  {activeTenant.name.substring(0, 2).toUpperCase()}
                </div>
                <div className="truncate">
                  <div className="text-xs font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-1.5">
                    <span className="truncate">{activeTenant.name}</span>
                  </div>
                  <div className="text-[9px] font-mono text-zinc-500 dark:text-slate-400">
                    {currentUser.role}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                aria-label="Close mobile sidebar"
                className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 p-1 rounded hover:bg-zinc-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Nav content */}
            <div className="flex-1 overflow-y-auto py-3 px-2 space-y-5 text-xs">
              <div className="px-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileSidebarOpen(false);
                    setIsQuickCreateOpen(true);
                  }}
                  className="w-full h-8 bg-zinc-900 hover:bg-zinc-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-medium rounded-[5px] flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Issue</span>
                </button>
              </div>

              <div>
                <div className="px-2 mb-1 text-[10px] font-semibold tracking-wider text-zinc-400 dark:text-slate-500 uppercase">
                  Workspace
                </div>
                <div className="space-y-0.5">
                  {visibleWorkspaceNav.map((item) => {
                    const isActive = currentPage === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => navigateTo(item.id)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] text-xs font-medium transition-colors cursor-pointer ${isActive
                            ? 'bg-zinc-200/80 dark:bg-slate-800 text-zinc-900 dark:text-white font-semibold'
                            : 'text-zinc-600 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-slate-800/60 hover:text-zinc-900 dark:hover:text-slate-200'
                          }`}
                      >
                        <span className="shrink-0 text-zinc-500 dark:text-slate-400">{item.icon}</span>
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="px-2 mb-1 text-[10px] font-semibold tracking-wider text-zinc-400 dark:text-slate-500 uppercase">
                  Preferences
                </div>
                <div className="space-y-0.5">
                  {personalNav.map((item) => {
                    const isActive = currentPage === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => navigateTo(item.id)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] text-xs font-medium transition-colors cursor-pointer ${isActive
                            ? 'bg-zinc-200/80 dark:bg-slate-800 text-zinc-900 dark:text-white font-semibold'
                            : 'text-zinc-600 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-slate-800/60 hover:text-zinc-900 dark:hover:text-slate-200'
                          }`}
                      >
                        <span className="shrink-0 text-zinc-500 dark:text-slate-400">{item.icon}</span>
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-zinc-200 dark:border-slate-800 bg-[#fbfbfb] dark:bg-slate-900">
              <div className="px-2 py-1 flex items-center justify-between text-[11px] font-mono text-zinc-500 dark:text-slate-400">
                <span>{currentUser.name}</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Regular Desktop User Sidebar */}
      <aside
        className={`hidden md:flex h-screen sticky top-0 bg-[#fbfbfb] dark:bg-slate-900 border-r border-zinc-200 dark:border-slate-800 flex-col justify-between transition-all duration-200 z-30 shrink-0 select-none ${sidebarCollapsed ? 'w-14' : 'w-56'
          }`}
      >
        {/* Brand Header */}
        <div className="h-12 border-b border-zinc-200 dark:border-slate-800 px-3.5 flex items-center justify-between shrink-0 bg-[#fbfbfb] dark:bg-slate-900">
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded bg-zinc-900 dark:bg-indigo-600 text-white font-semibold text-xs flex items-center justify-center tracking-wider shrink-0">
                {activeTenant.name.substring(0, 2).toUpperCase()}
              </div>
              <div className="truncate">
                <div className="text-xs font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-1.5">
                  <span className="truncate">{activeTenant.name}</span>
                </div>
                <div className="text-[9px] font-mono text-zinc-500 dark:text-slate-400">
                  {currentUser.role}
                </div>
              </div>
            </div>
          ) : (
            <div className="w-6 h-6 rounded bg-zinc-900 dark:bg-indigo-600 text-white font-semibold text-xs flex items-center justify-center tracking-wider mx-auto">
              {activeTenant.name.substring(0, 2).toUpperCase()}
            </div>
          )}

          <button
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 p-1 rounded hover:bg-zinc-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Scrollable Nav Section */}
        <div className="flex-1 overflow-y-auto py-3 px-2 space-y-5 text-xs">
          {/* Quick Create Issue button */}
          {!sidebarCollapsed && (
            <div className="px-1.5">
              <button
                type="button"
                onClick={() => setIsQuickCreateOpen(true)}
                title="Create New Issue (Alt+C)"
                className="w-full h-7 bg-zinc-900 hover:bg-zinc-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-medium rounded-[5px] flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Issue</span>
                <kbd className="text-[9px] font-mono opacity-60 ml-1">Alt+C</kbd>
              </button>
            </div>
          )}

          {/* WORKSPACE SECTION */}
          <div>
            {!sidebarCollapsed && (
              <div className="px-2 mb-1 text-[10px] font-semibold tracking-wider text-zinc-400 dark:text-slate-500 uppercase">
                Workspace
              </div>
            )}
            <div className="space-y-0.5">
              {visibleWorkspaceNav.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTo(item.id)}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[5px] text-xs font-medium transition-colors cursor-pointer ${isActive
                        ? 'bg-zinc-200/80 dark:bg-slate-800 text-zinc-900 dark:text-white font-semibold'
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

          {/* PERSONAL / PREFERENCES SECTION */}
          <div>
            {!sidebarCollapsed && (
              <div className="px-2 mb-1 text-[10px] font-semibold tracking-wider text-zinc-400 dark:text-slate-500 uppercase">
                Preferences
              </div>
            )}
            <div className="space-y-0.5">
              {personalNav.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTo(item.id)}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[5px] text-xs font-medium transition-colors cursor-pointer ${isActive
                        ? 'bg-zinc-200/80 dark:bg-slate-800 text-zinc-900 dark:text-white font-semibold'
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
        </div>

        {/* Footer info */}
        <div className="p-2 border-t border-zinc-200 dark:border-slate-800 bg-[#fbfbfb] dark:bg-slate-900">
          {!sidebarCollapsed && (
            <div className="px-2 py-1 flex items-center justify-between text-[10px] font-mono text-zinc-400 dark:text-slate-500">
              <span>{currentUser.name}</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <Topbar />
        <main className="flex-1 bg-[#fafafa] dark:bg-slate-950 text-zinc-900 dark:text-slate-100 overflow-y-auto transition-colors">{children}</main>
      </div>
    </div>
  );
};
