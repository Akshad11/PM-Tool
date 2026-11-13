import React, { ReactNode, useState, useRef, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import { PageId } from '@/types';
import {
  Server,
  LayoutDashboard,
  Building2,
  Users2,
  ScrollText,
  SlidersHorizontal,
  Search,
  LogOut,
  ChevronDown,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ExternalLink,
  Plus,
  Menu,
  X,
  Sun,
  Moon,
  ShieldCheck,
  KeyRound,
  UserCheck,
} from 'lucide-react';
import { Button } from '../common/Button';

interface SuperAdminShellProps {
  children: ReactNode;
}

export const SuperAdminShell: React.FC<SuperAdminShellProps> = ({ children }) => {
  const {
    currentPage,
    navigateTo,
    sidebarCollapsed,
    toggleSidebar,
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
    toggleMobileSidebar,
    setIsCreateTenantOpen,
    setIsCommandPaletteOpen,
    logout,
    selectedTenantForDetail,
    currentUser,
    theme,
    toggleTheme,
  } = useUI();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isUserMenuOpen]);

  const platformNav = [
    {
      id: 'super-admin-dashboard' as PageId,
      label: 'Platform Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'super-admin-tenants' as PageId,
      label: 'Tenants',
      icon: <Building2 className="w-4 h-4" />,
    },
    {
      id: 'super-admin-admin-users' as PageId,
      label: 'Admin Users',
      icon: <UserCheck className="w-4 h-4" />,
    },
    {
      id: 'super-admin-roles-permissions' as PageId,
      label: 'Roles & Permissions',
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    {
      id: 'super-admin-users' as PageId,
      label: 'Platform Users',
      icon: <Users2 className="w-4 h-4" />,
    },
    {
      id: 'super-admin-audit-logs' as PageId,
      label: 'Audit Logs',
      icon: <ScrollText className="w-4 h-4" />,
    },
  ];

  const settingsNav = [
    {
      id: 'super-admin-settings' as PageId,
      label: 'Platform Settings',
      icon: <SlidersHorizontal className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#0b0f17] text-zinc-900 dark:text-slate-100 flex font-sans antialiased selection:bg-zinc-900 selection:text-white dark:selection:bg-slate-700">
      {/* Mobile Drawer Overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full bg-[#fbfbfb] dark:bg-slate-900 border-r border-zinc-200 dark:border-slate-800 flex flex-col justify-between z-10 shadow-2xl animate-in slide-in-from-left duration-200">
            {/* Header */}
            <div className="h-12 border-b border-zinc-200 dark:border-slate-800 px-3.5 flex items-center justify-between shrink-0 bg-[#fbfbfb] dark:bg-slate-900">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 rounded bg-purple-950 text-purple-200 border border-purple-800 font-bold text-xs flex items-center justify-center tracking-wider shrink-0">
                  <ShieldAlert className="w-3.5 h-3.5" />
                </div>
                <div className="truncate">
                  <div className="text-xs font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-1.5">
                    <span>PULSE ADMIN</span>
                      <span className="text-[9px] font-mono font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.5 rounded border border-purple-200 dark:border-purple-800/80">
                        PLATFORM
                      </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                aria-label="Close mobile sidebar"
                className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 p-1 rounded hover:bg-zinc-200/60 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Nav Section */}
            <div className="flex-1 overflow-y-auto py-3 px-2 space-y-5 text-xs">
              <div className="px-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileSidebarOpen(false);
                    setIsCreateTenantOpen(true);
                  }}
                  className="w-full h-8 bg-purple-900 hover:bg-purple-800 text-white border border-purple-800 text-xs font-medium rounded-[5px] flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Provision Tenant</span>
                </button>
              </div>

              <div>
                <div className="px-2 mb-1 text-[10px] font-semibold tracking-wider text-zinc-400 dark:text-slate-500 uppercase">
                  Cluster & Multi-Tenant
                </div>
                <div className="space-y-0.5">
                  {platformNav.map((item) => {
                    const isActive = currentPage === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => navigateTo(item.id)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] text-xs font-medium transition-colors ${isActive
                            ? 'bg-purple-100 dark:bg-purple-950/80 text-purple-950 dark:text-purple-200 font-semibold'
                            : 'text-zinc-600 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-slate-800/60 hover:text-zinc-900 dark:hover:text-slate-100'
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
                <div className="px-2 mb-1 text-[10px] font-semibold tracking-wider text-zinc-400 dark:text-slate-500 uppercase">
                  Configuration
                </div>
                <div className="space-y-0.5">
                  {settingsNav.map((item) => {
                    const isActive = currentPage === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => navigateTo(item.id)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] text-xs font-medium transition-colors ${isActive
                            ? 'bg-purple-100 dark:bg-purple-950/80 text-purple-950 dark:text-purple-200 font-semibold'
                            : 'text-zinc-600 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-slate-800/60 hover:text-zinc-900 dark:hover:text-slate-100'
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

            {/* Footer */}
            <div className="p-3 border-t border-zinc-200 dark:border-slate-800 bg-[#fbfbfb] dark:bg-slate-900">
              <div className="flex items-center gap-2 px-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-mono text-zinc-400 dark:text-slate-500">All systems operational</span>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Super Admin Dedicated Desktop Sidebar */}
      <aside
        className={`hidden md:flex h-screen sticky top-0 bg-[#fbfbfb] dark:bg-slate-900 border-r border-zinc-200 dark:border-slate-800 flex-col justify-between transition-all duration-200 z-30 shrink-0 select-none ${sidebarCollapsed ? 'w-14' : 'w-56'
          }`}
      >
        {/* Brand Header */}
        <div className="h-12 border-b border-zinc-200 dark:border-slate-800 px-3.5 flex items-center justify-between shrink-0 bg-[#fbfbfb] dark:bg-slate-900">
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded bg-purple-950 text-purple-200 border border-purple-800 font-bold text-xs flex items-center justify-center tracking-wider shrink-0">
                <ShieldAlert className="w-3.5 h-3.5" />
              </div>
              <div className="truncate">
                <div className="text-xs font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-1.5">
                  <span>PULSE ADMIN</span>
                    <span className="text-[9px] font-mono font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.5 rounded border border-purple-200 dark:border-purple-800/80">
                      PLATFORM
                    </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-6 h-6 rounded bg-purple-950 text-purple-200 border border-purple-800 font-bold text-xs flex items-center justify-center tracking-wider mx-auto">
              <ShieldAlert className="w-3.5 h-3.5" />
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
          {/* Quick Action: New Tenant */}
          {!sidebarCollapsed && (
            <div className="px-1.5">
              <button
                type="button"
                onClick={() => setIsCreateTenantOpen(true)}
                className="w-full h-7 bg-purple-900 hover:bg-purple-800 text-white text-xs font-medium rounded-[5px] flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Tenant</span>
              </button>
            </div>
          )}

          {/* PLATFORM SECTION */}
          <div>
            {!sidebarCollapsed && (
              <div className="px-2 mb-1.5 text-[10px] font-semibold tracking-wider text-purple-700 dark:text-purple-400 uppercase">
                Platform Control
              </div>
            )}
            <div className="space-y-0.5">
              {platformNav.map((item) => {
                const isActive =
                  currentPage === item.id ||
                  (item.id === 'super-admin-tenants' && currentPage === 'super-admin-tenant-detail');
                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTo(item.id)}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[5px] text-xs font-medium transition-colors cursor-pointer ${isActive
                        ? 'bg-zinc-900 dark:bg-purple-950/80 text-white dark:text-purple-200 font-semibold shadow-xs'
                        : 'text-zinc-600 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-slate-800/60 hover:text-zinc-900 dark:hover:text-slate-100'
                      } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* SETTINGS SECTION */}
          <div>
            {!sidebarCollapsed && (
              <div className="px-2 mb-1.5 text-[10px] font-semibold tracking-wider text-zinc-400 dark:text-slate-500 uppercase">
                Settings
              </div>
            )}
            <div className="space-y-0.5">
              {settingsNav.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTo(item.id)}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[5px] text-xs font-medium transition-colors cursor-pointer ${isActive
                        ? 'bg-zinc-900 dark:bg-purple-950/80 text-white dark:text-purple-200 font-semibold shadow-xs'
                        : 'text-zinc-600 dark:text-slate-400 hover:bg-zinc-100 dark:hover:bg-slate-800/60 hover:text-zinc-900 dark:hover:text-slate-100'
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

        {/* Bottom Platform Status */}
        <div className="p-2 border-t border-zinc-200 dark:border-slate-800 bg-[#fbfbfb] dark:bg-slate-900 space-y-1">
          {!sidebarCollapsed && (
            <div className="px-2 py-1 text-[10px] font-mono text-zinc-500 dark:text-slate-400 space-y-0.5">
              <div className="flex items-center justify-between text-zinc-600 dark:text-slate-300">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Cluster: Healthy
                </span>
                <span>v3.2.0</span>
              </div>
              <div className="text-[9px] text-zinc-400 dark:text-slate-500">All systems operational</div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Super Admin Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Dedicated Platform Administration Header */}
        <header className="h-12 bg-white dark:bg-slate-900/90 border-b border-zinc-200 dark:border-slate-800 px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-20 select-none backdrop-blur-xs">
          {/* Left: Platform Context Title & Mobile Toggle */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={toggleMobileSidebar}
              aria-label="Open mobile menu"
              className="md:hidden p-1.5 -ml-1 text-zinc-600 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-slate-200 rounded-[5px] hover:bg-zinc-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 font-bold text-xs tracking-tight text-zinc-900 dark:text-white uppercase">
              <span className="text-purple-700 dark:text-purple-300 font-mono tracking-widest font-extrabold text-[10px] sm:text-[11px] bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.5 rounded border border-purple-200 dark:border-purple-800/80 truncate">
                PLATFORM
              </span>
            </div>

            {currentPage === 'super-admin-tenant-detail' && selectedTenantForDetail && (
              <>
                <span className="text-zinc-300 dark:text-slate-600">/</span>
                <span className="text-xs font-semibold text-zinc-800 dark:text-slate-200 truncate">
                  {selectedTenantForDetail.name}
                </span>
                  <span className="text-[10px] font-mono text-zinc-500 dark:text-slate-400 bg-zinc-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-zinc-200 dark:border-slate-700">
                    {selectedTenantForDetail.plan}
                  </span>
                </>
            )}
              </div>

            {/* Right: Theme Toggle, Search, Quick Tenant Create, Admin Profile & Log out */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Theme Toggle Button */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                className="p-1.5 rounded-[5px] border border-zinc-200 dark:border-slate-700 bg-zinc-50 dark:bg-slate-800 hover:bg-zinc-100 dark:hover:bg-slate-700 text-zinc-600 dark:text-slate-300 transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-zinc-600" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsCommandPaletteOpen(true)}
                className="flex items-center gap-2 h-7 px-2.5 bg-zinc-50 dark:bg-slate-800 hover:bg-zinc-100 dark:hover:bg-slate-700 border border-zinc-200 dark:border-slate-700 rounded-[5px] text-xs text-zinc-400 dark:text-slate-400 hover:text-zinc-700 dark:hover:text-slate-200 transition-colors shadow-2xs cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-zinc-400 dark:text-slate-400" />
                <span className="hidden sm:inline text-xs text-zinc-500 dark:text-slate-400">Search platform...</span>
                  <kbd className="hidden sm:inline-flex items-center text-[10px] font-mono text-zinc-400 dark:text-slate-400 bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-zinc-200 dark:border-slate-700">
                    ⌘K
                  </kbd>
              </button>

              <Button
                variant="primary"
                size="xs"
                onClick={() => setIsCreateTenantOpen(true)}
                leftIcon={<Plus className="w-3 h-3" />}
                className="h-7 px-2.5 bg-purple-900 hover:bg-purple-800 text-white"
              >
                <span className="hidden sm:inline">New Tenant</span>
              </Button>

              {/* Admin User Menu */}
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-1.5 p-1 rounded-[5px] hover:bg-zinc-100 dark:hover:bg-slate-800 transition-colors border border-zinc-200 dark:border-slate-700 cursor-pointer"
                >
                  <div className="w-5 h-5 rounded bg-purple-950 text-purple-200 border border-purple-800 font-bold text-[10px] flex items-center justify-center">
                    {currentUser?.initials || 'SA'}
                  </div>
                  <span className="text-xs font-semibold text-zinc-800 dark:text-slate-200 hidden sm:inline">
                    {currentUser?.name || 'Root Super Admin'}
                  </span>
                  <ChevronDown className="w-3 h-3 text-zinc-400 dark:text-slate-400" />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-56 rounded-[6px] bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 shadow-xl py-1 text-xs z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3 py-2 border-b border-zinc-100 dark:border-slate-800 bg-zinc-50/50 dark:bg-slate-800/50">
                      <div className="font-semibold text-zinc-900 dark:text-slate-100">{currentUser?.name || 'Root Super Admin'}</div>
                      <div className="text-[11px] text-zinc-500 dark:text-slate-400 truncate">{currentUser?.email || 'superadmin@system.com'}</div>
                      <div className="text-[10px] font-semibold text-purple-700 dark:text-purple-300 mt-0.5">
                        Super Administrator
                      </div>
                    </div>

                    <div className="py-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          navigateTo('super-admin-settings');
                        }}
                        className="w-full text-left px-3 py-1.5 text-zinc-700 dark:text-slate-300 hover:bg-zinc-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-400 dark:text-slate-400" />
                        <span>Platform Settings</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          logout();
                        }}
                        className="w-full text-left px-3 py-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2 border-t border-zinc-100 dark:border-slate-800 mt-1 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 bg-[#fafafa] dark:bg-[#0b0f17] overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};

