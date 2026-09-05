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
    <header className="h-12 bg-white border-b border-zinc-200 px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-20 select-none">
      {/* Left: Context Switchers & Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Mobile Hamburger Menu Toggle */}
        <button
          type="button"
          onClick={toggleMobileSidebar}
          aria-label="Open mobile menu"
          className="md:hidden p-1.5 -ml-1 text-zinc-600 hover:text-zinc-900 rounded-[5px] hover:bg-zinc-100 transition-colors shrink-0"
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
              className="flex items-center gap-1.5 px-2 py-1 rounded-[5px] bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-xs font-medium text-zinc-800 transition-colors shadow-2xs"
            >
              <span className="w-4 h-4 rounded bg-zinc-900 text-white font-mono text-[9px] flex items-center justify-center font-bold">
                {activeWorkspace.logoText}
              </span>
              <span className="truncate max-w-[120px]">{activeWorkspace.name}</span>
              <ChevronDown className="w-3 h-3 text-zinc-400" />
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
              className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-[5px] bg-white hover:bg-zinc-50 border border-zinc-200 text-xs font-medium text-zinc-700 transition-colors shadow-2xs"
            >
              <FolderKanban className="w-3.5 h-3.5 text-zinc-500" />
              <span className="truncate max-w-[130px]">
                {activeProject ? activeProject.name : 'Select Project'}
              </span>
              <ChevronDown className="w-3 h-3 text-zinc-400" />
            </button>
          }
        />

        <div className="hidden md:block h-4 w-px bg-zinc-200" />

        {/* Breadcrumbs */}
        <div className="hidden lg:block min-w-0">
          <Breadcrumbs />
        </div>
      </div>

      {/* Right: Search, Notifications, Quick Actions, User Profile */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Global Search shortcut trigger */}
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          className="flex items-center gap-2 h-7 px-2.5 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-[5px] text-xs text-zinc-400 hover:text-zinc-700 transition-colors shadow-2xs"
          title="Search anything (Cmd+K)"
        >
          <Search className="w-3.5 h-3.5 text-zinc-400" />
          <span className="hidden sm:inline text-xs text-zinc-500 font-normal">Search or command...</span>
          <kbd className="hidden sm:inline-flex items-center text-[10px] font-mono text-zinc-400 bg-white px-1.5 py-0.2 rounded border border-zinc-200">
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
          className="relative w-7 h-7 flex items-center justify-center rounded-[5px] text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 border border-transparent transition-colors"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadNotifCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white" />
          )}
        </button>

        {/* User Menu Popover */}
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-1.5 p-0.5 rounded-[5px] hover:bg-zinc-100 transition-colors"
          >
            <UserAvatar user={currentUser} size="xs" showStatus />
            <ChevronDown className="w-3 h-3 text-zinc-400" />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-1.5 w-60 rounded-[6px] bg-white border border-zinc-200 shadow-xl py-1 text-xs z-50 animate-in fade-in zoom-in-95 duration-100">
              {/* Profile details */}
              <div className="px-3 py-2 border-b border-zinc-100 bg-zinc-50/50">
                <div className="font-semibold text-zinc-900">{currentUser.name}</div>
                <div className="text-[11px] text-zinc-500 truncate">{currentUser.email}</div>
                <div className="text-[10px] font-mono text-zinc-400 mt-0.5">{currentUser.role}</div>
              </div>

              {/* Navigation links */}
              <div className="py-1">
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigateTo('settings');
                  }}
                  className="w-full text-left px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 flex items-center gap-2"
                >
                  <Sliders className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Account Settings</span>
                </button>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigateTo('my-work');
                  }}
                  className="w-full text-left px-3 py-1.5 text-zinc-700 hover:bg-zinc-50 flex items-center gap-2"
                >
                  <User className="w-3.5 h-3.5 text-zinc-400" />
                  <span>My Assigned Tasks</span>
                </button>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-3 py-1.5 text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-zinc-100 mt-1"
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
