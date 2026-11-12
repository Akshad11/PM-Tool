import React, { useState, useMemo } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { IssueTypeIcon } from '@/components/common/IssueTypeIcon';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Issue } from '@/types';
import {
  Layers,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Table,
  Zap,
  ArrowLeft,
  Save,
  Check,
  HelpCircle,
  Hash,
  Trophy,
} from 'lucide-react';

const FIBONACCI_CARDS = [
  { value: 0, label: '0', description: 'Trivial task / zero effort' },
  { value: 1, label: '1', description: 'Tiny change / couple hours' },
  { value: 2, label: '2', description: 'Small deliverable / half day' },
  { value: 3, label: '3', description: 'Standard story / 1-2 days' },
  { value: 5, label: '5', description: 'Medium complexity / 3-4 days' },
  { value: 8, label: '8', description: 'Large feature / full sprint' },
  { value: 13, label: '13', description: 'Very large / candidate to split' },
  { value: 21, label: '21', description: 'Epic scale / must be decomposed' },
];

export const EstimationPage: React.FC = () => {
  const {
    issues,
    projects,
    activeProjectId,
    users,
    navigateTo,
    bulkEstimate,
    updateIssue,
    addToast,
    hasPermission,
    authRole,
  } = useUI();

  const activeProject = projects.find((p) => p.id === activeProjectId);

  // Filter project user stories and bugs
  const projectStories = useMemo(() => {
    return issues.filter(
      (i) => i.projectId === activeProjectId && (i.type === 'STORY' || i.type === 'BUG')
    );
  }, [issues, activeProjectId]);

  const [filterMode, setFilterMode] = useState<'UNESTIMATED' | 'ALL'>('UNESTIMATED');
  const [viewMode, setViewMode] = useState<'POKER' | 'TABLE'>('POKER');
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [justEstimatedId, setJustEstimatedId] = useState<string | null>(null);

  // Table edit buffer
  const [tableEstimates, setTableEstimates] = useState<Record<string, number>>({});

  const filteredQueue = useMemo(() => {
    if (filterMode === 'UNESTIMATED') {
      return projectStories.filter((s) => !s.storyPoints || s.storyPoints === 0);
    }
    return projectStories;
  }, [projectStories, filterMode]);

  // Active Story in Poker Mode
  const activeStoryIndex = useMemo(() => {
    if (!selectedStoryId) return 0;
    const idx = filteredQueue.findIndex((s) => s.id === selectedStoryId);
    return idx >= 0 ? idx : 0;
  }, [filteredQueue, selectedStoryId]);

  const currentStory: Issue | undefined = filteredQueue[activeStoryIndex] || filteredQueue[0];

  const canEdit =
    hasPermission('EDIT_ISSUES') ||
    authRole === 'TENANT_ADMIN' ||
    authRole === 'SUPER_ADMIN';

  // Apply Estimate to Current Story
  const handleSelectEstimate = async (points: number) => {
    if (!currentStory || !canEdit) return;
    try {
      setJustEstimatedId(currentStory.id);
      await updateIssue(currentStory.id, { storyPoints: points });
      addToast(`Estimated ${currentStory.key} at ${points} story points`, 'success');

      // Auto-advance to next story in queue
      setTimeout(() => {
        setJustEstimatedId(null);
        if (activeStoryIndex < filteredQueue.length - 1) {
          setSelectedStoryId(filteredQueue[activeStoryIndex + 1].id);
        } else if (filteredQueue.length > 1) {
          setSelectedStoryId(filteredQueue[0].id);
        }
      }, 400);
    } catch {
      setJustEstimatedId(null);
    }
  };

  // Bulk save from table
  const handleSaveBulk = async () => {
    const estimatesToSave = Object.entries(tableEstimates).map(([issueId, storyPoints]) => ({
      issueId,
      storyPoints,
    }));

    if (estimatesToSave.length === 0) {
      addToast('No changes to save', 'info');
      return;
    }

    setIsSaving(true);
    try {
      await bulkEstimate(estimatesToSave);
      setTableEstimates({});
    } finally {
      setIsSaving(false);
    }
  };

  if (!activeProject) {
    return (
      <div className="p-8 text-center max-w-md mx-auto my-12 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-2xl shadow-2xs">
        <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center mx-auto mb-3">
          <Layers className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-zinc-900 dark:text-slate-100">No Project Assigned</h3>
        <p className="text-xs text-zinc-500 dark:text-slate-400 mt-1 mb-4 leading-relaxed">
          Please select or join an active project to access the Agile Estimation Room.
        </p>
      </div>
    );
  }

  const unestimatedCount = projectStories.filter((s) => !s.storyPoints || s.storyPoints === 0).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Agile Estimation Room: ${activeProject.name}`}
        subtitle="Azure DevOps-style Fibonacci sizing session for backlog User Stories and root Bugs."
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="w-4 h-4" />}
              onClick={() => navigateTo('backlog')}
            >
              Back to Backlog
            </Button>

            <div className="flex items-center bg-zinc-100 dark:bg-slate-800 p-0.5 rounded-lg border border-zinc-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setViewMode('POKER')}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  viewMode === 'POKER'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                    : 'text-zinc-600 dark:text-slate-400 hover:text-zinc-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Planning Deck
              </button>
              <button
                type="button"
                onClick={() => setViewMode('TABLE')}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  viewMode === 'TABLE'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                    : 'text-zinc-600 dark:text-slate-400 hover:text-zinc-900'
                }`}
              >
                <Table className="w-3.5 h-3.5" />
                Spreadsheet Mode
              </button>
            </div>
          </div>
        }
      />

      <div className="px-4 sm:px-6 pb-12 space-y-6">
        {/* Status & Filter Pill Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 p-3 rounded-xl shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-700 dark:text-slate-300">Queue Filter:</span>
            <button
              type="button"
              onClick={() => setFilterMode('UNESTIMATED')}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                filterMode === 'UNESTIMATED'
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                  : 'bg-zinc-50 dark:bg-slate-800/60 text-zinc-600 dark:text-slate-400 hover:bg-zinc-100'
              }`}
            >
              Needs Estimation ({unestimatedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('ALL')}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                filterMode === 'ALL'
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                  : 'bg-zinc-50 dark:bg-slate-800/60 text-zinc-600 dark:text-slate-400 hover:bg-zinc-100'
              }`}
            >
              All User Stories ({projectStories.length})
            </button>
          </div>

          <div className="text-xs text-zinc-500 dark:text-slate-400">
            {filteredQueue.length === 0
              ? 'No items in this queue'
              : `Story ${activeStoryIndex + 1} of ${filteredQueue.length}`}
          </div>
        </div>

        {/* ─── POKER PLANNING DECK MODE ─── */}
        {viewMode === 'POKER' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Queue Panel */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-2xl p-4 shadow-2xs flex flex-col h-[580px]">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-slate-800 text-xs font-bold text-zinc-800 dark:text-slate-200 uppercase tracking-wider">
                <span>Estimation Queue ({filteredQueue.length})</span>
                <span className="text-[10px] text-zinc-400 font-normal">Click to focus</span>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-slate-800/60 pr-1 mt-2 space-y-1">
                {filteredQueue.length === 0 ? (
                  <div className="py-16 text-center text-xs text-zinc-400 italic">
                    All User Stories in this queue have been estimated!
                  </div>
                ) : (
                  filteredQueue.map((story, idx) => {
                    const isSelected = story.id === currentStory?.id;
                    const assignee = users.find((u) => u.id === story.assigneeId);
                    const parentFeature = issues.find((i) => i.id === story.parentId);

                    return (
                      <div
                        key={story.id}
                        onClick={() => setSelectedStoryId(story.id)}
                        className={`p-3 rounded-xl cursor-pointer transition-all border ${
                          isSelected
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800 shadow-xs'
                            : 'bg-white dark:bg-slate-900 border-transparent hover:bg-zinc-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                              #{idx + 1}
                            </span>
                            <IssueTypeIcon type={story.type} size="xs" />
                            <span className="font-mono text-xs font-semibold text-zinc-700 dark:text-slate-300">
                              {story.key}
                            </span>
                          </div>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                              story.storyPoints
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200'
                                : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200'
                            }`}
                          >
                            {story.storyPoints ? `${story.storyPoints} pts` : 'Unsized'}
                          </span>
                        </div>

                        <div className="text-xs font-medium text-zinc-900 dark:text-slate-100 truncate mt-1.5">
                          {story.title}
                        </div>

                        {parentFeature && (
                          <div className="text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1 truncate">
                            <Trophy className="w-2.5 h-2.5 shrink-0" />
                            <span className="truncate">Feature: {parentFeature.title}</span>
                          </div>
                        )}

                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-100 dark:border-slate-800/60 text-[10px] text-zinc-400">
                          <PriorityBadge priority={story.priority} size="xs" />
                          <UserAvatar user={assignee} size="xs" />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Center Story Detail & Fibonacci Card Deck */}
            <div className="lg:col-span-8 space-y-6">
              {currentStory ? (
                <>
                  {/* Active Story Card */}
                  <div
                    className={`bg-white dark:bg-slate-900 border rounded-2xl p-6 shadow-2xs space-y-4 transition-all ${
                      justEstimatedId === currentStory.id
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'border-zinc-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-slate-800">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <IssueTypeIcon type={currentStory.type} size="md" />
                        <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">
                          {currentStory.key}
                        </span>
                        {/* Parent Feature Pill */}
                        {(() => {
                          const parentFeat = issues.find((i) => i.id === currentStory.parentId);
                          if (!parentFeat) return null;
                          return (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800/60">
                              <Trophy className="w-3 h-3" />
                              {parentFeat.key}: {parentFeat.title}
                            </span>
                          );
                        })()}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-500">Current Points:</span>
                        <span className="text-sm font-bold font-mono px-3 py-0.5 bg-zinc-100 dark:bg-slate-800 text-zinc-800 dark:text-slate-100 rounded-lg border border-zinc-200 dark:border-slate-700">
                          {currentStory.storyPoints ? `${currentStory.storyPoints} pts` : 'Not Estimated'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-slate-100">
                        {currentStory.title}
                      </h2>
                      <div className="text-xs text-zinc-600 dark:text-slate-300 mt-2 whitespace-pre-wrap leading-relaxed bg-zinc-50 dark:bg-slate-950/50 p-3.5 rounded-xl border border-zinc-100 dark:border-slate-800">
                        {currentStory.description || 'No description or acceptance criteria provided for this story.'}
                      </div>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-slate-800">
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<ChevronLeft className="w-4 h-4" />}
                        disabled={activeStoryIndex === 0}
                        onClick={() => setSelectedStoryId(filteredQueue[activeStoryIndex - 1]?.id)}
                      >
                        Previous Story
                      </Button>

                      <Button
                        variant="secondary"
                        size="sm"
                        rightIcon={<ChevronRight className="w-4 h-4" />}
                        disabled={activeStoryIndex >= filteredQueue.length - 1}
                        onClick={() => setSelectedStoryId(filteredQueue[activeStoryIndex + 1]?.id)}
                      >
                        Skip to Next
                      </Button>
                    </div>
                  </div>

                  {/* ─── FIBONACCI POKER DECK ─── */}
                  <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-zinc-900 dark:text-slate-100 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-indigo-500" />
                        Select Fibonacci Story Points
                      </h3>
                      <span className="text-[11px] text-zinc-400">1-click to size and advance</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
                      {FIBONACCI_CARDS.map((card) => {
                        const isCurrentValue = currentStory.storyPoints === card.value;
                        return (
                          <button
                            key={card.value}
                            type="button"
                            disabled={!canEdit}
                            onClick={() => handleSelectEstimate(card.value)}
                            title={card.description}
                            className={`group flex flex-col items-center justify-between p-3.5 rounded-xl border-2 transition-all cursor-pointer h-28 ${
                              isCurrentValue
                                ? 'bg-indigo-600 text-white border-indigo-700 shadow-md scale-105'
                                : 'bg-zinc-50 dark:bg-slate-800/80 hover:bg-indigo-50/80 dark:hover:bg-indigo-950/40 border-zinc-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 text-zinc-900 dark:text-slate-100'
                            }`}
                          >
                            <span className="text-[10px] font-semibold opacity-70">Points</span>
                            <span
                              className={`text-2xl font-black font-mono transition-transform group-hover:scale-110 ${
                                isCurrentValue ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'
                              }`}
                            >
                              {card.label}
                            </span>
                            <span className="text-[9px] text-center line-clamp-1 opacity-75">
                              {card.description.split('/')[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-24 text-center bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                  <h3 className="text-base font-bold text-zinc-900 dark:text-slate-100">
                    All Stories Estimated!
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-slate-400 max-w-sm mx-auto">
                    Every user story in this project has been sized. You can now plan your iteration sprint commitments.
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigateTo('sprints')}
                  >
                    Go to Sprint Planning
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ─── BULK SPREADSHEET MODE ─── */}
        {viewMode === 'TABLE' && (
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-slate-100">
                  Bulk Story Point Sizing Table
                </h3>
                <p className="text-xs text-zinc-500 dark:text-slate-400 mt-0.5">
                  Directly edit points across all backlog deliverables and apply in a single transaction.
                </p>
              </div>

              {canEdit && (
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Save className="w-4 h-4" />}
                  isLoading={isSaving}
                  disabled={Object.keys(tableEstimates).length === 0}
                  onClick={handleSaveBulk}
                >
                  Save All Changes ({Object.keys(tableEstimates).length})
                </Button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-slate-800 text-zinc-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="py-2.5 px-3">Key</th>
                    <th className="py-2.5 px-3">Title</th>
                    <th className="py-2.5 px-3">Parent Feature</th>
                    <th className="py-2.5 px-3">Priority</th>
                    <th className="py-2.5 px-3">Assignee</th>
                    <th className="py-2.5 px-3 text-right">Story Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-slate-800/60">
                  {filteredQueue.map((story) => {
                    const assignee = users.find((u) => u.id === story.assigneeId);
                    const parentFeature = issues.find((i) => i.id === story.parentId);
                    const currentValue =
                      tableEstimates[story.id] !== undefined
                        ? tableEstimates[story.id]
                        : story.storyPoints || 0;

                    return (
                      <tr
                        key={story.id}
                        className="hover:bg-zinc-50/80 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="py-2.5 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {story.key}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-zinc-900 dark:text-slate-100 max-w-xs truncate">
                          {story.title}
                        </td>
                        <td className="py-2.5 px-3 text-zinc-600 dark:text-slate-400">
                          {parentFeature ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                              <Trophy className="w-3 h-3" />
                              {parentFeature.key}
                            </span>
                          ) : (
                            <span className="text-zinc-400 italic">None</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <PriorityBadge priority={story.priority} size="xs" />
                        </td>
                        <td className="py-2.5 px-3">
                          <UserAvatar user={assignee} size="xs" />
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <select
                            disabled={!canEdit}
                            value={currentValue}
                            onChange={(e) => {
                              const pts = Number(e.target.value);
                              setTableEstimates((prev) => ({
                                ...prev,
                                [story.id]: pts,
                              }));
                            }}
                            className="px-2 py-1 text-xs font-mono font-bold rounded bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 text-zinc-800 dark:text-slate-100 focus:outline-none cursor-pointer"
                          >
                            <option value="0">0 pts (Unsized)</option>
                            <option value="1">1 pt</option>
                            <option value="2">2 pts</option>
                            <option value="3">3 pts</option>
                            <option value="5">5 pts</option>
                            <option value="8">8 pts</option>
                            <option value="13">13 pts</option>
                            <option value="21">21 pts</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

