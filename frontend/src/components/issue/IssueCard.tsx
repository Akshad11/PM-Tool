import React from 'react';
import { Issue } from '@/types';
import { useUI } from '@/context/UIContext';
import { IssueTypeIcon } from '../common/IssueTypeIcon';
import { PriorityBadge } from '../common/PriorityBadge';
import { UserAvatar } from '../common/UserAvatar';
import { CheckSquare } from 'lucide-react';

interface IssueCardProps {
  issue: Issue;
  isDragging?: boolean;
  onDragStart?: (e: React.DragEvent, issue: Issue) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent, issue: Issue) => void;
  onDrop?: (e: React.DragEvent, issue: Issue) => void;
}

export const IssueCard: React.FC<IssueCardProps> = ({
  issue,
  isDragging = false,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
}) => {
  const { setSelectedIssueId, users } = useUI();
  const assignee = users.find((u) => u.id === issue.assigneeId);

  const completedSubtasks = issue.subtasks?.filter((s) => s.completed).length || 0;
  const totalSubtasks = issue.subtasks?.length || 0;

  return (
    <div
      onClick={() => setSelectedIssueId(issue.id)}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', issue.id);
        e.dataTransfer.effectAllowed = 'move';
        onDragStart?.(e, issue);
      }}
      onDragEnd={(e) => {
        onDragEnd?.(e);
      }}
      onDragOver={(e) => {
        if (onDrop || onDragOver) {
          e.preventDefault();
          onDragOver?.(e, issue);
        }
      }}
      onDrop={(e) => {
        if (onDrop) {
          e.preventDefault();
          e.stopPropagation();
          onDrop(e, issue);
        }
      }}
      className={`group bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700/80 hover:border-zinc-300 dark:hover:border-slate-600 rounded-[6px] p-3 shadow-2xs hover:shadow-xs cursor-grab active:cursor-grabbing transition-all select-none ${
        isDragging ? 'opacity-40 scale-[0.98] ring-2 ring-indigo-500/60 shadow-lg' : ''
      }`}
    >
      {/* Top row: Type, Key, Priority */}
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5">
          <IssueTypeIcon type={issue.type} size="xs" />
          <span className="font-mono text-[11px] text-zinc-500 dark:text-slate-400 font-medium group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
            {issue.key}
          </span>
        </div>
        <PriorityBadge priority={issue.priority} size="xs" />
      </div>

      {/* Title */}
      <h4 className="text-xs font-medium text-zinc-900 dark:text-slate-100 leading-snug line-clamp-2 mb-2.5">
        {issue.title}
      </h4>

      {/* Bottom metadata row */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-zinc-100/80 dark:border-slate-700/60">
        <div className="flex items-center gap-1.5">
          {issue.storyPoints !== undefined && (
            <span
              className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-slate-700/60 text-zinc-600 dark:text-slate-300 border border-zinc-200 dark:border-slate-600"
              title={`${issue.storyPoints} Story Points`}
            >
              {issue.storyPoints} pts
            </span>
          )}

          {totalSubtasks > 0 && (
            <span
              className="inline-flex items-center gap-1 text-[10px] text-zinc-400 dark:text-slate-400 font-mono"
              title={`${completedSubtasks}/${totalSubtasks} subtasks complete`}
            >
              <CheckSquare className="w-2.5 h-2.5" />
              {completedSubtasks}/{totalSubtasks}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {issue.labels && issue.labels.length > 0 && (
            <span className="text-[10px] text-zinc-400 dark:text-slate-400 font-mono">
              #{issue.labels[0]}
            </span>
          )}
          <UserAvatar user={assignee} size="xs" />
        </div>
      </div>
    </div>
  );
};
