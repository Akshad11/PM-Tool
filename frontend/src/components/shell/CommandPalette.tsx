import React, { useState, useEffect, useRef } from 'react';
import { useUI } from '@/context/UIContext';
import {
  Search,
  Plus,
  LayoutDashboard,
  CheckCircle2,
  FolderKanban,
  KanbanSquare,
  ListTodo,
  Users,
  Shield,
  Settings,
  Server,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { IssueTypeIcon } from '../common/IssueTypeIcon';
import { UserAvatar } from '../common/UserAvatar';

export const CommandPalette: React.FC = () => {
  const {
    isCommandPaletteOpen,
    setIsCommandPaletteOpen,
    navigateTo,
    projects,
    setActiveProjectId,
    issues,
    users,
    setSelectedIssueId,
    setIsQuickCreateOpen,
    setIsCreateSprintOpen,
    setIsCreateProjectOpen,
    setIsInviteUserOpen,
  } = useUI();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      const timer = setTimeout(() => {
        setQuery('');
        setSelectedIndex(0);
        inputRef.current?.focus();
      }, 20);
      return () => clearTimeout(timer);
    }
  }, [isCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  // Actions / Commands list
  const standardCommands: {
    id: string;
    category: 'Actions' | 'Navigation' | 'Switch Context';
    title: string;
    subtitle?: string;
    icon: React.ReactNode;
    run: () => void;
  }[] = [
      {
        id: 'cmd-create-issue',
        category: 'Actions',
        title: 'Create new issue',
        subtitle: 'Shortcut: Alt+C',
        icon: <Plus className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          setIsQuickCreateOpen(true);
        },
      },
      {
        id: 'cmd-create-sprint',
        category: 'Actions',
        title: 'Create new sprint',
        subtitle: 'Plan upcoming cycle',
        icon: <Plus className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          setIsCreateSprintOpen(true);
        },
      },
      {
        id: 'cmd-create-project',
        category: 'Actions',
        title: 'Create new project',
        subtitle: 'Add workspace repository',
        icon: <Plus className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          setIsCreateProjectOpen(true);
        },
      },
      {
        id: 'cmd-invite-user',
        category: 'Actions',
        title: 'Invite team member',
        subtitle: 'Send email invitation',
        icon: <Users className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          setIsInviteUserOpen(true);
        },
      },
      {
        id: 'nav-dashboard',
        category: 'Navigation',
        title: 'Go to Dashboard',
        subtitle: 'Overview & my assignments',
        icon: <LayoutDashboard className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          navigateTo('dashboard');
        },
      },
      {
        id: 'nav-my-work',
        category: 'Navigation',
        title: 'Go to My Work',
        subtitle: 'Today, upcoming & overdue',
        icon: <CheckCircle2 className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          navigateTo('my-work');
        },
      },
      {
        id: 'nav-backlog',
        category: 'Navigation',
        title: 'Go to Project Backlog',
        subtitle: 'Sprint backlog & epics',
        icon: <ListTodo className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          navigateTo('backlog');
        },
      },
      {
        id: 'nav-board',
        category: 'Navigation',
        title: 'Go to Scrum Board',
        subtitle: 'Kanban columns & active WIP',
        icon: <KanbanSquare className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          navigateTo('board');
        },
      },
      {
        id: 'nav-sprints',
        category: 'Navigation',
        title: 'Go to Sprints & Velocity',
        subtitle: 'Active cycles & burndown',
        icon: <TrendingUp className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          navigateTo('sprints');
        },
      },
      {
        id: 'nav-reports',
        category: 'Navigation',
        title: 'Go to Reports & Analytics',
        subtitle: 'Throughput & team velocity',
        icon: <TrendingUp className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          navigateTo('reports');
        },
      },
      {
        id: 'nav-roles',
        category: 'Navigation',
        title: 'Go to Roles & Permissions',
        subtitle: 'Permission matrix & access control',
        icon: <Shield className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          navigateTo('roles');
        },
      },
      {
        id: 'nav-settings',
        category: 'Navigation',
        title: 'Go to Workspace Settings',
        subtitle: 'Profile & preferences',
        icon: <Settings className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          navigateTo('settings');
        },
      },
      {
        id: 'nav-super-admin',
        category: 'Navigation',
        title: 'Go to Platform Administration',
        subtitle: 'Multi-tenant control plane',
        icon: <Server className="w-3.5 h-3.5 text-zinc-600" />,
        run: () => {
          setIsCommandPaletteOpen(false);
          navigateTo('super-admin');
        },
      },
    ];

  // Dynamic search across issues, projects, users
  const matchingIssues = issues
    .filter(
      (i) =>
        i.key.toLowerCase().includes(query.toLowerCase()) ||
        i.title.toLowerCase().includes(query.toLowerCase())
    )
    .slice(0, 5)
    .map((issue) => ({
      id: `issue-${issue.id}`,
      category: 'Issues' as const,
      title: `${issue.key}: ${issue.title}`,
      subtitle: `${issue.status.replace('_', ' ')} · ${issue.priority}`,
      icon: <IssueTypeIcon type={issue.type} size="xs" />,
      run: () => {
        setIsCommandPaletteOpen(false);
        setSelectedIssueId(issue.id);
      },
    }));

  const matchingProjects = projects
    .filter(
      (p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.key.toLowerCase().includes(query.toLowerCase())
    )
    .slice(0, 4)
    .map((proj) => ({
      id: `proj-${proj.id}`,
      category: 'Projects' as const,
      title: proj.name,
      subtitle: `Key: ${proj.key} · ${proj.status}`,
      icon: <FolderKanban className="w-3.5 h-3.5 text-zinc-600" />,
      run: () => {
        setIsCommandPaletteOpen(false);
        setActiveProjectId(proj.id);
        navigateTo('project-overview', proj.id);
      },
    }));

  const matchingUsers = users
    .filter(
      (u) =>
        u.name.toLowerCase().includes(query.toLowerCase()) ||
        u.email.toLowerCase().includes(query.toLowerCase())
    )
    .slice(0, 3)
    .map((user) => ({
      id: `user-${user.id}`,
      category: 'Users' as const,
      title: user.name,
      subtitle: `${user.role} (${user.email})`,
      icon: <UserAvatar user={user} size="xs" />,
      run: () => {
        setIsCommandPaletteOpen(false);
        navigateTo('users');
      },
    }));

  const filteredCommands = query
    ? standardCommands.filter((c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.subtitle?.toLowerCase().includes(query.toLowerCase())
    )
    : standardCommands;

  const allResults = [
    ...matchingIssues,
    ...matchingProjects,
    ...matchingUsers,
    ...filteredCommands,
  ];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (allResults.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + allResults.length) % (allResults.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (allResults[selectedIndex]) {
        allResults[selectedIndex].run();
      }
    } else if (e.key === 'Escape') {
      setIsCommandPaletteOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-8 sm:pt-20 p-3 sm:p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[1px] transition-opacity animate-in fade-in duration-100"
        onClick={() => setIsCommandPaletteOpen(false)}
      />

      {/* Palette Container */}
      <div
        className="relative w-full max-w-xl bg-white rounded-[8px] border border-zinc-200 shadow-2xl overflow-hidden z-10 flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-100"
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-3.5 py-3 border-b border-zinc-200 bg-white">
          <Search className="w-4 h-4 text-zinc-400 mr-2.5 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command or search issues, projects, users..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="w-full text-xs text-zinc-900 placeholder:text-zinc-400 bg-transparent border-0 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-zinc-400 bg-zinc-100 border border-zinc-200 rounded">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="overflow-y-auto p-1.5 max-h-[380px] text-xs">
          {allResults.length === 0 ? (
            <div className="py-8 text-center text-zinc-400 text-xs">
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            allResults.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.run}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full text-left px-3 py-2 rounded-[5px] flex items-center justify-between gap-3 transition-colors ${isSelected ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-700 hover:bg-zinc-50'
                    }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="shrink-0 flex items-center justify-center w-5 h-5 text-zinc-500">
                      {item.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-xs truncate">{item.title}</div>
                      {item.subtitle && (
                        <div className="text-[11px] text-zinc-400 truncate">{item.subtitle}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-mono text-zinc-400 px-1.5 py-0.5 rounded bg-zinc-50 border border-zinc-200">
                        {item.category}
                      </span>
                      {isSelected && <ArrowRight className="w-3 h-3 text-zinc-600" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="px-3.5 py-2 border-t border-zinc-100 bg-zinc-50 flex items-center justify-between text-[11px] text-zinc-400 select-none">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="font-mono bg-white border border-zinc-200 px-1 rounded">↑↓</kbd> to
              navigate
            </span>
            <span>
              <kbd className="font-mono bg-white border border-zinc-200 px-1 rounded">↵</kbd> to
              select
            </span>
          </div>
          <span>Acme PM Engine</span>
        </div>
      </div>
    </div>
  );
};
