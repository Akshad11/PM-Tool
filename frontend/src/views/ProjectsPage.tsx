import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { FolderKanban, Plus, ExternalLink, Users, Layers } from 'lucide-react';

export const ProjectsPage: React.FC = () => {
  const { projects, navigateTo, setIsCreateProjectOpen } = useUI();

  return (
    <div className="space-y-6">
      <PageHeader title="Projects"
        subtitle="Manage software projects, design systems, and team initiatives."
        actions={
          <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsCreateProjectOpen(true)}>
            New Project
          </Button>
        }
      />

      <div className="px-4 sm:px-6 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map(project => (
          <div
            key={project.id}
            onClick={() => navigateTo('project-overview')}
            className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-5 cursor-pointer transition-all space-y-4 group shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 bg-indigo-600/20 text-indigo-400 font-bold rounded-lg flex items-center justify-center border border-indigo-500/20">
                {project.key}
              </div>
              <span className="text-xs font-mono px-2 py-0.5 bg-slate-800 text-slate-400 rounded-md">
                {project.category || 'Software'}
              </span>
            </div>

            <div>
              <h3 className="text-base font-semibold text-slate-100 group-hover:text-indigo-400 transition-colors">
                {project.name}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-2 mt-1">{project.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Lead: {(project as any).leadName || 'Admin'}</span>
              <span className="text-indigo-400 flex items-center gap-1 font-medium">View Project <ExternalLink className="w-3 h-3" /></span>
            </div>
          </div>
        ))}
        </div>
      </div>
    </div>
  );
};
