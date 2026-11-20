import React, { useState, useMemo } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { IssueTypeIcon } from '@/components/common/IssueTypeIcon';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { UserAvatar } from '@/components/common/UserAvatar';
import { IssueStatus, IssueType, SubtaskStatus, SubtaskActivityType } from '@/types';
import {
  Play,
  Plus,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CheckSquare,
  Sparkles,
  ArrowRight,
  Search,
  Filter,
  Check,
  PanelRightClose,
  PanelRightOpen,
  FolderPlus,
  Trash2,
  ExternalLink,
  Layers,
  Trophy,
} from 'lucide-react';

export const SprintsPage: React.FC = () => {
  const {
    sprints,
    issues,
    projects,
    activeProjectId,
    users,
    currentUser,
    startSprint,
    completeSprint,
    updateIssue,
    toggleSubtask,
    addSubtask,
    updateSubtask,
    setSelectedIssueId,
    setIsCreateSprintOpen,
    setIsQuickCreateOpen,
    hasPermission,
    authRole,
    addToast,
    showConfirmation,
  } = useUI();

  // Project Scoping
  const activeProject = projects.find((p) => p.id === activeProjectId);
  const projectSprints = useMemo(
    () => sprints.filter((s) => s.projectId === activeProjectId),
    [sprints, activeProjectId]
  );

  // Active / Selected Sprint (default to ACTIVE sprint, otherwise first available)
  const defaultSprintId = useMemo(() => {
    const active = projectSprints.find((s) => s.status === 'ACTIVE');
    return active ? active.id : projectSprints[0]?.id || '';
  }, [projectSprints]);

  const [selectedSprintId, setSelectedSprintId] = useState<string>(defaultSprintId);
  const currentSprint = useMemo(
    () => projectSprints.find((s) => s.id === (selectedSprintId || defaultSprintId)),
    [projectSprints, selectedSprintId, defaultSprintId]
  );

  // Expanded stories state (all expanded by default)
  const [expandedStoryIds, setExpandedStoryIds] = useState<Record<string, boolean>>({});
  const [isPlanningDrawerOpen, setIsPlanningDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [addingChildToIssueId, setAddingChildToIssueId] = useState<string | null>(null);
  const [newChildTitle, setNewChildTitle] = useState('');
  const [newChildActivity, setNewChildActivity] = useState<string>('Development');
  const [newChildEstHours, setNewChildEstHours] = useState('2');

  // RBAC Permission checks
  const canManageSprints =
    hasPermission('sprint.manage') ||
    hasPermission('MANAGE_SPRINTS') ||
    authRole === 'TENANT_ADMIN' ||
    authRole === 'SUPER_ADMIN';

  const canEditIssues =
    hasPermission('issue.update') ||
    hasPermission('EDIT_ISSUES') ||
    authRole === 'TENANT_ADMIN' ||
    authRole === 'SUPER_ADMIN';

  // Issues in currently selected sprint
  const sprintIssues = useMemo(() => {
    if (!currentSprint) return [];
    return issues.filter(
      (i) => i.projectId === activeProjectId && i.sprintId === currentSprint.id
    );
  }, [issues, activeProjectId, currentSprint]);

  // Backlog issues available for planning into this sprint
  const backlogIssues = useMemo(() => {
    return issues.filter(
      (i) => i.projectId === activeProjectId && !i.sprintId
    );
  }, [issues, activeProjectId]);

  // Sprint Rollup Calculations (Azure DevOps style)
  const rollup = useMemo(() => {
    const totalPoints = sprintIssues.reduce((acc, i) => acc + (i.storyPoints || 0), 0);
    const completedPoints = sprintIssues
      .filter((i) => i.status === 'DONE')
      .reduce((acc, i) => acc + (i.storyPoints || 0), 0);
    const percentDone = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;

    let totalSubtasks = 0;
    let completedSubtasks = 0;
    let totalRemainingHours = 0;

    sprintIssues.forEach((issue) => {
      const subs = issue.subtasks || [];
      totalSubtasks += subs.length;
      completedSubtasks += subs.filter((s) => s.completed || s.status === 'DONE').length;
      subs.forEach((s) => {
        if (s.status !== 'DONE' && !s.completed) {
          totalRemainingHours += Number(s.remainingHours ?? s.estimatedHours ?? 0);
        }
      });
    });

    return {
      totalPoints,
      completedPoints,
      percentDone,
      totalSubtasks,
      completedSubtasks,
      totalRemainingHours,
    };
  }, [sprintIssues]);

  // Countdown days remaining
  const daysRemaining = useMemo(() => {
    if (!currentSprint?.endDate) return null;
    const end = new Date(currentSprint.endDate);
    const now = new Date();
    const diffDays = Math.ceil((end.getTime() - now.getTime()) / (1000 * 3600 * 24));
    return diffDays;
  }, [currentSprint]);

  const toggleExpand = (issueId: string) => {
    setExpandedStoryIds((prev) => ({
      ...prev,
      [issueId]: prev[issueId] === undefined ? false : !prev[issueId],
    }));
  };

  const handleStartSprint = (sprintId: string) => {
    showConfirmation({
      title: `Start ${currentSprint?.name}?`,
      description: 'Starting this sprint will activate the iteration cycle for the entire project team.',
      confirmLabel: 'Start Iteration',
      onConfirm: async () => {
        await startSprint(sprintId);
      },
    });
  };

  const handleCompleteSprint = (sprintId: string) => {
    const incompleteCount = sprintIssues.filter(
      (i) => i.status !== 'DONE' && i.status !== 'COMPLETED'
    ).length;

    showConfirmation({
      title: `Complete ${currentSprint?.name}?`,
      description:
        incompleteCount > 0
          ? `Completing this sprint will archive its iteration metrics. ${incompleteCount} incomplete item(s) will automatically be moved to the backlog.`
          : 'Completing this sprint will archive its iteration metrics and record final team velocity.',
      confirmLabel: 'Complete & Archive',
      onConfirm: async () => {
        await completeSprint(sprintId);
      },
    });
  };

  const handleAddChildTask = async (parentIssueId: string) => {
    if (!newChildTitle.trim()) return;
    await addSubtask(parentIssueId, {
      title: newChildTitle.trim(),
      status: 'TODO',
      activityType: newChildActivity,
      estimatedHours: Number(newChildEstHours) || 2,
      remainingHours: Number(newChildEstHours) || 2,
      assigneeId: currentUser.id,
    });
    setNewChildTitle('');
    setAddingChildToIssueId(null);
  };

  const moveIssueToSprint = async (issueId: string, sprintId: string | null) => {
    await updateIssue(issueId, { sprintId });
    addToast(sprintId ? 'Moved item to active sprint' : 'Returned item to backlog', 'info');
  };

  // Group work items
  const userStories = sprintIssues.filter((i) => i.type === 'STORY');
  const bugs = sprintIssues.filter((i) => i.type === 'BUG');
  const standaloneTasks = sprintIssues.filter((i) => i.type === 'TASK');
  const epics = sprintIssues.filter((i) => i.type === 'EPIC');
  const features = sprintIssues.filter((i) => i.type === 'FEATURE');

  const filteredStories = [...userStories, ...bugs, ...standaloneTasks, ...epics, ...features].filter(
    (i) =>
      i.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.key.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!activeProject) {
    return (
      <div className="p-8 text-center max-w-md mx-auto my-12 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-2xl shadow-2xs">
        <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center mx-auto mb-3">
          <Layers className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-zinc-900 dark:text-slate-100">No Project Assigned</h3>
        <p className="text-xs text-zinc-500 dark:text-slate-400 mt-1 mb-4 leading-relaxed">
          You have not been granted permission to access any projects yet. Please contact your Workspace Administrator to request access.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Page Header */}
      <PageHeader
        title={`Sprints: ${activeProject?.name || 'Project Iterations'}`}
        subtitle={`Iteration backlog for ${activeProject?.key || 'PROJ'}. Plan commitments, decompose work items, and track sprint burndown.`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPlanningDrawerOpen(!isPlanningDrawerOpen)}
              leftIcon={
                isPlanningDrawerOpen ? (
                  <PanelRightClose className="w-4 h-4 text-indigo-500" />
                ) : (
                  <PanelRightOpen className="w-4 h-4 text-indigo-500" />
                )
              }
            >
              {isPlanningDrawerOpen ? 'Close Planning' : `Backlog Planning (${backlogIssues.length})`}
            </Button>

            {canEditIssues && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => setIsQuickCreateOpen(true)}
              >
                New Work Item
              </Button>
            )}

            {canManageSprints && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => setIsCreateSprintOpen(true)}
              >
                New Sprint
              </Button>
            )}
          </div>
        }
      />

      <div className="px-4 sm:px-6 pb-8 space-y-6">
        {projectSprints.length === 0 ? (
          /* Empty Sprints Prompt */
          <div className="py-16 text-center bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl space-y-3 p-6">
            <Calendar className="w-10 h-10 mx-auto text-zinc-300 dark:text-slate-600" />
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-slate-100">
              No sprints scheduled for {activeProject?.name}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-slate-400 max-w-sm mx-auto">
              Create an iteration cycle to start committing stories, decomposing tasks, and tracking sprint burndown velocity.
            </p>
            {canManageSprints && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => setIsCreateSprintOpen(true)}
              >
                Create First Sprint
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* ─── ITERATION SELECTION & SPRINT HERO BAR ─── */}
            <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4 shadow-2xs">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Sprint Selector & Dates */}
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <select
                      value={currentSprint?.id}
                      onChange={(e) => setSelectedSprintId(e.target.value)}
                      className="px-3 py-1.5 font-bold text-sm bg-zinc-50 dark:bg-slate-800 border border-zinc-300 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none cursor-pointer max-w-xs truncate"
                    >
                      {projectSprints.map((s) => (
                        <option key={s.id} value={s.id} className="bg-white dark:bg-slate-800">
                          {s.name} ({s.status})
                        </option>
                      ))}
                    </select>

                    <span
                      className={`text-xs px-2.5 py-0.5 font-bold rounded-full border ${currentSprint?.status === 'ACTIVE'
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                        : currentSprint?.status === 'COMPLETED'
                          ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/20'
                          : 'bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 border-zinc-200 dark:border-slate-700'
                        }`}
                    >
                      {currentSprint?.status}
                    </span>

                    {daysRemaining !== null && currentSprint?.status === 'ACTIVE' && (
                      <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {daysRemaining > 0 ? `${daysRemaining} days left` : 'Sprint Ends Today'}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-slate-400 flex-wrap">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                      {currentSprint?.startDate || 'Planned'} — {currentSprint?.endDate || 'Open'}
                    </span>
                    {currentSprint?.goal && (
                      <>
                        <span>•</span>
                        <span className="italic truncate max-w-md">Goal: &quot;{currentSprint.goal}&quot;</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Sprint State Action Buttons */}
                {canManageSprints && currentSprint && (
                  <div className="flex items-center gap-2 shrink-0 self-end lg:self-auto">
                    {currentSprint.status === 'PLANNED' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleStartSprint(currentSprint.id)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
                        leftIcon={<Play className="w-3.5 h-3.5 fill-current" />}
                      >
                        Start Sprint
                      </Button>
                    )}

                    {currentSprint.status === 'ACTIVE' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleCompleteSprint(currentSprint.id)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
                        leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                      >
                        Complete Sprint
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {/* Azure DevOps Rollup Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-zinc-100 dark:border-slate-800">
                <div className="p-3 bg-zinc-50/70 dark:bg-slate-800/40 border border-zinc-200/80 dark:border-slate-800 rounded-lg">
                  <div className="text-[11px] text-zinc-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                    Committed Velocity
                  </div>
                  <div className="text-lg font-bold text-zinc-900 dark:text-slate-100 mt-0.5">
                    {rollup.completedPoints} / {rollup.totalPoints}{' '}
                    <span className="text-xs font-normal text-zinc-500">pts</span>
                  </div>
                  <div className="w-full bg-zinc-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 transition-all duration-300"
                      style={{ width: `${rollup.percentDone}%` }}
                    />
                  </div>
                </div>

                <div className="p-3 bg-zinc-50/70 dark:bg-slate-800/40 border border-zinc-200/80 dark:border-slate-800 rounded-lg">
                  <div className="text-[11px] text-zinc-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                    Work Progress
                  </div>
                  <div className="text-lg font-bold text-zinc-900 dark:text-slate-100 mt-0.5">
                    {rollup.percentDone}%
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-slate-400 mt-1">
                    {sprintIssues.filter((i) => i.status === 'DONE').length} of {sprintIssues.length} items closed
                  </div>
                </div>

                <div className="p-3 bg-zinc-50/70 dark:bg-slate-800/40 border border-zinc-200/80 dark:border-slate-800 rounded-lg">
                  <div className="text-[11px] text-zinc-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                    Child Tasks Rollup
                  </div>
                  <div className="text-lg font-bold text-zinc-900 dark:text-slate-100 mt-0.5">
                    {rollup.completedSubtasks} / {rollup.totalSubtasks}{' '}
                    <span className="text-xs font-normal text-zinc-500">done</span>
                  </div>
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1">
                    {rollup.totalSubtasks > 0
                      ? `${Math.round((rollup.completedSubtasks / rollup.totalSubtasks) * 100)}% subtasks completed`
                      : 'No subtasks yet'}
                  </div>
                </div>

                <div className="p-3 bg-zinc-50/70 dark:bg-slate-800/40 border border-zinc-200/80 dark:border-slate-800 rounded-lg">
                  <div className="text-[11px] text-zinc-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                    Remaining Effort
                  </div>
                  <div className="text-lg font-bold text-zinc-900 dark:text-slate-100 mt-0.5">
                    {rollup.totalRemainingHours}{' '}
                    <span className="text-xs font-normal text-zinc-500">hours</span>
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-indigo-400" />
                    Estimated remaining work
                  </div>
                </div>
              </div>
            </div>

            {/* ─── SPRINT BACKLOG & PLANNING DRAWER SPLIT ─── */}
            <div className="flex flex-col lg:flex-row items-start gap-6">
              {/* Main Backlog Hierarchy (Azure DevOps Tree Table) */}
              <div className="flex-1 min-w-0 w-full space-y-4">
                {/* Search / Filter toolbar */}
                <div className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 p-2.5 rounded-xl shadow-xs">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="text"
                      placeholder="Filter stories and bugs..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-3 py-1 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
                    />
                  </div>

                  <span className="text-xs font-semibold text-zinc-500 dark:text-slate-400">
                    {filteredStories.length} Work Items in Sprint
                  </span>
                </div>

                {/* Work Items Tree Container */}
                <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs divide-y divide-zinc-100 dark:divide-slate-800">
                  {filteredStories.length === 0 ? (
                    <div className="py-12 text-center space-y-2 p-6">
                      <CheckSquare className="w-8 h-8 mx-auto text-zinc-300 dark:text-slate-600" />
                      <div className="text-xs font-semibold text-zinc-800 dark:text-slate-200">
                        No work items assigned to this sprint
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-slate-400 max-w-sm mx-auto">
                        Open the <strong>Backlog Planning</strong> drawer to pull existing product backlog items into this iteration.
                      </p>
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => setIsPlanningDrawerOpen(true)}
                        leftIcon={<PanelRightOpen className="w-3.5 h-3.5 text-indigo-500" />}
                      >
                        Open Backlog Planning
                      </Button>
                    </div>
                  ) : (
                    filteredStories.map((issue) => {
                      const isExpanded = expandedStoryIds[issue.id] ?? true;
                      const subtasks = issue.subtasks || [];
                      const assignee = users.find((u) => u.id === issue.assigneeId);
                      const isAddingChild = addingChildToIssueId === issue.id;

                      return (
                        <div key={issue.id} className="transition-colors">
                          {/* ─── PARENT WORK ITEM ROW (Story / Bug / Task) ─── */}
                          <div className="p-3 bg-zinc-50/40 dark:bg-slate-900 hover:bg-zinc-100/60 dark:hover:bg-slate-800/70 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors">
                            {/* Left: Expand Chevron + Type + Key + Title */}
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              {subtasks.length > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => toggleExpand(issue.id)}
                                  className="text-zinc-400 hover:text-zinc-700 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer"
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="w-4 h-4" />
                                  ) : (
                                    <ChevronRight className="w-4 h-4" />
                                  )}
                                </button>
                              ) : (
                                <div className="w-5" />
                              )}

                              <div className="shrink-0">
                                <IssueTypeIcon type={issue.type} />
                              </div>

                              <div
                                className="min-w-0 flex-1 cursor-pointer"
                                onClick={() => setSelectedIssueId(issue.id)}
                              >
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                    {issue.key}
                                  </span>
                                  {/* Parent Feature Pill */}
                                  {(() => {
                                    const parentFeat = issues.find((i) => i.id === issue.parentId);
                                    if (!parentFeat) return null;
                                    return (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800/60 shrink-0">
                                        <Trophy className="w-2.5 h-2.5" />
                                        {parentFeat.key}
                                      </span>
                                    );
                                  })()}
                                  <h4 className="text-xs font-semibold text-zinc-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors truncate">
                                    {issue.title}
                                  </h4>
                                </div>
                              </div>
                            </div>

                            {/* Right: Points, State Dropdown, Assignee, Actions */}
                            <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto flex-wrap">
                              {/* Story Points Badge */}
                              <span
                                className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-slate-800 text-zinc-700 dark:text-slate-300 font-mono text-[10px] flex items-center justify-center font-bold border border-zinc-200 dark:border-slate-700"
                                title={`${issue.storyPoints || 0} Story Points`}
                              >
                                {issue.storyPoints ?? 0}
                              </span>

                              {/* Priority Badge */}
                              <PriorityBadge priority={issue.priority} size="xs" />

                              {/* 1-Click State Dropdown */}
                              {canEditIssues ? (
                                <select
                                  value={issue.status}
                                  onChange={(e) =>
                                    updateIssue(issue.id, {
                                      status: e.target.value as IssueStatus,
                                    })
                                  }
                                  className="text-[11px] px-2 py-1 rounded bg-white dark:bg-slate-800 border border-zinc-300 dark:border-slate-700 text-zinc-800 dark:text-slate-100 font-medium focus:outline-none cursor-pointer"
                                >
                                  <option value="TODO">To Do</option>
                                  <option value="IN_PROGRESS">In Progress</option>
                                  <option value="IN_REVIEW">In Review</option>
                                  <option value="DONE">Done</option>
                                </select>
                              ) : (
                                <StatusBadge status={issue.status} size="xs" />
                              )}

                              {/* Assignee Avatar */}
                              <UserAvatar user={assignee} size="xs" />

                              {/* Quick "+ Child Task" Trigger */}
                              {canEditIssues && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAddingChildToIssueId(isAddingChild ? null : issue.id)
                                  }
                                  className="text-[11px] text-blue-600 dark:text-blue-400 hover:text-blue-700 font-medium flex items-center gap-1 p-1"
                                  title="Add child task"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Send back to backlog button */}
                              {canManageSprints && (
                                <button
                                  type="button"
                                  onClick={() => moveIssueToSprint(issue.id, null)}
                                  className="text-[10px] text-zinc-400 hover:text-rose-500 p-1"
                                  title="Remove from sprint to backlog"
                                >
                                  Backlog
                                </button>
                              )}
                            </div>
                          </div>

                          {/* ─── NESTED CHILD TASKS (Azure DevOps Hierarchy) ─── */}
                          {isExpanded && (
                            <div className="pl-6 sm:pl-10 pr-3.5 py-2.5 space-y-2 bg-slate-50/70 dark:bg-slate-950/80 border-t border-zinc-200/60 dark:border-slate-800/80">
                              {/* Cascade Completion Prompt when all child tasks are done */}
                              {subtasks.length > 0 &&
                                subtasks.every((s) => s.completed || s.status === 'DONE') &&
                                issue.status !== 'DONE' && (
                                  <div className="my-2 p-2.5 bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center justify-between gap-3 text-xs">
                                    <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 font-medium">
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                      <span>All child tasks completed! Ready to complete this story?</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => updateIssue(issue.id, { status: 'DONE' })}
                                      className="px-2.5 py-1 text-xs font-bold rounded bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition-colors shrink-0"
                                    >
                                      Complete Story
                                    </button>
                                  </div>
                                )}
                              {subtasks.map((st) => {
                                const subAssignee = users.find((u) => u.id === st.assigneeId);
                                const isDone = st.completed || st.status === 'DONE';

                                return (
                                  <div
                                    key={st.id}
                                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 rounded-lg border text-xs transition-colors shadow-2xs ${isDone
                                      ? 'bg-zinc-100/80 dark:bg-slate-900/60 border-zinc-200 dark:border-slate-800 text-zinc-500 dark:text-slate-400 opacity-75'
                                      : 'bg-white dark:bg-slate-800 border-zinc-200 dark:border-slate-700 text-zinc-800 dark:text-slate-100 hover:border-zinc-300 dark:hover:border-slate-600'
                                      }`}
                                  >
                                    {/* Left: Checkbox + Title */}
                                    <div className="flex items-center gap-2 min-w-0 flex-1">
                                      <button
                                        type="button"
                                        onClick={() => toggleSubtask(issue.id, st.id)}
                                        className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 cursor-pointer ${isDone
                                          ? 'bg-emerald-600 border-emerald-600 text-white'
                                          : 'border-zinc-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-zinc-400 dark:hover:border-slate-500'
                                          }`}
                                      >
                                        {isDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                      </button>
                                      <span
                                        className={`truncate ${isDone
                                          ? 'line-through text-zinc-400 dark:text-slate-500'
                                          : 'text-zinc-800 dark:text-slate-100 font-medium'
                                          }`}
                                      >
                                        {st.title}
                                      </span>
                                    </div>

                                    {/* Right: Activity Pill + Assignee + Status + Hours */}
                                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto flex-wrap">
                                      {/* Activity Type */}
                                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900 font-medium">
                                        {st.activityType || 'Development'}
                                      </span>

                                      {/* Subtask Assignee */}
                                      {subAssignee && (
                                        <div className="flex items-center gap-1 text-[11px] text-zinc-600 dark:text-slate-300">
                                          <UserAvatar name={subAssignee.name} size="xs" />
                                          <span className="truncate max-w-[80px]">
                                            {subAssignee.name.split(' ')[0]}
                                          </span>
                                        </div>
                                      )}

                                      {/* Hours */}
                                      <span className="text-[10px] text-zinc-400 dark:text-slate-500 font-mono">
                                        {st.remainingHours ?? st.estimatedHours ?? 2}h
                                      </span>

                                      {/* Status Selector */}
                                      {canEditIssues && (
                                        <select
                                          value={st.status || (st.completed ? 'DONE' : 'TODO')}
                                          onChange={(e) =>
                                            updateSubtask(issue.id, st.id, {
                                              status: e.target.value as SubtaskStatus,
                                            })
                                          }
                                          className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 text-zinc-800 dark:text-slate-200 focus:outline-none cursor-pointer"
                                        >
                                          <option value="TODO">To Do</option>
                                          <option value="IN_PROGRESS">In Progress</option>
                                          <option value="IN_REVIEW">In Review</option>
                                          <option value="DONE">Done</option>
                                        </select>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}

                              {/* Inline Child Task Quick-Add Form */}
                              {isAddingChild && (
                                <div className="p-2.5 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 rounded-lg space-y-2 mt-1">
                                  <input
                                    type="text"
                                    placeholder="Enter child task description... (e.g. Implement schema migration)"
                                    value={newChildTitle}
                                    onChange={(e) => setNewChildTitle(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddChildTask(issue.id)}
                                    className="w-full h-7 px-2 text-xs bg-zinc-50 dark:bg-slate-900 border border-zinc-300 dark:border-slate-700 rounded text-zinc-900 dark:text-white focus:outline-none"
                                    autoFocus
                                  />
                                  <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <div className="flex items-center gap-2 text-xs">
                                      <select
                                        value={newChildActivity}
                                        onChange={(e) => setNewChildActivity(e.target.value)}
                                        className="h-6 px-1.5 text-[10px] bg-zinc-50 dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded text-zinc-900 dark:text-slate-100"
                                      >
                                        <option value="Development">Dev</option>
                                        <option value="Testing">QA</option>
                                        <option value="DevOps">DevOps</option>
                                        <option value="Design">Design</option>
                                      </select>
                                      <input
                                        type="number"
                                        min="0.5"
                                        step="0.5"
                                        value={newChildEstHours}
                                        onChange={(e) => setNewChildEstHours(e.target.value)}
                                        className="w-12 h-6 px-1 text-[10px] bg-zinc-50 dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded text-center"
                                        placeholder="Hrs"
                                      />
                                      <span className="text-[10px] text-zinc-400">hours</span>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                      <Button
                                        variant="ghost"
                                        size="xs"
                                        onClick={() => setAddingChildToIssueId(null)}
                                      >
                                        Cancel
                                      </Button>
                                      <Button
                                        variant="primary"
                                        size="xs"
                                        onClick={() => handleAddChildTask(issue.id)}
                                      >
                                        Add Child Task
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* ─── SPRINT PLANNING DRAWER (Right Side Panel) ─── */}
              {isPlanningDrawerOpen && (
                <div className="w-full lg:w-80 shrink-0 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-lg animate-in slide-in-from-right duration-200">
                  <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <FolderPlus className="w-4 h-4 text-indigo-500" />
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-slate-100">
                        Product Backlog
                      </h4>
                    </div>
                    <span className="text-[10px] font-semibold text-zinc-500 bg-zinc-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                      {backlogIssues.length} available
                    </span>
                  </div>

                  <p className="text-[11px] text-zinc-500 dark:text-slate-400">
                    Pull unassigned backlog items directly into <strong>{currentSprint?.name}</strong>.
                  </p>

                  <div className="space-y-2 max-h-[600px] overflow-y-auto divide-y divide-zinc-100 dark:divide-slate-800/80">
                    {backlogIssues.length === 0 ? (
                      <div className="py-8 text-center text-xs text-zinc-400 italic">
                        All project items are currently allocated to sprints!
                      </div>
                    ) : (
                      backlogIssues.map((item) => (
                        <div
                          key={item.id}
                          className="pt-2 first:pt-0 space-y-1.5 hover:bg-zinc-50 dark:hover:bg-slate-800/50 p-2 rounded-lg transition-colors"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1.5 min-w-0 flex-1">
                              <IssueTypeIcon type={item.type} size="xs" />
                              <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                                {item.key}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-zinc-500 bg-zinc-100 dark:bg-slate-800 px-1 rounded">
                              {item.storyPoints || 0} pts
                            </span>
                          </div>

                          <p className="text-xs font-medium text-zinc-800 dark:text-slate-200 truncate">
                            {item.title}
                          </p>

                          <div className="flex items-center justify-between pt-1">
                            <PriorityBadge priority={item.priority} size="xs" />
                            {canManageSprints && currentSprint && (
                              <Button
                                variant="outline"
                                size="xs"
                                onClick={() => moveIssueToSprint(item.id, currentSprint.id)}
                                leftIcon={<ArrowRight className="w-3 h-3 text-emerald-500" />}
                              >
                                Add to Sprint
                              </Button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
