import React, { useState, useRef, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import { Breadcrumbs } from './Breadcrumbs';
import { Button } from '../common/Button';
import { Dropdown } from '../common/Dropdown';
import { UserAvatar } from '../common/UserAvatar';
import {
  Search,
  Bell,
  Plus,
  Layers,
  FolderKanban,
  Check,
  ChevronDown,
  LogOut,
  User,
  Sliders,
  Sparkles,
  Menu,
  Sun,
  Moon,
} from 'lucide-react';

export const Topbar: React.FC = () => {
  const {
    workspaces,
    activeWorkspace,
    setActiveWorkspace,
    projects,
    activeProjectId,
    activeProject,
    setActiveProjectId,
    currentUser,
    setCurrentUser,
    users,
    unreadNotifCount,
    setIsNotificationsDrawerOpen,
    setIsCommandPaletteOpen,
    setIsQuickCreateOpen,
    navigateTo,
    logout,
    toggleMobileSidebar,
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

  const workspaceOptions = workspaces.map((ws) => ({
    value: ws.id,
    label: ws.name,
    sublabel: `${ws.plan} · ${ws.domain}`,
    icon: (
      <span className="w-4 h-4 rounded bg-zinc-900 text-white font-mono text-[9px] flex items-center justify-center font-bold">
        {ws.logoText}
      </span>
    ),
  }));

  const projectOptions = projects.map((p) => ({
    value: p.id,
    label: p.name,
    sublabel: `Key: ${p.key} · ${p.category}`,
    icon: <FolderKanban className="w-3.5 h-3.5 text-zinc-500" />,
  }));

  return (
    <header className="h-12 bg-white dark:bg-slate-900 border-b border-zinc-200 dark:border-slate-800 px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-20 select-none transition-colors">
      {/* Left: Context Switchers & Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Mobile Hamburger Menu Toggle */}
        <button
          type="button"
          onClick={toggleMobileSidebar}
          aria-label="Open mobile menu"
          className="md:hidden p-1.5 -ml-1 text-zinc-600 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-white rounded-[5px] hover:bg-zinc-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Workspace Switcher */}
        <Dropdown
          value={activeWorkspace.id}
          onChange={(val) => {
            const found = workspaces.find((w) => w.id === val);
            if (found) setActiveWorkspace(found);
          }}
          items={workspaceOptions}
          trigger={
            <button
              type="button"
              className="flex items-center gap-1.5 px-2 py-1 rounded-[5px] bg-zinc-50 dark:bg-slate-800 hover:bg-zinc-100 dark:hover:bg-slate-750 border border-zinc-200 dark:border-slate-700 text-xs font-medium text-zinc-800 dark:text-slate-200 transition-colors shadow-2xs cursor-pointer"
            >
              <span className="w-4 h-4 rounded bg-zinc-900 dark:bg-purple-600 text-white font-mono text-[9px] flex items-center justify-center font-bold">
                {activeWorkspace.logoText}
              </span>
              <span className="truncate max-w-[120px]">{activeWorkspace.name}</span>
              <ChevronDown className="w-3 h-3 text-zinc-400 dark:text-slate-500" />
            </button>
          }
        />

        {/* Project Switcher */}
        <Dropdown
          value={activeProjectId}
          onChange={(val) => {
            setActiveProjectId(val);
            navigateTo('project-overview', val);
          }}
          items={projectOptions}
          trigger={
            <button
              type="button"
              className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-[5px] bg-white dark:bg-slate-800 hover:bg-zinc-50 dark:hover:bg-slate-750 border border-zinc-200 dark:border-slate-700 text-xs font-medium text-zinc-700 dark:text-slate-300 transition-colors shadow-2xs cursor-pointer"
            >
              <FolderKanban className="w-3.5 h-3.5 text-zinc-500 dark:text-slate-400" />
              <span className="truncate max-w-[130px]">
                {activeProject ? activeProject.name : 'Select Project'}
              </span>
              <ChevronDown className="w-3 h-3 text-zinc-400 dark:text-slate-500" />
            </button>
          }
        />

        <div className="hidden md:block h-4 w-px bg-zinc-200 dark:bg-slate-800" />

        {/* Breadcrumbs */}
        <div className="hidden lg:block min-w-0">
          <Breadcrumbs />
        </div>
      </div>

      {/* Right: Search, Theme Toggle, Notifications, Quick Actions, User Profile */}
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

        {/* Global Search shortcut trigger */}
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          className="flex items-center gap-2 h-7 px-2.5 bg-zinc-50 dark:bg-slate-800 hover:bg-zinc-100 dark:hover:bg-slate-750 border border-zinc-200 dark:border-slate-700 rounded-[5px] text-xs text-zinc-400 dark:text-slate-400 hover:text-zinc-700 dark:hover:text-slate-200 transition-colors shadow-2xs cursor-pointer"
          title="Search anything (Cmd+K)"
        >
          <Search className="w-3.5 h-3.5 text-zinc-400 dark:text-slate-400" />
          <span className="hidden sm:inline text-xs text-zinc-500 dark:text-slate-400 font-normal">Search or command...</span>
          <kbd className="hidden sm:inline-flex items-center text-[10px] font-mono text-zinc-400 dark:text-slate-400 bg-white dark:bg-slate-900 px-1.5 py-0.2 rounded border border-zinc-200 dark:border-slate-700">
            ⌘K
          </kbd>
        </button>

        {/* Quick Create Issue button */}
        <Button
          variant="primary"
          size="xs"
          onClick={() => setIsQuickCreateOpen(true)}
          leftIcon={<Plus className="w-3 h-3" />}
          className="h-7 px-2.5"
        >
          <span className="hidden sm:inline">Create</span>
        </Button>

        {/* Notifications Icon Button */}
        <button
          type="button"
          onClick={() => setIsNotificationsDrawerOpen(true)}
          className="relative w-7 h-7 flex items-center justify-center rounded-[5px] text-zinc-600 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-slate-800 border border-transparent transition-colors cursor-pointer"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadNotifCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white dark:ring-slate-900" />
          )}
        </button>

        {/* User Menu Popover */}
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-1.5 p-0.5 rounded-[5px] hover:bg-zinc-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <UserAvatar user={currentUser} size="xs" showStatus />
            <ChevronDown className="w-3 h-3 text-zinc-400 dark:text-slate-500" />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-60 rounded-[6px] bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 shadow-xl py-1 text-xs z-50 animate-in fade-in zoom-in-95 duration-100">
              {/* Profile details */}
              <div className="px-3 py-2 border-b border-zinc-100 dark:border-slate-800 bg-zinc-50/50 dark:bg-slate-850/60">
                <div className="font-semibold text-zinc-900 dark:text-white">{currentUser.name}</div>
                <div className="text-[11px] text-zinc-500 dark:text-slate-400 truncate">{currentUser.email}</div>
                <div className="text-[10px] font-mono text-zinc-400 dark:text-slate-500 mt-0.5">{currentUser.role}</div>
              </div>

              {/* Navigation links */}
              <div className="py-1">
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigateTo('settings');
                  }}
                  className="w-full text-left px-3 py-1.5 text-zinc-700 dark:text-slate-300 hover:bg-zinc-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5 text-zinc-400 dark:text-slate-500" />
                  <span>Account Settings</span>
                </button>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigateTo('my-work');
                  }}
                  className="w-full text-left px-3 py-1.5 text-zinc-700 dark:text-slate-300 hover:bg-zinc-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-zinc-400 dark:text-slate-500" />
                  <span>My Assigned Tasks</span>
                </button>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-3 py-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2 border-t border-zinc-100 dark:border-slate-800 mt-1 cursor-pointer"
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
  );
};
