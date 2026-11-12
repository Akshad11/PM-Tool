import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { FolderKanban, CheckCircle2, Clock, AlertCircle, Plus, ArrowRight, Zap, Users } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { IssueTypeIcon } from '@/components/common/IssueTypeIcon';
import { UserAvatar } from '@/components/common/UserAvatar';

export const DashboardPage: React.FC = () => {
  const { projects, issues, sprints, navigateTo, setSelectedIssueId, setIsQuickCreateOpen } = useUI();

  const activeSprint = projects.length > 0 ? (sprints.find(s => s.status === 'ACTIVE') || sprints[0]) : null;
  // Recent Work Items: Show only User Stories, Tasks, and Bugs (exclude high-level Features)
  const myIssues = issues
    .filter(i => i.type === 'STORY' || i.type === 'TASK' || i.type === 'BUG')
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader title="Workspace Overview"
        subtitle="Monitor sprint progress, key metrics, and assigned work items."
        actions={
          projects.length > 0 ? (
            <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsQuickCreateOpen(true)}>
              Quick Create Issue
            </Button>
          ) : undefined
        }
      />

      <div className="px-4 sm:px-6 pb-6 space-y-6">
        {projects.length === 0 && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 sm:p-5 flex items-start gap-3.5">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                No Projects Assigned
              </h4>
              <p className="text-xs text-amber-700 dark:text-amber-400">
                You are not currently assigned to any projects. Please contact your Workspace Administrator to be granted access to project deliverables, sprints, and work items.
              </p>
            </div>
          </div>
        )}
        {/* Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 flex items-center gap-4 shadow-2xs transition-colors">
            <div className="w-12 h-12 bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 rounded-xl flex items-center justify-center shrink-0">
              <FolderKanban className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-slate-100">{projects.length}</div>
              <div className="text-xs text-zinc-500 dark:text-slate-400">Active Projects</div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 flex items-center gap-4 shadow-2xs transition-colors">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-slate-100">{issues.filter(i => i.status === 'DONE').length}</div>
              <div className="text-xs text-zinc-500 dark:text-slate-400">Completed Issues</div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 flex items-center gap-4 shadow-2xs transition-colors">
            <div className="w-12 h-12 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-slate-100">{issues.filter(i => i.status === 'IN_PROGRESS').length}</div>
              <div className="text-xs text-zinc-500 dark:text-slate-400">In Progress</div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 flex items-center gap-4 shadow-2xs transition-colors">
            <div className="w-12 h-12 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl flex items-center justify-center shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-slate-100">{issues.filter(i => i.priority === 'HIGH').length}</div>
              <div className="text-xs text-zinc-500 dark:text-slate-400">High Priority</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Work */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4 shadow-2xs transition-colors">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-zinc-900 dark:text-slate-100 flex items-center gap-2">
                <Zap className="w-4 h-4 text-indigo-500 dark:text-indigo-400" /> Recent Work Items
              </h3>
              <Button variant="ghost" size="sm" onClick={() => navigateTo('issues')} leftIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                View All
              </Button>
            </div>

            <div className="divide-y divide-zinc-100 dark:divide-slate-800">
              {myIssues.length === 0 ? (
                <div className="py-8 text-center text-xs text-zinc-500 dark:text-slate-400">
                  No active user stories, tasks, or bugs assigned yet.
                </div>
              ) : (
                myIssues.map(issue => (
                  <div
                    key={issue.id}
                    onClick={() => setSelectedIssueId(issue.id)}
                    className="py-3 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-zinc-50 dark:hover:bg-slate-800/60 rounded-lg cursor-pointer transition-colors"
                  >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <IssueTypeIcon type={issue.type} />
                    <div className="min-w-0 flex-1">
                      <span className="text-xs text-indigo-600 dark:text-indigo-400 font-mono font-medium mr-2">{issue.key}</span>
                      <span className="text-sm font-medium text-zinc-800 dark:text-slate-200 truncate">{issue.title}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
                    <PriorityBadge priority={issue.priority} />
                    <StatusBadge status={issue.status} />
                  </div>
                </div>
              )))}
            </div>
          </div>

          {/* Active Sprint Overview */}
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4 shadow-2xs transition-colors">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-zinc-900 dark:text-slate-100">Active Sprint</h3>
              <Button variant="ghost" size="sm" onClick={() => navigateTo('board')}>
                Kanban Board
              </Button>
            </div>

            {activeSprint ? (
              <div className="space-y-4">
                <div className="bg-zinc-50 dark:bg-slate-950 p-4 rounded-lg border border-zinc-200 dark:border-slate-800 space-y-2 transition-colors">
                  <div className="font-semibold text-zinc-900 dark:text-slate-200">{activeSprint.name}</div>
                  <p className="text-xs text-zinc-500 dark:text-slate-400">{activeSprint.goal}</p>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-zinc-500 dark:text-slate-400">
                    <span>Sprint Completion</span>
                    <span className="font-semibold text-zinc-700 dark:text-slate-300">75%</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full w-3/4"></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-zinc-400 dark:text-slate-500 text-sm">No active sprint running</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
