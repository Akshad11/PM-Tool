import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { FolderKanban, Plus, ExternalLink, Users, ShieldCheck, ShieldAlert, Lock, UserCheck } from 'lucide-react';

export const ProjectsPage: React.FC = () => {
  const {
    projects,
    navigateTo,
    setIsCreateProjectOpen,
    setActiveProjectId,
    openManageProjectAccess,
    authRole,
    hasPermission,
  } = useUI();

  const canManageProjects =
    authRole === 'TENANT_ADMIN' ||
    authRole === 'SUPER_ADMIN' ||
    hasPermission('project.create') ||
    hasPermission('CREATE_PROJECT') ||
    hasPermission('project.manage') ||
    hasPermission('project.update');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        subtitle="Manage software projects, team initiatives, and employee access permissions."
        actions={
          canManageProjects ? (
            <Button
              variant="primary"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsCreateProjectOpen(true)}
            >
              New Project
            </Button>
          ) : undefined
        }
      />

      <div className="px-4 sm:px-6 pb-6">
        {projects.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-2xl p-12 text-center max-w-lg mx-auto shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-4 border border-amber-200 dark:border-amber-800/40">
              <Lock className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-slate-100 mb-1.5">
              {canManageProjects ? 'No Projects Created' : 'No Projects Assigned'}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-slate-400 leading-relaxed mb-6">
              {canManageProjects
                ? 'Your organization workspace does not have any projects yet. Click below to provision your first project and grant team permissions.'
                : "You currently don't have permission to access any projects. Workspace Administrators must grant you access to a project before you can view its backlogs, sprints, and boards."}
            </p>
            {canManageProjects && (
              <Button
                variant="primary"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => setIsCreateProjectOpen(true)}
              >
                Create First Project
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((project) => {
              const membersCount = project.members?.length || 0;
              const directMembersCount = project.directMemberIds?.length || 0;

              return (
                <div
                  key={project.id}
                  className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 hover:border-indigo-500/50 rounded-xl p-5 transition-all space-y-4 group shadow-2xs hover:shadow-md flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 font-bold rounded-lg flex items-center justify-center border border-indigo-200 dark:border-indigo-500/20 font-mono">
                        {project.key}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {project.team && (
                          <span className="text-[11px] font-medium px-2 py-0.5 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-md">
                            {project.team.name}
                          </span>
                        )}
                        <span className="text-xs font-mono px-2 py-0.5 bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 border border-zinc-200 dark:border-slate-700 rounded-md">
                          {project.category || 'Software'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h3
                        onClick={() => {
                          setActiveProjectId(project.id);
                          navigateTo('project-overview');
                        }}
                        className="text-base font-semibold text-zinc-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors cursor-pointer"
                      >
                        {project.name}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                        {project.description || 'No description provided.'}
                      </p>
                    </div>

                    {/* Member Avatars & Access Rollup */}
                    <div className="pt-2 flex items-center justify-between text-xs text-zinc-600 dark:text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <div className="flex -space-x-1.5 overflow-hidden">
                          {project.members && project.members.length > 0 ? (
                            project.members.slice(0, 3).map((m: any, idx) => (
                              <div
                                key={m.id || idx}
                                title={`${m.name || m.email} (${m.role || 'Member'})`}
                                className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-900 bg-zinc-200 dark:bg-slate-700 text-zinc-700 dark:text-slate-200 text-[10px] font-bold text-center leading-6 shrink-0 cursor-default"
                              >
                                {m.name ? m.name.substring(0, 2).toUpperCase() : 'EM'}
                              </div>
                            ))
                          ) : (
                            <div className="h-6 w-6 rounded-full ring-2 ring-white dark:ring-slate-900 bg-zinc-100 dark:bg-slate-800 flex items-center justify-center text-[10px] text-zinc-400">
                              <Users className="w-3 h-3" />
                            </div>
                          )}
                        </div>
                        <span className="text-[11px] text-zinc-500 dark:text-slate-400 font-medium">
                          {membersCount} permitted
                        </span>
                      </div>

                      {canManageProjects && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openManageProjectAccess(project);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:underline cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Manage Access</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" /> Lead: {project.leadName || 'Admin'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProjectId(project.id);
                        navigateTo('project-overview');
                      }}
                      className="text-indigo-600 dark:text-indigo-400 flex items-center gap-1 font-medium hover:underline cursor-pointer"
                    >
                      <span>Open</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

