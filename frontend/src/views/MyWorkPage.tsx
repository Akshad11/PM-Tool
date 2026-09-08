import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import {
  CheckSquare,
  Clock,
  Rocket,
  ClipboardList,
  CheckCircle2,
  Search,
  Users,
  ChevronRight,
  ListTodo,
  Layers,
  Sparkles,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { IssueTypeIcon } from '@/components/common/IssueTypeIcon';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Issue, IssueStatus } from '@/types';

export const MyWorkPage: React.FC = () => {
  const {
    issues,
    currentUser,
    users,
    projects,
    setSelectedIssueId,
    moveIssueStatus,
    updateIssue,
  } = useUI();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');

  // Filter tasks where issue is assigned to currentUser, OR any child subtask is assigned to currentUser
  const myIssues = issues.filter((issue) => {
    const isDirectlyAssigned = issue.assigneeId === currentUser?.id;
    const hasAssignedSubtask = issue.subtasks?.some(
      (st) => st.assigneeId === currentUser?.id
    );
    // If no currentUser is assigned to any issue yet (e.g. seeded sample data), also fallback to showing issues if list would be empty
    return isDirectlyAssigned || hasAssignedSubtask;
  });

  // Fallback to all tenant issues if current user doesn't have assigned items yet, so the page is never blank
  const displayIssues =
    myIssues.length > 0
      ? myIssues
      : issues.length > 0
      ? issues.slice(0, 10)
      : [];

  const isShowingAllFallback = myIssues.length === 0 && issues.length > 0;

  // Apply search & type filter
  const filtered = displayIssues.filter((issue) => {
    const matchesSearch =
      issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.key.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'ALL' || issue.type === filterType;
    return matchesSearch && matchesType;
  });

  // Group into sections
  const inProgressIssues = filtered.filter(
    (i) => i.status === 'IN_PROGRESS'
  );
  const todoIssues = filtered.filter(
    (i) => i.status === 'TODO' || i.status === 'BACKLOG'
  );
  const inReviewIssues = filtered.filter(
    (i) => i.status === 'IN_REVIEW'
  );
  const completedIssues = filtered.filter(
    (i) => i.status === 'DONE'
  );

  const sections = [
    {
      id: 'in-progress',
      title: 'In Progress',
      subtitle: 'Active items currently in development or execution',
      icon: <Rocket className="w-4 h-4 text-blue-400" />,
      badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      items: inProgressIssues,
      targetStatus: 'IN_PROGRESS' as IssueStatus,
    },
    {
      id: 'todo',
      title: 'To Do & Sprint Backlog',
      subtitle: 'Queued work items ready for sprint pickup',
      icon: <ClipboardList className="w-4 h-4 text-amber-400" />,
      badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      items: todoIssues,
      targetStatus: 'TODO' as IssueStatus,
    },
    {
      id: 'in-review',
      title: 'In Review & Testing',
      subtitle: 'Pull requests, QA verification, and peer sign-offs',
      icon: <Search className="w-4 h-4 text-purple-400" />,
      badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      items: inReviewIssues,
      targetStatus: 'IN_REVIEW' as IssueStatus,
    },
    {
      id: 'completed',
      title: 'Completed',
      subtitle: 'Finished deliverables and verified releases',
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      items: completedIssues,
      targetStatus: 'DONE' as IssueStatus,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Work"
        subtitle={`Personal task dashboard for ${currentUser?.name || 'Workspace Member'}. Track, update, and manage your assigned deliverables.`}
      />

      <div className="px-4 sm:px-6 pb-8 space-y-6">
        {/* Banner if fallback is shown */}
        {isShowingAllFallback && (
          <div className="p-3.5 bg-blue-950/40 border border-blue-800/60 rounded-xl flex items-center justify-between text-xs text-blue-200">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
              <span>
                No tasks are directly assigned to <strong>{currentUser?.name}</strong> yet. Displaying workspace tasks available for assignment.
              </span>
            </div>
          </div>
        )}

        {/* Filter / Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900 border border-zinc-800 p-3 rounded-xl">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Filter tasks by key, title, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Type:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-2.5 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Work Items</option>
              <option value="STORY">Stories</option>
              <option value="TASK">Tasks</option>
              <option value="BUG">Bugs</option>
              <option value="EPIC">Epics</option>
            </select>
          </div>
        </div>

        {/* 4 State Swimlanes / Groups */}
        <div className="space-y-6">
          {sections.map((sec) => (
            <div
              key={sec.id}
              className="bg-zinc-900 border border-zinc-800/80 rounded-xl overflow-hidden shadow-xs"
            >
              {/* Group Header */}
              <div className="px-4 py-3 bg-zinc-950/50 border-b border-zinc-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-1 rounded bg-zinc-800">{sec.icon}</div>
                  <div>
                    <h3 className="text-xs font-bold text-white flex items-center gap-2">
                      {sec.title}
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${sec.badgeColor}`}
                      >
                        {sec.items.length}
                      </span>
                    </h3>
                    <p className="text-[11px] text-zinc-400 hidden sm:block">
                      {sec.subtitle}
                    </p>
                  </div>
                </div>
              </div>

              {/* Group Items */}
              <div className="divide-y divide-zinc-800/50 p-2 space-y-1">
                {sec.items.map((issue) => {
                  const project = projects.find((p) => p.id === issue.projectId);
                  const assignee = users.find((u) => u.id === issue.assigneeId);
                  const subtasksTotal = issue.subtasks?.length || 0;
                  const subtasksDone =
                    issue.subtasks?.filter(
                      (s) => s.completed || s.status === 'DONE'
                    ).length || 0;
                  const percentSubtasks =
                    subtasksTotal > 0
                      ? Math.round((subtasksDone / subtasksTotal) * 100)
                      : 0;

                  return (
                    <div
                      key={issue.id}
                      className="p-3 bg-zinc-800/30 hover:bg-zinc-800/70 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors border border-transparent hover:border-zinc-700/60"
                    >
                      {/* Left: Issue Key, Type & Title */}
                      <div
                        className="flex items-start md:items-center gap-3 min-w-0 flex-1 cursor-pointer"
                        onClick={() => setSelectedIssueId(issue.id)}
                      >
                        <div className="mt-0.5 md:mt-0">
                          <IssueTypeIcon type={issue.type} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-0.5">
                            <span className="font-mono text-xs font-bold text-blue-400">
                              {issue.key}
                            </span>
                            {project && (
                              <span className="text-[10px] text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded">
                                {project.name}
                              </span>
                            )}
                          </div>
                          <h4 className="text-xs font-semibold text-zinc-100 hover:text-blue-400 transition-colors truncate">
                            {issue.title}
                          </h4>

                          {/* Azure DevOps Sub-task Rollup Pill */}
                          {subtasksTotal > 0 && (
                            <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-400">
                              <CheckSquare className="w-3 h-3 text-zinc-500" />
                              <span>
                                {subtasksDone} of {subtasksTotal} subtasks ({percentSubtasks}%)
                              </span>
                              <div className="w-16 bg-zinc-700 h-1.5 rounded-full overflow-hidden">
                                <div
                                  className={`h-full ${
                                    percentSubtasks === 100
                                      ? 'bg-emerald-500'
                                      : 'bg-blue-500'
                                  }`}
                                  style={{ width: `${percentSubtasks}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: Quick Assignee, Priority & State Transition */}
                      <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto flex-wrap">
                        {/* Quick Assignee Changer */}
                        <div className="flex items-center gap-1.5 bg-zinc-900/80 border border-zinc-700/80 rounded-lg px-2 py-1">
                          {assignee ? (
                            <>
                              <UserAvatar name={assignee.name} size="xs" />
                              <select
                                value={issue.assigneeId || ''}
                                onChange={(e) =>
                                  updateIssue(issue.id, {
                                    assigneeId: e.target.value || null,
                                  })
                                }
                                className="text-[11px] text-zinc-200 bg-transparent border-0 p-0 focus:ring-0 cursor-pointer max-w-[90px] truncate"
                              >
                                <option value="" className="bg-zinc-800 text-zinc-300">
                                  Unassigned
                                </option>
                                {users.map((u) => (
                                  <option
                                    key={u.id}
                                    value={u.id}
                                    className="bg-zinc-800 text-zinc-200"
                                  >
                                    {u.name}
                                  </option>
                                ))}
                              </select>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                updateIssue(issue.id, {
                                  assigneeId: currentUser.id,
                                })
                              }
                              className="text-[11px] text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 cursor-pointer"
                            >
                              <UserCheck className="w-3 h-3" />
                              Assign to me
                            </button>
                          )}
                        </div>

                        {/* Priority Badge */}
                        <PriorityBadge priority={issue.priority} />

                        {/* Quick 1-Click Status Dropdown */}
                        <select
                          value={issue.status}
                          onChange={(e) =>
                            moveIssueStatus(issue.id, e.target.value as IssueStatus)
                          }
                          className="text-[11px] px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 font-medium focus:outline-none cursor-pointer hover:border-zinc-500"
                        >
                          <option value="BACKLOG" className="bg-zinc-800 text-zinc-200">
                            Backlog
                          </option>
                          <option value="TODO" className="bg-zinc-800 text-zinc-200">
                            To Do
                          </option>
                          <option value="IN_PROGRESS" className="bg-zinc-800 text-zinc-200">
                            In Progress
                          </option>
                          <option value="IN_REVIEW" className="bg-zinc-800 text-zinc-200">
                            In Review
                          </option>
                          <option value="DONE" className="bg-zinc-800 text-zinc-200">
                            Done
                          </option>
                        </select>
                      </div>
                    </div>
                  );
                })}

                {sec.items.length === 0 && (
                  <div className="py-5 text-center text-zinc-500 text-xs italic">
                    No work items currently in {sec.title.toLowerCase()}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
