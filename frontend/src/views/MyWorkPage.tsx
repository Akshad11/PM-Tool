import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { CheckSquare, Clock, Bookmark, Filter } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { IssueTypeIcon } from '@/components/common/IssueTypeIcon';

export const MyWorkPage: React.FC = () => {
  const { issues, setSelectedIssueId } = useUI();
  const assigned = issues.slice(0, 8);

  return (
    <div className="space-y-6">
      <PageHeader title="My Work"
        subtitle="Track all tasks, stories, and bugs assigned to you across projects."
      />

      <div className="px-4 sm:px-6 pb-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800 text-sm font-semibold text-slate-200">
            <CheckSquare className="w-4 h-4 text-indigo-400" /> Assigned to Me ({assigned.length})
          </div>

          <div className="space-y-2">
            {assigned.map(issue => (
              <div
                key={issue.id}
                onClick={() => setSelectedIssueId(issue.id)}
                className="p-3 bg-slate-950/50 hover:bg-slate-800/80 border border-slate-800/80 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <IssueTypeIcon type={issue.type} />
                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-xs font-semibold text-indigo-400 mr-2">{issue.key}</span>
                    <span className="text-sm font-medium text-slate-200 truncate">{issue.title}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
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
