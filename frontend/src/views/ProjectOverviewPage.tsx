import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { FolderKanban, CheckCircle2, Clock, Play, Kanban, Calendar } from 'lucide-react';

export const ProjectOverviewPage: React.FC = () => {
  const { activeProject, navigateTo } = useUI();
  const project = activeProject || { name: 'Core Engine Refactor', key: 'CER', description: 'Upgrading performance and multi-region deployment capabilities.' };

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.name}
        subtitle={project.description}
        actions={
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => navigateTo('backlog')}>Backlog</Button>
            <Button variant="primary" leftIcon={<Kanban className="w-4 h-4" />} onClick={() => navigateTo('board')}>
              Open Kanban Board
            </Button>
          </div>
        }
      />

      <div className="px-4 sm:px-6 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-2">
            <div className="text-xs text-slate-400">Project Key</div>
            <div className="text-xl font-bold font-mono text-indigo-400">{project.key}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-2">
            <div className="text-xs text-slate-400">Current Active Sprint</div>
            <div className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Play className="w-4 h-4 text-emerald-400" /> Sprint 14
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-2">
            <div className="text-xs text-slate-400">Target Release</div>
            <div className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" /> Q3 Release v2.4
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
