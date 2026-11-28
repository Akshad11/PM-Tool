import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { Drawer } from '../common/Drawer';
import { Button } from '../common/Button';
import { Dropdown } from '../common/Dropdown';
import { IssueTypeIcon } from '../common/IssueTypeIcon';
import { PriorityBadge } from '../common/PriorityBadge';
import { StatusBadge } from '../common/StatusBadge';
import { UserAvatar } from '../common/UserAvatar';
import { IssueStatus, Priority, IssueType, SubtaskStatus, SubtaskActivityType } from '@/types';
import {
  Calendar,
  CheckSquare,
  MessageSquare,
  History,
  Paperclip,
  Trash2,
  Send,
  Plus,
  X,
  ExternalLink,
  Layers,
  Clock,
  UserCheck,
  CheckCircle2,
  Code2,
  Terminal,
  Palette,
  FileText,
  Check,
  ChevronDown,
  Sparkles,
  AlertCircle,
  TrendingUp,
  Trophy,
} from 'lucide-react';

export const IssueDetailDrawer: React.FC = () => {
  const {
    selectedIssueId,
    setSelectedIssueId,
    issues,
    createIssue,
    updateIssue,
    deleteIssue,
    users,
    projects,
    sprints,
    epics,
    currentUser,
    addCommentToIssue,
    toggleSubtask,
    addSubtask,
    updateSubtask,
    deleteSubtask,
    navigateTo,
  } = useUI();

  const [activeTab, setActiveTab] = useState<'comments' | 'activity' | 'attachments'>('comments');
  const [commentInput, setCommentInput] = useState('');
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newSubtaskActivity, setNewSubtaskActivity] = useState<string>('Development');
  const [newSubtaskAssigneeId, setNewSubtaskAssigneeId] = useState<string>('');
  const [newSubtaskEstHours, setNewSubtaskEstHours] = useState<string>('2');
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);
  const [newLabelInput, setNewLabelInput] = useState('');
  const [showAddLabel, setShowAddLabel] = useState(false);

  // Child Story state for Feature work items
  const [isAddingChildStory, setIsAddingChildStory] = useState(false);
  const [newStoryTitle, setNewStoryTitle] = useState('');
  const [newStoryPoints, setNewStoryPoints] = useState<number>(3);
  const [newStoryAssigneeId, setNewStoryAssigneeId] = useState<string>('');
  const [isSavingStory, setIsSavingStory] = useState(false);

  const issue = issues.find((i) => i.id === selectedIssueId);

  if (!issue) return null;

  const project = projects.find((p) => p.id === issue.projectId);
  const assignee = users.find((u) => u.id === issue.assigneeId);
  const reporter = users.find((u) => u.id === issue.reporterId);
  const currentSprint = sprints.find((s) => s.id === issue.sprintId);
  const currentEpic = epics.find((e) => e.id === issue.epicId);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    addCommentToIssue(issue.id, commentInput);
    setCommentInput('');
  };

  const handleAddSubtaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    addSubtask(issue.id, {
      title: newSubtaskTitle.trim(),
      status: 'TODO',
      activityType: newSubtaskActivity || 'Development',
      estimatedHours: newSubtaskEstHours ? parseFloat(newSubtaskEstHours) : 2,
      remainingHours: newSubtaskEstHours ? parseFloat(newSubtaskEstHours) : 2,
      assigneeId: newSubtaskAssigneeId || currentUser.id,
    });
    setNewSubtaskTitle('');
    setIsAddingSubtask(false);
  };

  const handleAddChildStorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoryTitle.trim()) return;
    setIsSavingStory(true);
    try {
      await createIssue({
        projectId: issue.projectId,
        parentId: issue.id,
        title: newStoryTitle.trim(),
        type: 'STORY',
        status: 'TODO',
        priority: 'MEDIUM',
        storyPoints: newStoryPoints,
        assigneeId: newStoryAssigneeId || currentUser.id,
      });
      setNewStoryTitle('');
    } finally {
      setIsSavingStory(false);
    }
  };

  const handleAddLabel = () => {
    if (!newLabelInput.trim()) return;
    const clean = newLabelInput.trim().toLowerCase();
    if (!issue.labels.includes(clean)) {
      updateIssue(issue.id, { labels: [...issue.labels, clean] });
    }
    setNewLabelInput('');
    setShowAddLabel(false);
  };

  const handleRemoveLabel = (label: string) => {
    updateIssue(issue.id, { labels: issue.labels.filter((l) => l !== label) });
  };

  const statusOptions: { value: IssueStatus; label: string; icon: React.ReactNode }[] = [
    { value: 'BACKLOG', label: 'Backlog', icon: <StatusBadge status="BACKLOG" size="xs" /> },
    { value: 'TODO', label: 'Todo', icon: <StatusBadge status="TODO" size="xs" /> },
    { value: 'IN_PROGRESS', label: 'In Progress', icon: <StatusBadge status="IN_PROGRESS" size="xs" /> },
    { value: 'IN_REVIEW', label: 'In Review', icon: <StatusBadge status="IN_REVIEW" size="xs" /> },
    { value: 'DONE', label: 'Done', icon: <StatusBadge status="DONE" size="xs" /> },
    { value: 'CANCELLED', label: 'Cancelled', icon: <StatusBadge status="CANCELLED" size="xs" /> },
  ];

  const priorityOptions: { value: Priority; label: string; icon: React.ReactNode }[] = [
    { value: 'URGENT', label: 'Urgent', icon: <PriorityBadge priority="URGENT" size="xs" /> },
    { value: 'HIGH', label: 'High', icon: <PriorityBadge priority="HIGH" size="xs" /> },
    { value: 'MEDIUM', label: 'Medium', icon: <PriorityBadge priority="MEDIUM" size="xs" /> },
    { value: 'LOW', label: 'Low', icon: <PriorityBadge priority="LOW" size="xs" /> },
    { value: 'NONE', label: 'None', icon: <PriorityBadge priority="NONE" size="xs" /> },
  ];

  const typeOptions: { value: IssueType; label: string; icon: React.ReactNode }[] = [
    { value: 'FEATURE', label: 'Feature', icon: <IssueTypeIcon type="FEATURE" size="xs" /> },
    { value: 'STORY', label: 'Story', icon: <IssueTypeIcon type="STORY" size="xs" /> },
    { value: 'TASK', label: 'Task', icon: <IssueTypeIcon type="TASK" size="xs" /> },
    { value: 'BUG', label: 'Bug', icon: <IssueTypeIcon type="BUG" size="xs" /> },
    { value: 'EPIC', label: 'Epic', icon: <IssueTypeIcon type="EPIC" size="xs" /> },
  ];

  const userOptions = [
    { value: 'unassigned', label: 'Unassigned', icon: <UserAvatar size="xs" name="Unassigned" /> },
    ...users.map((u) => ({
      value: u.id,
      label: u.name,
      sublabel: u.role,
      icon: <UserAvatar user={u} size="xs" />,
    })),
  ];

  const sprintOptions = [
    { value: 'none', label: 'No Sprint (Backlog)' },
    ...sprints
      .filter((s) => s.projectId === issue.projectId)
      .map((s) => ({
        value: s.id,
        label: `${s.name} (${s.status})`,
      })),
  ];

  return (
    <Drawer
      isOpen={Boolean(selectedIssueId)}
      onClose={() => setSelectedIssueId(null)}
      width="2xl"
      title={
        <div className="flex items-center gap-2">
          <Dropdown
            value={issue.type}
            onChange={(val) => updateIssue(issue.id, { type: val as IssueType })}
            items={typeOptions}
            trigger={
              <button
                type="button"
                className="flex items-center gap-1.5 px-1.5 py-0.5 rounded hover:bg-zinc-100 dark:hover:bg-slate-800 transition-colors"
              >
                <IssueTypeIcon type={issue.type} size="sm" />
                <span className="font-mono text-xs font-semibold text-zinc-800 dark:text-zinc-200">{issue.key}</span>
              </button>
            }
          />
          <span className="text-zinc-300 dark:text-zinc-600">/</span>
          <button
            onClick={() => {
              setSelectedIssueId(null);
              navigateTo('project-overview', issue.projectId);
            }}
            className="text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors truncate max-w-[150px]"
          >
            {project?.name || 'Project'}
          </button>
        </div>
      }
      footer={
        <div className="w-full flex items-center justify-between">
          <div className="text-[11px] text-zinc-400 dark:text-slate-500">
            Created {new Date(issue.createdAt).toLocaleDateString()} by {reporter?.name || 'User'}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="destructive"
              size="xs"
              onClick={() => deleteIssue(issue.id)}
              leftIcon={<Trash2 className="w-3 h-3" />}
            >
              Delete
            </Button>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => setSelectedIssueId(null)}
            >
              Done
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-6 text-xs">
        {/* Title Inline Edit */}
        <div>
          <input
            type="text"
            value={issue.title}
            onChange={(e) => updateIssue(issue.id, { title: e.target.value })}
            className="w-full text-base font-semibold text-zinc-900 dark:text-white border-b border-transparent hover:border-zinc-200 dark:hover:border-slate-700 focus:border-zinc-400 dark:focus:border-slate-500 focus:outline-none py-1 transition-colors bg-transparent"
            placeholder="Issue title..."
          />
        </div>

        {/* Quick Context Bar / Properties Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-zinc-50/70 dark:bg-slate-800/50 border border-zinc-200 dark:border-slate-800 rounded-[6px]">
          {/* Status */}
          <div>
            <label className="text-[10px] font-medium text-zinc-400 dark:text-slate-400 uppercase tracking-wider block mb-1">
              Status
            </label>
            <Dropdown
              value={issue.status}
              onChange={(val) => updateIssue(issue.id, { status: val as IssueStatus })}
              items={statusOptions}
              trigger={
                <button
                  type="button"
                  className="w-full flex items-center justify-between px-2 py-1 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded hover:border-zinc-300 dark:hover:border-slate-600 text-xs shadow-2xs"
                >
                  <StatusBadge status={issue.status} size="xs" />
                </button>
              }
            />
          </div>

          {/* Priority */}
          <div>
            <label className="text-[10px] font-medium text-zinc-400 dark:text-slate-400 uppercase tracking-wider block mb-1">
              Priority
            </label>
            <Dropdown
              value={issue.priority}
              onChange={(val) => updateIssue(issue.id, { priority: val as Priority })}
              items={priorityOptions}
              trigger={
                <button
                  type="button"
                  className="w-full flex items-center justify-between px-2 py-1 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded hover:border-zinc-300 dark:hover:border-slate-600 text-xs shadow-2xs"
                >
                  <PriorityBadge priority={issue.priority} size="xs" />
                </button>
              }
            />
          </div>

          {/* Assignee */}
          <div>
            <label className="text-[10px] font-medium text-zinc-400 dark:text-slate-400 uppercase tracking-wider block mb-1">
              Assignee
            </label>
            <Dropdown
              value={issue.assigneeId || 'unassigned'}
              onChange={(val) => updateIssue(issue.id, { assigneeId: val === 'unassigned' ? null : val })}
              items={userOptions}
              searchable
              trigger={
                <button
                  type="button"
                  className="w-full flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded hover:border-zinc-300 dark:hover:border-slate-600 text-xs shadow-2xs truncate"
                >
                  <UserAvatar user={assignee} size="xs" />
                  <span className="truncate text-zinc-800 dark:text-slate-200 text-[11px] font-medium">
                    {assignee ? assignee.name.split(' ')[0] : 'Unassigned'}
                  </span>
                </button>
              }
            />
          </div>

          {/* Story Points */}
          <div>
            <label className="text-[10px] font-medium text-zinc-400 dark:text-slate-400 uppercase tracking-wider block mb-1">
              Story Points
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="0"
                max="100"
                value={issue.storyPoints ?? ''}
                onChange={(e) =>
                  updateIssue(issue.id, {
                    storyPoints: e.target.value ? parseInt(e.target.value, 10) : undefined,
                  })
                }
                className="w-full h-7 px-2 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded text-xs font-mono font-medium text-zinc-800 dark:text-slate-100 focus:outline-none focus:border-zinc-400 dark:focus:border-slate-500 text-center shadow-2xs"
                placeholder="Pts"
              />
            </div>
          </div>
        </div>

        {/* Secondary Metadata Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-zinc-100 dark:border-slate-800">
          <div>
            <label className="text-[11px] font-medium text-zinc-500 dark:text-slate-400 block mb-1">Sprint</label>
            <Dropdown
              value={issue.sprintId || 'none'}
              onChange={(val) => updateIssue(issue.id, { sprintId: val === 'none' ? null : val })}
              items={sprintOptions}
              trigger={
                <button
                  type="button"
                  className="w-full text-left px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded hover:border-zinc-300 dark:hover:border-slate-600 text-xs text-zinc-800 dark:text-slate-200 flex items-center justify-between"
                >
                  <span className="truncate">{currentSprint ? currentSprint.name : 'Backlog'}</span>
                </button>
              }
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-zinc-500 dark:text-slate-400 block mb-1">Due Date</label>
            <div className="relative flex items-center">
              <input
                type="date"
                value={issue.dueDate || ''}
                onChange={(e) => updateIssue(issue.id, { dueDate: e.target.value || undefined })}
                className="w-full h-8 px-2.5 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded text-xs text-zinc-800 dark:text-slate-100 focus:outline-none focus:border-zinc-400 dark:focus:border-slate-500"
              />
            </div>
          </div>
        </div>

        {/* Parent Work Item in Azure DevOps Hierarchy */}
        {issue.type !== 'FEATURE' ? (
          <div>
            <label className="text-[11px] font-medium text-zinc-500 dark:text-slate-400 block mb-1">
              Parent Work Item
            </label>
            <select
              value={issue.parentId || ''}
              onChange={(e) => updateIssue(issue.id, { parentId: e.target.value || null })}
              className="w-full h-8 px-2.5 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded text-xs text-zinc-800 dark:text-slate-100 focus:outline-none"
            >
              <option value="">No Parent (Standalone Item)</option>
              {issues
                .filter(
                  (p) =>
                    p.projectId === issue.projectId &&
                    p.id !== issue.id &&
                    (issue.type === 'TASK' ? ['STORY', 'BUG'].includes(p.type) : ['FEATURE', 'EPIC'].includes(p.type))
                )
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.type}] {p.key}: {p.title}
                  </option>
                ))}
            </select>
          </div>
        ) : (
          <div>
            <label className="text-[11px] font-medium text-zinc-500 dark:text-slate-400 block mb-1">
              Parent Epic
            </label>
            <select
              value={issue.parentId || ''}
              onChange={(e) => updateIssue(issue.id, { parentId: e.target.value || null })}
              className="w-full h-8 px-2.5 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded text-xs text-zinc-800 dark:text-slate-100 focus:outline-none"
            >
              <option value="">No Parent Epic</option>
              {issues
                .filter(
                  (p) =>
                    p.projectId === issue.projectId &&
                    p.id !== issue.id &&
                    p.type === 'EPIC'
                )
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.type}] {p.key}: {p.title}
                  </option>
                ))}
            </select>
          </div>
        )}


        {/* Labels Tag Manager */}
        <div>
          <label className="text-[11px] font-medium text-zinc-500 dark:text-slate-400 block mb-1.5">Labels</label>
          <div className="flex flex-wrap items-center gap-1.5">
            {issue.labels.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-100 dark:bg-slate-800 text-zinc-700 dark:text-slate-200 border border-zinc-200 dark:border-slate-700 text-xs font-mono"
              >
                #{label}
                <button
                  onClick={() => handleRemoveLabel(label)}
                  className="text-zinc-400 hover:text-zinc-700 dark:hover:text-slate-200"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {showAddLabel ? (
              <div className="inline-flex items-center gap-1">
                <input
                  type="text"
                  placeholder="tag..."
                  value={newLabelInput}
                  onChange={(e) => setNewLabelInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddLabel()}
                  className="h-6 w-20 px-1.5 text-xs bg-white dark:bg-slate-800 border border-zinc-300 dark:border-slate-600 rounded focus:outline-none focus:border-zinc-500 dark:focus:border-slate-400 text-zinc-900 dark:text-white font-mono"
                  autoFocus
                />
                <Button variant="primary" size="xs" onClick={handleAddLabel}>
                  Add
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setShowAddLabel(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <button
                onClick={() => setShowAddLabel(true)}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-xs text-zinc-500 dark:text-slate-400 hover:text-zinc-800 dark:hover:text-slate-200 border border-dashed border-zinc-300 dark:border-slate-700 rounded hover:border-zinc-400 dark:hover:border-slate-600 transition-colors"
              >
                <Plus className="w-3 h-3" /> Add Label
              </button>
            )}
          </div>
        </div>

        {/* Description Section */}
        <div>
          <label className="text-[11px] font-medium text-zinc-500 dark:text-slate-400 block mb-1.5">Description</label>
          <textarea
            rows={5}
            value={issue.description}
            onChange={(e) => updateIssue(issue.id, { description: e.target.value })}
            placeholder="Add detailed acceptance criteria, logs, or context..."
            className="w-full p-2.5 text-xs text-zinc-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-[5px] focus:outline-none focus:border-zinc-400 dark:focus:border-slate-500 leading-relaxed font-sans"
          />
        </div>

        {/* Child User Stories (for FEATURE work items) */}
        {issue.type === 'FEATURE' && (() => {
          const childStories = issues.filter(
            (i) => i.parentId === issue.id && (i.type === 'STORY' || i.type === 'BUG' || i.type === 'TASK')
          );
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
                : 0;

          return (
            <div className="border border-zinc-200 dark:border-slate-800 rounded-[8px] p-4 bg-zinc-50/70 dark:bg-slate-800/50 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
                    <Trophy className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-zinc-900 dark:text-white">
                      User Stories & Requirements ({childStories.length})
                    </span>
                    <span className="ml-2 text-[11px] font-semibold text-zinc-500 dark:text-slate-400">
                      {completedStories.length} of {childStories.length} completed ({percent}%)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-zinc-500 dark:text-slate-400 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 px-2 py-0.5 rounded-full">
                    {completedPts}/{totalPts} pts
                  </span>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => setIsAddingChildStory(!isAddingChildStory)}
                    leftIcon={<Plus className="w-3 h-3" />}
                  >
                    {isAddingChildStory ? 'Close' : 'Add Story'}
                  </Button>
                </div>
              </div>

              {/* Progress Roll-up Bar */}
              {childStories.length > 0 && (
                <div className="w-full bg-zinc-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${percent === 100 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              )}

              {/* Inline Fast-Add Story Form */}
              {isAddingChildStory && (
                <form
                  onSubmit={handleAddChildStorySubmit}
                  className="p-3 bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800/80 rounded-lg space-y-2 shadow-xs"
                >
                  <input
                    type="text"
                    placeholder="Enter user story title... (e.g. As a user, I can reset my password)"
                    value={newStoryTitle}
                    onChange={(e) => setNewStoryTitle(e.target.value)}
                    className="w-full h-8 px-3 text-xs bg-zinc-50 dark:bg-slate-900 border border-zinc-300 dark:border-slate-700 rounded-md focus:outline-none focus:border-amber-500 text-zinc-900 dark:text-white"
                    autoFocus
                  />
                  <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] text-zinc-500 dark:text-slate-400 font-medium">Points:</span>
                        <input
                          type="number"
                          min="1"
                          max="100"
                          value={newStoryPoints}
                          onChange={(e) => setNewStoryPoints(parseInt(e.target.value, 10) || 3)}
                          className="w-14 h-7 px-2 text-[11px] bg-zinc-50 dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded text-center focus:outline-none text-zinc-900 dark:text-slate-100 font-mono"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] text-zinc-500 dark:text-slate-400 font-medium">Assignee:</span>
                        <select
                          value={newStoryAssigneeId}
                          onChange={(e) => setNewStoryAssigneeId(e.target.value)}
                          className="h-7 px-2 text-[11px] bg-zinc-50 dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded focus:outline-none cursor-pointer text-zinc-900 dark:text-slate-100"
                        >
                          <option value="">Unassigned</option>
                          {users.map((u) => (
                            <option key={u.id} value={u.id}>{u.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="xs"
                        onClick={() => setIsAddingChildStory(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="xs"
                        isLoading={isSavingStory}
                      >
                        Add Story
                      </Button>
                    </div>
                  </div>
                </form>
              )}

              {/* Story list */}
              {childStories.length === 0 && !isAddingChildStory && (
                <div className="text-center py-4 border border-dashed border-zinc-200 dark:border-slate-800 rounded-lg bg-white/50 dark:bg-slate-800/30 text-zinc-400 dark:text-slate-500 text-xs">
                  No User Stories linked yet. Click "Add Story" to decompose this feature.
                </div>
              )}

              <div className="space-y-1.5">
                {childStories.map((story) => {
                  const storyAssignee = users.find((u) => u.id === story.assigneeId);
                  const isDone = story.status === 'DONE' || story.status === 'COMPLETED';

                  return (
                    <div
                      key={story.id}
                      className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-zinc-200/90 dark:border-slate-700/80 shadow-2xs hover:border-zinc-300 dark:hover:border-slate-600 flex items-center justify-between gap-2 transition-all"
                    >
                      <div
                        className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
                        onClick={() => setSelectedIssueId(story.id)}
                      >
                        <IssueTypeIcon type={story.type} size="xs" />
                        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          {story.key}
                        </span>
                        <span className={`text-xs font-medium text-zinc-800 dark:text-slate-200 truncate ${isDone ? 'line-through text-zinc-400 dark:text-slate-500' : ''}`}>
                          {story.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-slate-700 text-zinc-600 dark:text-slate-300">
                          {story.storyPoints || 0} pts
                        </span>
                        <select
                          value={story.status}
                          onChange={(e) => updateIssue(story.id, { status: e.target.value as IssueStatus })}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-50 dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 text-zinc-800 dark:text-slate-200 font-medium focus:outline-none cursor-pointer"
                        >
                          <option value="TODO">To Do</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="IN_REVIEW">In Review</option>
                          <option value="DONE">Done</option>
                        </select>
                        <UserAvatar user={storyAssignee} size="xs" />
                        <button
                          type="button"
                          onClick={() => updateIssue(story.id, { parentId: null })}
                          className="p-1 text-zinc-400 hover:text-rose-500 rounded cursor-pointer"
                          title="Unlink from this feature"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Azure DevOps-Style Child Work Items / Sub-tasks (for non-FEATURE items) */}
        {issue.type !== 'FEATURE' && (
        <div className="border border-zinc-200 dark:border-slate-800 rounded-[8px] p-4 bg-zinc-50/70 dark:bg-slate-800/50 space-y-3">
          {/* Section Header & Rollup Metrics */}
          {(() => {
            const totalSubtasks = issue.subtasks.length;
            const completedCount = issue.subtasks.filter(
              (s) => s.completed || s.status === 'DONE'
            ).length;
            const percentComplete = totalSubtasks > 0 ? Math.round((completedCount / totalSubtasks) * 100) : 0;
            const totalEstimated = issue.subtasks.reduce(
              (sum, s) => sum + (Number(s.estimatedHours) || 0),
              0
            );
            const totalRemaining = issue.subtasks.reduce(
              (sum, s) => (s.status === 'DONE' ? sum : sum + (Number(s.remainingHours ?? s.estimatedHours) || 0)),
              0
            );
            const allCompleted = totalSubtasks > 0 && completedCount === totalSubtasks;

            return (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                      <CheckSquare className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-zinc-900 dark:text-white">Child Work Items & Sub-tasks</span>
                      <span className="ml-2 text-[11px] font-semibold text-zinc-500 dark:text-slate-400">
                        {completedCount} of {totalSubtasks} completed ({percentComplete}%)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {totalEstimated > 0 && (
                      <span className="text-[11px] font-medium text-zinc-500 dark:text-slate-400 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Clock className="w-3 h-3 text-zinc-400 dark:text-slate-500" />
                        {totalRemaining}h rem / {totalEstimated}h total
                      </span>
                    )}
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => setIsAddingSubtask(!isAddingSubtask)}
                      leftIcon={<Plus className="w-3 h-3" />}
                    >
                      {isAddingSubtask ? 'Close' : 'Add Child'}
                    </Button>
                  </div>
                </div>

                {/* Progress Roll-up Bar */}
                {totalSubtasks > 0 && (
                  <div className="w-full bg-zinc-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${percentComplete === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                        }`}
                      style={{ width: `${percentComplete}%` }}
                    />
                  </div>
                )}

                {/* Auto-transition prompt if all subtasks done */}
                {allCompleted && issue.status !== 'DONE' && (
                  <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center justify-between text-xs text-emerald-900 dark:text-emerald-200 animate-in fade-in duration-200">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>All child work items completed! Transition parent story to <strong>Done</strong>?</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateIssue(issue.id, { status: 'DONE' })}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] rounded transition-colors cursor-pointer shadow-xs"
                    >
                      Mark Story Done
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Subtasks Item List */}
          <div className="space-y-2 pt-1">
            {issue.subtasks.map((st, idx) => {
              const subAssignee = users.find((u) => u.id === st.assigneeId);
              const isDone = st.completed || st.status === 'DONE';
              const currentStatus = st.status || (st.completed ? 'DONE' : 'TODO');
              const activity = st.activityType || 'Development';

              // Activity color mapping
              const activityStyles: Record<string, string> = {
                Development: 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
                DevOps: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
                Testing: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
                Design: 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
                Documentation: 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800',
              };

              const statusStyles: Record<string, string> = {
                TODO: 'bg-zinc-100 dark:bg-slate-800 text-zinc-700 dark:text-slate-300 border-zinc-200 dark:border-slate-700',
                IN_PROGRESS: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-800 font-semibold',
                IN_REVIEW: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800 font-semibold',
                DONE: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 font-semibold',
                BLOCKED: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800 font-semibold',
              };

              return (
                <div
                  key={st.id || idx}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg border transition-all ${isDone
                      ? 'bg-zinc-100/60 dark:bg-slate-800/40 border-zinc-200 dark:border-slate-800/80 opacity-75'
                      : 'bg-white dark:bg-slate-800 border-zinc-200/90 dark:border-slate-700/80 shadow-xs hover:border-zinc-300 dark:hover:border-slate-600'
                    }`}
                >
                  {/* Left: Checkbox + Title */}
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => toggleSubtask(issue.id, st.id)}
                      className={`w-4 h-4 rounded border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${isDone
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-zinc-300 dark:border-slate-600 bg-white dark:bg-slate-700 hover:border-zinc-400 dark:hover:border-slate-500'
                        }`}
                    >
                      {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <span
                        className={`text-xs font-medium block truncate ${isDone ? 'line-through text-zinc-400 dark:text-slate-500' : 'text-zinc-900 dark:text-slate-100'
                          }`}
                      >
                        {st.title}
                      </span>
                    </div>
                  </div>

                  {/* Right: Metadata Pills (Status, Activity, Assignee, Hours, Delete) */}
                  <div className="flex items-center gap-2 shrink-0 pl-6 sm:pl-0 flex-wrap">
                    {/* Status Picker */}
                    <select
                      value={currentStatus}
                      onChange={(e) =>
                        updateSubtask(issue.id, st.id, {
                          status: e.target.value as SubtaskStatus,
                        })
                      }
                      className={`text-[10px] px-2 py-0.5 rounded border focus:outline-none cursor-pointer ${statusStyles[currentStatus] || 'bg-zinc-100 dark:bg-slate-800 text-zinc-700 dark:text-slate-300 border-zinc-200 dark:border-slate-700'
                        }`}
                    >
                      <option value="TODO" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">To Do</option>
                      <option value="IN_PROGRESS" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">In Progress</option>
                      <option value="IN_REVIEW" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">In Review</option>
                      <option value="DONE" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">Done</option>
                      <option value="BLOCKED" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">Blocked</option>
                    </select>

                    {/* Activity Pill */}
                    <select
                      value={activity}
                      onChange={(e) =>
                        updateSubtask(issue.id, st.id, {
                          activityType: e.target.value as SubtaskActivityType,
                        })
                      }
                      className={`text-[10px] px-2 py-0.5 rounded border focus:outline-none cursor-pointer font-medium ${activityStyles[activity] || 'bg-zinc-50 dark:bg-slate-800 text-zinc-600 dark:text-slate-300 border-zinc-200 dark:border-slate-700'
                        }`}
                    >
                      <option value="Development" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">Dev</option>
                      <option value="DevOps" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">DevOps</option>
                      <option value="Testing" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">QA/Test</option>
                      <option value="Design" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">Design</option>
                      <option value="Documentation" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">Docs</option>
                    </select>

                    {/* Assignee Picker */}
                    <div className="flex items-center gap-1 bg-zinc-50 dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded px-1.5 py-0.5">
                      {subAssignee ? (
                        <div className="flex items-center gap-1">
                          <UserAvatar name={subAssignee.name} size="xs" />
                          <select
                            value={st.assigneeId || ''}
                            onChange={(e) =>
                              updateSubtask(issue.id, st.id, {
                                assigneeId: e.target.value || null,
                              })
                            }
                            className="text-[10px] text-zinc-700 dark:text-slate-300 bg-transparent border-0 p-0 focus:ring-0 cursor-pointer max-w-[70px] truncate"
                          >
                            <option value="" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">Unassigned</option>
                            {users.map((u) => (
                              <option key={u.id} value={u.id} className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">
                                {u.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            updateSubtask(issue.id, st.id, { assigneeId: currentUser.id })
                          }
                          className="text-[10px] text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium cursor-pointer"
                        >
                          + Assign me
                        </button>
                      )}
                    </div>

                    {/* Hours Indicator */}
                    {(st.estimatedHours !== undefined || st.remainingHours !== undefined) && (
                      <span className="text-[10px] text-zinc-500 dark:text-slate-400 font-mono">
                        {st.remainingHours ?? st.estimatedHours ?? 0}h
                      </span>
                    )}

                    {/* Delete Subtask */}
                    <button
                      type="button"
                      onClick={() => deleteSubtask(issue.id, st.id)}
                      className="text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 p-1 rounded transition-colors cursor-pointer"
                      title="Delete sub-task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {issue.subtasks.length === 0 && !isAddingSubtask && (
              <div className="text-center py-4 border border-dashed border-zinc-200 dark:border-slate-800 rounded-lg bg-white/50 dark:bg-slate-800/30 text-zinc-400 dark:text-slate-500 text-xs">
                No child work items yet. Decompose this story into actionable sub-tasks below.
              </div>
            )}

            {/* Inline Fast-Add Input */}
            {isAddingSubtask && (
              <form
                onSubmit={handleAddSubtaskSubmit}
                className="p-3 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800/80 rounded-lg space-y-2 shadow-xs animate-in fade-in duration-150"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Enter child task title... (press Enter to save)"
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    className="flex-1 h-8 px-3 text-xs bg-zinc-50 dark:bg-slate-900 border border-zinc-300 dark:border-slate-700 rounded-md focus:outline-none focus:border-blue-500 text-zinc-900 dark:text-white"
                    autoFocus
                  />
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                  <div className="flex items-center gap-2">
                    {/* Activity Type */}
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] text-zinc-500 dark:text-slate-400 font-medium">Activity:</span>
                      <select
                        value={newSubtaskActivity}
                        onChange={(e) => setNewSubtaskActivity(e.target.value)}
                        className="h-7 px-2 text-[11px] bg-zinc-50 dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded focus:outline-none cursor-pointer text-zinc-900 dark:text-slate-100"
                      >
                        <option value="Development" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">Development</option>
                        <option value="DevOps" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">DevOps</option>
                        <option value="Testing" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">Testing</option>
                        <option value="Design" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">Design</option>
                        <option value="Documentation" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">Documentation</option>
                      </select>
                    </div>

                    {/* Est Hours */}
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] text-zinc-500 dark:text-slate-400 font-medium">Est Hours:</span>
                      <input
                        type="number"
                        min="0.5"
                        step="0.5"
                        value={newSubtaskEstHours}
                        onChange={(e) => setNewSubtaskEstHours(e.target.value)}
                        className="w-14 h-7 px-2 text-[11px] bg-zinc-50 dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded text-center focus:outline-none text-zinc-900 dark:text-slate-100"
                      />
                    </div>

                    {/* Assignee */}
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] text-zinc-500 dark:text-slate-400 font-medium">Assignee:</span>
                      <select
                        value={newSubtaskAssigneeId}
                        onChange={(e) => setNewSubtaskAssigneeId(e.target.value)}
                        className="h-7 px-2 text-[11px] bg-zinc-50 dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded focus:outline-none cursor-pointer text-zinc-900 dark:text-slate-100"
                      >
                        <option value={currentUser.id} className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">Assign to me</option>
                        {users
                          .filter((u) => u.id !== currentUser.id)
                          .map((u) => (
                            <option key={u.id} value={u.id} className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">
                              {u.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="xs"
                      type="button"
                      onClick={() => setIsAddingSubtask(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="primary"
                      size="xs"
                      type="submit"
                      disabled={!newSubtaskTitle.trim()}
                      className="bg-blue-600 hover:bg-blue-500 text-white"
                    >
                      Add Child Task
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
        )}

        {/* Activity & Comments Tabs */}
        <div className="border-t border-zinc-200 dark:border-slate-800 pt-4">
          <div className="flex items-center gap-4 border-b border-zinc-200 dark:border-slate-800 mb-3 text-xs">
            <button
              onClick={() => setActiveTab('comments')}
              className={`pb-2 font-medium flex items-center gap-1.5 border-b-2 -mb-px transition-colors ${activeTab === 'comments'
                  ? 'border-zinc-900 dark:border-blue-500 text-zinc-900 dark:text-white'
                  : 'border-transparent text-zinc-500 dark:text-slate-400 hover:text-zinc-800 dark:hover:text-slate-200'
                }`}
            >
              <MessageSquare className="w-3.5 h-3.5" /> Comments ({issue.comments.length})
            </button>
            <button
              onClick={() => setActiveTab('activity')}
              className={`pb-2 font-medium flex items-center gap-1.5 border-b-2 -mb-px transition-colors ${activeTab === 'activity'
                  ? 'border-zinc-900 dark:border-blue-500 text-zinc-900 dark:text-white'
                  : 'border-transparent text-zinc-500 dark:text-slate-400 hover:text-zinc-800 dark:hover:text-slate-200'
                }`}
            >
              <History className="w-3.5 h-3.5" /> Activity
            </button>
          </div>

          {activeTab === 'comments' && (
            <div className="space-y-3">
              {/* Add Comment Input */}
              <form onSubmit={handlePostComment} className="flex gap-2">
                <UserAvatar user={currentUser} size="sm" />
                <div className="flex-1">
                  <textarea
                    rows={2}
                    placeholder="Write a comment..."
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    className="w-full p-2 text-xs bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded focus:outline-none focus:border-zinc-400 dark:focus:border-slate-500 text-zinc-900 dark:text-slate-100"
                  />
                  <div className="flex justify-end mt-1">
                    <Button
                      variant="primary"
                      size="xs"
                      type="submit"
                      disabled={!commentInput.trim()}
                      leftIcon={<Send className="w-3 h-3" />}
                    >
                      Post Comment
                    </Button>
                  </div>
                </div>
              </form>

              {/* Comment list */}
              <div className="space-y-2.5 pt-2">
                {issue.comments.map((comment) => {
                  const author = users.find((u) => u.id === comment.authorId);
                  return (
                    <div
                      key={comment.id}
                      className="flex gap-2.5 p-2.5 rounded bg-zinc-50 dark:bg-slate-800/60 border border-zinc-100 dark:border-slate-800"
                    >
                      <UserAvatar user={author} size="sm" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-zinc-900 dark:text-slate-100 text-xs">
                            {author?.name || 'User'}
                          </span>
                          <span className="text-[10px] text-zinc-400 dark:text-slate-500">{comment.createdAt}</span>
                        </div>
                        <p className="text-zinc-700 dark:text-slate-300 text-xs leading-relaxed">{comment.content}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="space-y-2">
              {issue.activities.map((act) => {
                const actor = users.find((u) => u.id === act.userId);
                return (
                  <div key={act.id} className="flex items-center gap-2 text-xs text-zinc-600 dark:text-slate-400">
                    <UserAvatar user={actor} size="xs" />
                    <span className="font-medium text-zinc-800 dark:text-slate-200">{actor?.name || 'User'}</span>
                    <span>{act.action}</span>
                    <span className="text-zinc-400 dark:text-slate-500 text-[10px]">· {act.timestamp}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
};
