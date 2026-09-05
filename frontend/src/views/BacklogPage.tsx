import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { Layers, Plus, Play } from 'lucide-react';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { IssueTypeIcon } from '@/components/common/IssueTypeIcon';

export const BacklogPage: React.FC = () => {
  const { issues, navigateTo, setSelectedIssueId, setIsQuickCreateOpen } = useUI();
  const backlogIssues = issues;

  return (
    <div className="space-y-6">
      <PageHeader title="Sprint Backlog"
        subtitle="Plan sprints, estimate story points, and prioritize backlog items."
        actions={
          <div className="flex gap-3">
            <Button variant="secondary" leftIcon={<Play className="w-4 h-4" />} onClick={() => navigateTo('sprints')}>
              Manage Sprints
            </Button>
            <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsQuickCreateOpen(true)}>
              Create Issue
            </Button>
          </div>
        }
      />

      <div className="px-4 sm:px-6 pb-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-sm font-semibold text-slate-200">
            <span className="flex items-center gap-2"><Layers className="w-4 h-4 text-indigo-400" /> Product Backlog ({backlogIssues.length} items)</span>
          </div>

          <div className="space-y-2">
            {backlogIssues.map(issue => (
              <div
                key={issue.id}
                onClick={() => setSelectedIssueId(issue.id)}
                className="p-3 bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <IssueTypeIcon type={issue.type} />
                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-xs font-semibold text-indigo-400 mr-2">{issue.key}</span>
                    <span className="text-sm font-medium text-slate-200 truncate">{issue.title}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
                  <span className="text-xs font-mono px-2 py-0.5 bg-slate-800 text-slate-300 rounded">
                    {issue.storyPoints ?? 3} pts
                  </span>
                  <PriorityBadge priority={issue.priority} />
                  <StatusBadge status={issue.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
