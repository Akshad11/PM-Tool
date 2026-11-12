import React from 'react';
import { Issue } from '@/types';
import { useUI } from '@/context/UIContext';
import { IssueTypeIcon } from '../common/IssueTypeIcon';
import { PriorityBadge } from '../common/PriorityBadge';
import { StatusBadge } from '../common/StatusBadge';
import { UserAvatar } from '../common/UserAvatar';
import { CheckSquare, Calendar } from 'lucide-react';

interface IssueRowProps {
  issue: Issue;
  showStatus?: boolean;
  showSprint?: boolean;
  compact?: boolean;
}

export const IssueRow: React.FC<IssueRowProps> = ({
  issue,
  showStatus = true,
  compact = false,
}) => {
  const { setSelectedIssueId, users } = useUI();
  const assignee = users.find((u) => u.id === issue.assigneeId);

  const completedSubtasks = issue.subtasks.filter((s) => s.completed).length;
  const totalSubtasks = issue.subtasks.length;

  return (
    <div
      onClick={() => setSelectedIssueId(issue.id)}
      className={`group flex items-center justify-between gap-3 px-3 py-2 bg-white dark:bg-slate-900 hover:bg-zinc-50/90 dark:hover:bg-slate-800/60 border-b border-zinc-100 dark:border-slate-800 last:border-0 cursor-pointer transition-colors text-xs select-none ${
        compact ? 'py-1.5' : ''
      }`}
    >
      {/* Left side: Type, Key, Title, Subtasks summary */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <IssueTypeIcon type={issue.type} size="sm" />
        <span className="font-mono text-[11px] text-zinc-500 dark:text-slate-400 font-medium shrink-0 group-hover:text-zinc-900 dark:group-hover:text-slate-100 transition-colors">
          {issue.key}
        </span>
        <span className="font-medium text-zinc-900 dark:text-slate-100 truncate">{issue.title}</span>

        {totalSubtasks > 0 && (
          <span
            className="inline-flex items-center gap-1 text-[10px] text-zinc-400 dark:text-slate-400 font-mono px-1.5 py-0.5 bg-zinc-50 dark:bg-slate-800 rounded border border-zinc-200 dark:border-slate-700 shrink-0"
            title={`${completedSubtasks} of ${totalSubtasks} subtasks complete`}
          >
            <CheckSquare className="w-2.5 h-2.5" />
            {completedSubtasks}/{totalSubtasks}
          </span>
        )}
      </div>

      {/* Right side: Metadata badges, Assignee, Story Points, Due Date */}
      <div className="flex items-center gap-2.5 shrink-0">
        {issue.labels && issue.labels.length > 0 && (
          <div className="hidden lg:flex items-center gap-1">
            {issue.labels.slice(0, 2).map((label) => (
              <span
                key={label}
                className="px-1.5 py-0.2 text-[10px] text-zinc-500 dark:text-slate-400 bg-zinc-100 dark:bg-slate-800 rounded border border-zinc-200 dark:border-slate-700"
              >
                {label}
              </span>
            ))}
          </div>
        )}

        <PriorityBadge priority={issue.priority} size="xs" />

        {showStatus && <StatusBadge status={issue.status} size="xs" />}

        {issue.storyPoints !== undefined && (
          <span
            className="w-5 h-5 rounded-full bg-zinc-100 dark:bg-slate-800 text-zinc-700 dark:text-slate-200 font-mono text-[10px] flex items-center justify-center font-medium border border-zinc-200 dark:border-slate-700"
            title={`${issue.storyPoints} Story Points`}
          >
            {issue.storyPoints}
          </span>
        )}

        {issue.dueDate && (
          <span className="hidden md:inline-flex items-center gap-1 text-[10px] text-zinc-400 font-mono">
            <Calendar className="w-2.5 h-2.5" />
            {new Date(issue.dueDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        )}

        <UserAvatar user={assignee} size="xs" />
      </div>
    </div>
  );
};
