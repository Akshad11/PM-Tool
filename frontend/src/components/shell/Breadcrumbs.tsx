import React from 'react';
import { useUI } from '@/context/UIContext';
import { ChevronRight, Layers, FolderKanban } from 'lucide-react';
import { PageId } from '@/types';

export const Breadcrumbs: React.FC = () => {
  const { activeWorkspace, activeProject, currentPage, navigateTo } = useUI();

  const getPageTitle = (page: PageId) => {
    switch (page) {
      case 'dashboard':
        return 'Dashboard';
      case 'my-work':
        return 'My Work';
      case 'projects':
        return 'Projects';
      case 'project-overview':
        return 'Overview';
      case 'backlog':
        return 'Backlog';
      case 'board':
        return 'Board';
      case 'sprints':
        return 'Sprints';
      case 'issues':
        return 'All Issues';
      case 'teams':
        return 'Teams';
      case 'users':
        return 'Users';
      case 'roles':
        return 'Roles & Permissions';
      case 'reports':
        return 'Reports';
      case 'settings':
        return 'Settings';
      case 'super-admin':
        return 'Platform Administration';
      default:
        return 'Workspace';
    }
  };

  const isProjectPage = [
    'project-overview',
    'backlog',
    'board',
    'sprints',
  ].includes(currentPage);

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500">
      <button
        onClick={() => navigateTo('dashboard')}
        className="flex items-center gap-1 hover:text-zinc-900 font-medium transition-colors"
      >
        <Layers className="w-3.5 h-3.5 text-zinc-400" />
        <span className="hidden sm:inline">{activeWorkspace.name}</span>
      </button>

      <ChevronRight className="w-3 h-3 text-zinc-300 shrink-0" />

      {isProjectPage && activeProject && (
        <>
          <button
            onClick={() => navigateTo('project-overview', activeProject.id)}
            className="flex items-center gap-1 hover:text-zinc-900 font-medium transition-colors truncate max-w-[140px]"
          >
            <FolderKanban className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="truncate">{activeProject.name}</span>
          </button>
          <ChevronRight className="w-3 h-3 text-zinc-300 shrink-0" />
        </>
      )}

      <span className="text-zinc-900 font-semibold">{getPageTitle(currentPage)}</span>
    </nav>
  );
};
