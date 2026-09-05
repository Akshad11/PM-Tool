import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageId } from '@/types';
import {
  LayoutDashboard,
  CheckCircle2,
  FolderKanban,
  KanbanSquare,
  ListTodo,
  TrendingUp,
  Layers,
  Users,
  Shield,
  Settings,
  Server,
  ChevronLeft,
  ChevronRight,
  Plus,
  Compass,
  FileText,
  BarChart3,
  CalendarDays,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    currentPage,
    navigateTo,
    activeProject,
    sidebarCollapsed,
    toggleSidebar,
    setIsQuickCreateOpen,
    unreadNotifCount,
  } = useUI();

  const isSuperAdmin = currentPage === 'super-admin';

  interface NavItem {
    id: PageId;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }

  const workspaceNav: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'my-work', label: 'My Work', icon: <CheckCircle2 className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'issues', label: 'Issues', icon: <ListTodo className="w-4 h-4" /> },
    { id: 'teams', label: 'Teams', icon: <Users className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  const projectNav: NavItem[] = [
    { id: 'project-overview', label: 'Overview', icon: <Compass className="w-4 h-4" /> },
    { id: 'backlog', label: 'Backlog', icon: <ListTodo className="w-4 h-4" /> },
    { id: 'board', label: 'Board', icon: <KanbanSquare className="w-4 h-4" /> },
    { id: 'sprints', label: 'Sprints', icon: <TrendingUp className="w-4 h-4" /> },
  ];

  const adminNav: NavItem[] = [
    { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
    { id: 'roles', label: 'Roles & Permissions', icon: <Shield className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <aside
      className={`h-screen sticky top-0 bg-[#fbfbfb] border-r border-zinc-200 flex flex-col justify-between transition-all duration-200 z-30 shrink-0 select-none ${
        sidebarCollapsed ? 'w-14' : 'w-56'
      }`}
    >
      {/* Top Header / Brand */}
      <div className="h-12 border-b border-zinc-200 px-3.5 flex items-center justify-between shrink-0 bg-[#fbfbfb]">
        {!sidebarCollapsed ? (
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded bg-zinc-900 text-white font-semibold text-xs flex items-center justify-center tracking-wider shrink-0">
              P
            </div>
            <div className="truncate">
              <div className="text-xs font-bold text-zinc-900 tracking-tight flex items-center gap-1.5">
                <span>PULSE PM</span>
                <span className="text-[9px] font-mono font-normal text-zinc-400 bg-zinc-100 px-1 py-0.2 rounded border border-zinc-200">
                  SaaS
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-6 h-6 rounded bg-zinc-900 text-white font-semibold text-xs flex items-center justify-center tracking-wider mx-auto">
            P
          </div>
        )}

        <button
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="text-zinc-400 hover:text-zinc-700 p-1 rounded hover:bg-zinc-200/60 transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Navigation Links Scrollable Body */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-5 text-xs">
        {/* Quick Issue Create shortcut button in sidebar */}
        {!sidebarCollapsed && (
          <div className="px-1.5">
            <button
              onClick={() => setIsQuickCreateOpen(true)}
              className="w-full h-7 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium rounded-[5px] flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Issue</span>
              <kbd className="text-[9px] font-mono text-zinc-400 ml-1">C</kbd>
            </button>
          </div>
        )}

        {isSuperAdmin ? (
          /* Separate Super Admin Mode Navigation */
          <div>
            {!sidebarCollapsed && (
              <div className="px-2 mb-1.5 text-[10px] font-semibold tracking-wider text-red-600 uppercase">
                Platform Admin
              </div>
            )}
            <button
              onClick={() => navigateTo('super-admin')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[5px] font-medium transition-colors ${
                currentPage === 'super-admin'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900'
              } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
            >
              <Server className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Tenants & Audits</span>}
            </button>

            <div className="mt-4 pt-4 border-t border-zinc-200">
              <button
                onClick={() => navigateTo('dashboard')}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-zinc-500 hover:text-zinc-900 text-xs rounded hover:bg-zinc-100 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                {!sidebarCollapsed && <span>Exit Platform Admin</span>}
              </button>
            </div>
          </div>
        ) : (
          /* Normal Tenant Navigation */
          <>
            {/* WORKSPACE SECTION */}
            <div>
              {!sidebarCollapsed && (
                <div className="px-2 mb-1 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                  Workspace
                </div>
              )}
              <div className="space-y-0.5">
                {workspaceNav.map((item) => {
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigateTo(item.id)}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[5px] text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-zinc-200/80 text-zinc-900 font-semibold'
                          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                      } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
                    >
                      <span className="shrink-0 text-zinc-500">{item.icon}</span>
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PROJECT SECTION (Contextual) */}
            <div>
              {!sidebarCollapsed && (
                <div className="px-2 mb-1 flex items-center justify-between text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                  <span>Project: {activeProject?.key || 'PROJ'}</span>
                </div>
              )}
              <div className="space-y-0.5">
                {projectNav.map((item) => {
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigateTo(item.id, activeProject?.id)}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[5px] text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-zinc-200/80 text-zinc-900 font-semibold'
                          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                      } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
                    >
                      <span className="shrink-0 text-zinc-500">{item.icon}</span>
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ADMINISTRATION SECTION */}
            <div>
              {!sidebarCollapsed && (
                <div className="px-2 mb-1 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                  Administration
                </div>
              )}
              <div className="space-y-0.5">
                {adminNav.map((item) => {
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigateTo(item.id)}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[5px] text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-zinc-200/80 text-zinc-900 font-semibold'
                          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                      } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
                    >
                      <span className="shrink-0 text-zinc-500">{item.icon}</span>
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Bottom Footer: Super Admin link & Shortcuts indicator */}
      <div className="p-2 border-t border-zinc-200 bg-[#fbfbfb] space-y-1">
        {!isSuperAdmin && (
          <button
            onClick={() => navigateTo('super-admin')}
            title="Super Admin Platform Management"
            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-[11px] font-medium text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            }`}
          >
            <Server className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
            {!sidebarCollapsed && <span>Platform Admin</span>}
          </button>
        )}

        {!sidebarCollapsed && (
          <div className="px-2 py-1 flex items-center justify-between text-[10px] font-mono text-zinc-400">
            <span>Cmd+K Search</span>
            <span>v2.4.0</span>
          </div>
        )}
      </div>
    </aside>
  );
};
