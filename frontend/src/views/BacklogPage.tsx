import React, { useState, useMemo } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { IssueTypeIcon } from '@/components/common/IssueTypeIcon';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Issue, IssueStatus } from '@/types';
import {
  Layers,
  Plus,
  Play,
  Calendar,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Trophy,
  Bookmark,
  CheckCircle2,
  Clock,
  ArrowRight,
  PanelRightClose,
  PanelRightOpen,
  Filter,
  Search,
  Hash,
} from 'lucide-react';

export const BacklogPage: React.FC = () => {
  const {
    issues,
    sprints,
    projects,
    activeProjectId,
    users,
    navigateTo,
    setSelectedIssueId,
    setIsQuickCreateOpen,
    createIssue,
    updateIssue,
    addToast,
    hasPermission,
    authRole,
  } = useUI();

  const [activeTab, setActiveTab] = useState<'FEATURES' | 'STORIES'>('FEATURES');
  const [expandedFeatureIds, setExpandedFeatureIds] = useState<Record<string, boolean>>({});
  const [isPlanningDrawerOpen, setIsPlanningDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [inlineNewStoryTitle, setInlineNewStoryTitle] = useState('');
  const [addingStoryToFeatureId, setAddingStoryToFeatureId] = useState<string | null>(null);
  const [isAddingStory, setIsAddingStory] = useState(false);

  // Quick New Feature modal state
  const [isNewFeatureOpen, setIsNewFeatureOpen] = useState(false);
  const [newFeatureTitle, setNewFeatureTitle] = useState('');
  const [newFeatureDesc, setNewFeatureDesc] = useState('');
  const [isSubmittingFeature, setIsSubmittingFeature] = useState(false);

  const activeProject = projects.find((p) => p.id === activeProjectId);
  const projectIssues = useMemo(
    () => issues.filter((i) => i.projectId === activeProjectId),
    [issues, activeProjectId]
  );
  const projectSprints = useMemo(
    () => sprints.filter((s) => s.projectId === activeProjectId),
    [sprints, activeProjectId]
  );

  // Group by Portfolio Hierarchy (Features & Epics)
  const features = useMemo(
    () => projectIssues.filter((i) => i.type === 'FEATURE' || i.type === 'EPIC'),
    [projectIssues]
  );
  const userStoriesAndBugs = useMemo(
    () => projectIssues.filter((i) => i.type === 'STORY' || i.type === 'BUG' || i.type === 'TASK'),
    [projectIssues]
  );
  const unassignedStories = useMemo(
    () => userStoriesAndBugs.filter((i) => !i.sprintId),
    [userStoriesAndBugs]
  );

  const unestimatedCount = useMemo(
    () => userStoriesAndBugs.filter((s) => !s.storyPoints || s.storyPoints === 0).length,
    [userStoriesAndBugs]
  );

  const canEditIssues =
    hasPermission('issue.update') ||
    hasPermission('EDIT_ISSUES') ||
    authRole === 'TENANT_ADMIN' ||
    authRole === 'SUPER_ADMIN';

  const canCreateIssues =
    hasPermission('issue.create') ||
    hasPermission('CREATE_ISSUE') ||
    authRole === 'TENANT_ADMIN' ||
    authRole === 'SUPER_ADMIN';

  const canCreateFeatures =
    hasPermission('feature.create') ||
    hasPermission('CREATE_FEATURE') ||
    authRole === 'TENANT_ADMIN' ||
    authRole === 'SUPER_ADMIN';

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

  const toggleFeatureExpand = (featureId: string) => {
    setExpandedFeatureIds((prev) => ({
      ...prev,
      [featureId]: prev[featureId] === undefined ? true : !prev[featureId],
    }));
  };

  const handleCreateFeature = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeatureTitle.trim()) return;
    setIsSubmittingFeature(true);
    try {
      await createIssue({
        projectId: activeProjectId,
        title: newFeatureTitle.trim(),
        description: newFeatureDesc.trim(),
        type: 'FEATURE',
        status: 'TODO',
        priority: 'MEDIUM',
      });
      setNewFeatureTitle('');
      setNewFeatureDesc('');
      setIsNewFeatureOpen(false);
      addToast('Created new Portfolio Feature', 'success');
    } finally {
      setIsSubmittingFeature(false);
    }
  };

  const handleAddChildStory = async (parentFeatureId: string) => {
    if (!inlineNewStoryTitle.trim()) return;
    setIsAddingStory(true);
    try {
      await createIssue({
        projectId: activeProjectId,
        parentId: parentFeatureId,
        title: inlineNewStoryTitle.trim(),
        type: 'STORY',
        status: 'TODO',
        priority: 'MEDIUM',
      });
      setInlineNewStoryTitle('');
      // Auto-expand parent feature and keep inline add ready for next story
      setExpandedFeatureIds((prev) => ({ ...prev, [parentFeatureId]: true }));
    } catch (err: any) {
      addToast(`Failed to add story: ${err.message}`, 'error');
    } finally {
      setIsAddingStory(false);
    }
  };

  const filteredFeatures = features.filter(
    (f) =>
      f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.key.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredStories = unassignedStories.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.key.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Backlog: ${activeProject.name}`}
        subtitle={`Portfolio & Iteration Backlog for ${activeProject.key}. Structure Features, decompose User Stories, and plan Sprints.`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            {/* Estimation Room CTA */}
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Sparkles className="w-4 h-4 text-amber-500" />}
              onClick={() => navigateTo('estimation')}
            >
              Estimate Stories {unestimatedCount > 0 && `(${unestimatedCount})`}
            </Button>

            {/* Sprints Navigation */}
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Play className="w-4 h-4 text-emerald-500" />}
              onClick={() => navigateTo('sprints')}
            >
              Sprint Iterations ({projectSprints.length})
            </Button>

            {/* Toggle Planning Drawer */}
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
              {isPlanningDrawerOpen ? 'Close Planning' : 'Sprint Planning Pane'}
            </Button>

            {canCreateIssues && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => setIsQuickCreateOpen(true)}
              >
                Create Work Item
              </Button>
            )}
          </div>
        }
      />

      <div className="px-4 sm:px-6 pb-8 space-y-6">
        {/* Level Switcher Tabs & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 p-3 rounded-xl shadow-2xs">
          {/* Level Switcher */}
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-slate-800 p-1 rounded-lg border border-zinc-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setActiveTab('FEATURES')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-md transition-all ${activeTab === 'FEATURES'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-2xs'
                  : 'text-zinc-600 dark:text-slate-400 hover:text-zinc-900'
                }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Features Backlog ({features.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('STORIES')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-md transition-all ${activeTab === 'STORIES'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                  : 'text-zinc-600 dark:text-slate-400 hover:text-zinc-900'
                }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Stories & Bugs ({unassignedStories.length})</span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Filter by title or key..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* ─── MAIN BACKLOG & SPRINT PLANNING SPLIT ─── */}
        <div className="flex flex-col lg:flex-row items-start gap-6">
          <div className="flex-1 min-w-0 w-full space-y-4">
            {/* ─── TAB 1: FEATURES BACKLOG (PORTFOLIO HIERARCHY) ─── */}
            {activeTab === 'FEATURES' && (
              <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-500" />
                    <span className="text-sm font-bold text-zinc-900 dark:text-slate-100">
                      Portfolio Features & Requirements Hierarchy
                    </span>
                  </div>
                  {canCreateFeatures && (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Plus className="w-3.5 h-3.5" />}
                      onClick={() => setIsNewFeatureOpen(true)}
                    >
                      New Feature
                    </Button>
                  )}
                </div>

                {/* Inline New Feature Form Drawer/Modal */}
                {isNewFeatureOpen && (
                  <form
                    onSubmit={handleCreateFeature}
                    className="p-4 bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/60 rounded-xl space-y-3"
                  >
                    <div className="text-xs font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider">
                      Add New Portfolio Feature
                    </div>
                    <input
                      type="text"
                      placeholder="Feature Title (e.g. User Authentication & Authorization)"
                      value={newFeatureTitle}
                      onChange={(e) => setNewFeatureTitle(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                      autoFocus
                    />
                    <textarea
                      rows={2}
                      placeholder="Feature business context, goals, and target release..."
                      value={newFeatureDesc}
                      onChange={(e) => setNewFeatureDesc(e.target.value)}
                      className="w-full text-xs p-2.5 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setIsNewFeatureOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        isLoading={isSubmittingFeature}
                      >
                        Create Feature
                      </Button>
                    </div>
                  </form>
                )}

                {/* Feature Hierarchy Tree */}
                <div className="space-y-3">
                  {filteredFeatures.length === 0 ? (
                    <div className="py-12 text-center text-xs text-zinc-400 dark:text-slate-500 italic">
                      No Features defined yet. Click "New Feature" to create your first portfolio deliverable.
                    </div>
                  ) : (
                    filteredFeatures.map((feature) => {
                      const isExpanded = expandedFeatureIds[feature.id] ?? true;
                      const childStories = userStoriesAndBugs.filter((i) => i.parentId === feature.id);
                      const completedStories = childStories.filter(
                        (s) => s.status === 'DONE' || s.status === 'COMPLETED'
                      );
                      const totalPts = childStories.reduce((acc, s) => acc + (s.storyPoints || 0), 0);
                      const completedPts = completedStories.reduce((acc, s) => acc + (s.storyPoints || 0), 0);
                      const percent =
                        totalPts > 0
                          ? Math.round((completedPts / totalPts) * 100)
                          : childStories.length > 0
                            ? Math.round((completedStories.length / childStories.length) * 100)
                            : feature.status === 'COMPLETED' || feature.status === 'DONE'
                              ? 100
                              : 0;

                      const assignee = users.find((u) => u.id === feature.assigneeId);

                      return (
                        <div
                          key={feature.id}
                          className="border border-zinc-200/90 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-2xs"
                        >
                          {/* Feature Header Card */}
                          <div className="p-3.5 bg-zinc-50/70 hover:bg-zinc-100/60 dark:bg-slate-950/60 dark:hover:bg-slate-800/60 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors border-b border-zinc-100 dark:border-slate-800">
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => toggleFeatureExpand(feature.id)}
                                className="p-1 rounded text-zinc-400 hover:text-zinc-600 dark:hover:text-slate-200"
                              >
                                {isExpanded ? (
                                  <ChevronDown className="w-4 h-4" />
                                ) : (
                                  <ChevronRight className="w-4 h-4" />
                                )}
                              </button>

                              <IssueTypeIcon type="FEATURE" />
                              <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                                {feature.key}
                              </span>

                              <span
                                onClick={() => setSelectedIssueId(feature.id)}
                                className="text-xs font-bold text-zinc-900 dark:text-slate-100 hover:text-indigo-600 cursor-pointer truncate"
                              >
                                {feature.title}
                              </span>

                              {feature.status === 'COMPLETED' && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200">
                                  <CheckCircle2 className="w-3 h-3" />
                                  COMPLETED
                                </span>
                              )}
                            </div>

                            {/* Right Rollup Metrics & Progress Bar */}
                            <div className="flex items-center gap-3 shrink-0 self-end md:self-auto flex-wrap">
                              {/* Progress Pill & Bar */}
                              <div className="w-32 hidden sm:block">
                                <div className="flex items-center justify-between text-[10px] font-mono font-medium text-zinc-500 mb-1">
                                  <span>{percent}% done</span>
                                  <span>{completedPts}/{totalPts} pts</span>
                                </div>
                                <div className="w-full bg-zinc-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full transition-all duration-300 ${percent === 100 ? 'bg-emerald-500' : 'bg-amber-500'
                                      }`}
                                    style={{ width: `${percent}%` }}
                                  />
                                </div>
                              </div>

                              <span className="text-[11px] font-mono text-zinc-500">
                                {childStories.length} stories
                              </span>

                              <PriorityBadge priority={feature.priority} size="xs" />
                              <StatusBadge status={feature.status} size="xs" />
                              <UserAvatar user={assignee} size="xs" />

                              {canEditIssues && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAddingStoryToFeatureId(
                                      addingStoryToFeatureId === feature.id ? null : feature.id
                                    )
                                  }
                                  className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-medium flex items-center gap-1 px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800"
                                >
                                  <Plus className="w-3 h-3" />
                                  Add Story
                                </button>
                              )}
                            </div>
                          </div>

                          {/* ─── NESTED CHILD USER STORIES ─── */}
                          {isExpanded && (
                            <div className="divide-y divide-zinc-100 dark:divide-slate-800/50 bg-white dark:bg-slate-900">
                              {/* Inline Quick Add Story Row */}
                              {addingStoryToFeatureId === feature.id && (
                                <div className="p-3 pl-11 bg-indigo-50/40 dark:bg-indigo-950/20 flex items-center gap-2">
                                  <Bookmark className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                  <input
                                    type="text"
                                    placeholder="Story title (e.g. As a user, I can log in via biometric face ID)..."
                                    value={inlineNewStoryTitle}
                                    onChange={(e) => setInlineNewStoryTitle(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleAddChildStory(feature.id);
                                      if (e.key === 'Escape') setAddingStoryToFeatureId(null);
                                    }}
                                    className="flex-1 text-xs px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded text-zinc-900 dark:text-slate-100 focus:outline-none"
                                    autoFocus
                                  />
                                  <Button
                                    size="sm"
                                    variant="primary"
                                    onClick={() => handleAddChildStory(feature.id)}
                                    isLoading={isAddingStory}
                                  >
                                    Add
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => setAddingStoryToFeatureId(null)}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              )}

                              {childStories.length === 0 ? (
                                <div className="p-4 pl-11 text-xs text-zinc-400 italic">
                                  No User Stories linked to this feature yet. Click "Add Story" to decompose this feature.
                                </div>
                              ) : (
                                childStories.map((story) => {
                                  const storyAssignee = users.find((u) => u.id === story.assigneeId);
                                  const isStoryDone =
                                    story.status === 'DONE' || story.status === 'COMPLETED';

                                  return (
                                    <div
                                      key={story.id}
                                      className="p-3 pl-11 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-zinc-50/60 dark:hover:bg-slate-800/40 transition-colors"
                                    >
                                      <div
                                        className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer"
                                        onClick={() => setSelectedIssueId(story.id)}
                                      >
                                        <IssueTypeIcon type={story.type} size="xs" />
                                        <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                          {story.key}
                                        </span>
                                        <span
                                          className={`text-xs font-medium text-zinc-800 dark:text-slate-200 truncate ${isStoryDone ? 'line-through text-zinc-400 dark:text-slate-500' : ''
                                            }`}
                                        >
                                          {story.title}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-2 shrink-0 self-end md:self-auto flex-wrap">
                                        {/* Sprint Tag or Move to Sprint */}
                                        {story.sprintId ? (
                                          <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                                            {projectSprints.find((s) => s.id === story.sprintId)?.name || 'Sprint'}
                                          </span>
                                        ) : (
                                          <select
                                            value=""
                                            onChange={(e) => {
                                              if (e.target.value) {
                                                updateIssue(story.id, { sprintId: e.target.value });
                                              }
                                            }}
                                            className="text-[10px] px-2 py-0.5 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded text-zinc-600 dark:text-slate-300 cursor-pointer"
                                          >
                                            <option value="">Assign Sprint...</option>
                                            {projectSprints.map((s) => (
                                              <option key={s.id} value={s.id}>
                                                {s.name}
                                              </option>
                                            ))}
                                          </select>
                                        )}

                                        <span className="text-[10px] font-mono px-2 py-0.5 bg-zinc-100 dark:bg-slate-800 text-zinc-700 dark:text-slate-300 rounded font-bold border border-zinc-200 dark:border-slate-700">
                                          {story.storyPoints ?? 0} pts
                                        </span>
                                        <PriorityBadge priority={story.priority} size="xs" />
                                        <StatusBadge status={story.status} size="xs" />
                                        <UserAvatar user={storyAssignee} size="xs" />
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* ─── TAB 2: STORIES & BUGS (PRODUCT BACKLOG) ─── */}
            {activeTab === 'STORIES' && (
              <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-indigo-500" />
                    <span className="text-sm font-bold text-zinc-900 dark:text-slate-100">
                      Product Backlog Stories ({unassignedStories.length} unassigned)
                    </span>
                  </div>
                  <span className="text-xs font-mono text-zinc-500">
                    Total Effort:{' '}
                    {unassignedStories.reduce((acc, i) => acc + (i.storyPoints || 0), 0)} pts
                  </span>
                </div>

                <div className="space-y-2">
                  {filteredStories.length === 0 ? (
                    <div className="py-12 text-center text-xs text-zinc-400 dark:text-slate-500 italic">
                      All stories are assigned to active or planned sprints.
                    </div>
                  ) : (
                    filteredStories.map((story) => {
                      const assignee = users.find((u) => u.id === story.assigneeId);
                      const parentFeature = issues.find((i) => i.id === story.parentId);

                      return (
                        <div
                          key={story.id}
                          className="p-3 bg-zinc-50/70 hover:bg-zinc-100/80 dark:bg-slate-950/60 dark:hover:bg-slate-800/80 border border-zinc-200/80 dark:border-slate-800 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors"
                        >
                          <div
                            className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                            onClick={() => setSelectedIssueId(story.id)}
                          >
                            <IssueTypeIcon type={story.type} size="xs" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                  {story.key}
                                </span>
                                <span className="text-xs font-medium text-zinc-800 dark:text-slate-200 truncate">
                                  {story.title}
                                </span>
                              </div>
                              {parentFeature && (
                                <div className="text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-0.5">
                                  <Trophy className="w-2.5 h-2.5" />
                                  <span>Feature: {parentFeature.key} - {parentFeature.title}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto flex-wrap">
                            <span className="text-xs font-mono px-2 py-0.5 bg-zinc-100 dark:bg-slate-800 text-zinc-700 dark:text-slate-300 border border-zinc-200 dark:border-slate-700 rounded font-bold">
                              {story.storyPoints ?? 0} pts
                            </span>
                            <PriorityBadge priority={story.priority} size="xs" />
                            <StatusBadge status={story.status} size="xs" />
                            <UserAvatar user={assignee} size="xs" />

                            {/* Move to Sprint Dropdown */}
                            {canEditIssues && projectSprints.length > 0 && (
                              <select
                                value=""
                                onChange={(e) => {
                                  if (e.target.value) {
                                    updateIssue(story.id, { sprintId: e.target.value });
                                    addToast('Moved item to sprint', 'info');
                                  }
                                }}
                                className="text-[11px] px-2 py-1 bg-white dark:bg-slate-800 border border-zinc-300 dark:border-slate-700 rounded text-zinc-700 dark:text-slate-300 focus:outline-none cursor-pointer"
                              >
                                <option value="">Pull into Sprint...</option>
                                {projectSprints.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.name} ({s.status})
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ─── SPRINT PLANNING SIDE PANE (Azure DevOps Iterations) ─── */}
          {isPlanningDrawerOpen && (
            <div className="w-full lg:w-80 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs space-y-4 shrink-0">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-slate-800">
                <span className="text-xs font-bold text-zinc-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  Planned Sprints
                </span>
                <button
                  type="button"
                  onClick={() => setIsPlanningDrawerOpen(false)}
                  className="text-zinc-400 hover:text-zinc-600"
                >
                  <PanelRightClose className="w-4 h-4" />
                </button>
              </div>

              {projectSprints.length === 0 ? (
                <div className="py-8 text-center text-xs text-zinc-400 italic">
                  No sprints planned. Create a sprint in the Iterations view.
                </div>
              ) : (
                <div className="space-y-3">
                  {projectSprints.map((sprint) => {
                    const sprintItems = projectIssues.filter((i) => i.sprintId === sprint.id);
                    const sprintPts = sprintItems.reduce((acc, i) => acc + (i.storyPoints || 0), 0);

                    return (
                      <div
                        key={sprint.id}
                        className="p-3 bg-zinc-50/70 dark:bg-slate-800/40 border border-zinc-200 dark:border-slate-700 rounded-lg space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-zinc-900 dark:text-slate-100">
                            {sprint.name}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-bold ${sprint.status === 'ACTIVE'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
                              }`}
                          >
                            {sprint.status}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1 border-t border-zinc-200/60 dark:border-slate-700/60">
                          <span>{sprintItems.length} items</span>
                          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                            {sprintPts} pts
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
