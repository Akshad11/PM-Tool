import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { Drawer } from '../common/Drawer';
import { Button } from '../common/Button';
import { Dropdown } from '../common/Dropdown';
import { IssueTypeIcon } from '../common/IssueTypeIcon';
import { PriorityBadge } from '../common/PriorityBadge';
import { StatusBadge } from '../common/StatusBadge';
import { UserAvatar } from '../common/UserAvatar';
import { IssueStatus, Priority, IssueType } from '@/types';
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
} from 'lucide-react';

export const IssueDetailDrawer: React.FC = () => {
  const {
    selectedIssueId,
    setSelectedIssueId,
    issues,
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
    navigateTo,
  } = useUI();

  const [activeTab, setActiveTab] = useState<'comments' | 'activity' | 'attachments'>('comments');
  const [commentInput, setCommentInput] = useState('');
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);
  const [newLabelInput, setNewLabelInput] = useState('');
  const [showAddLabel, setShowAddLabel] = useState(false);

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
    addSubtask(issue.id, newSubtaskTitle);
    setNewSubtaskTitle('');
    setIsAddingSubtask(false);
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
    { value: 'TASK', label: 'Task', icon: <IssueTypeIcon type="TASK" size="xs" /> },
    { value: 'STORY', label: 'Story', icon: <IssueTypeIcon type="STORY" size="xs" /> },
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
                className="flex items-center gap-1.5 px-1.5 py-0.5 rounded hover:bg-zinc-100 transition-colors"
              >
                <IssueTypeIcon type={issue.type} size="sm" />
                <span className="font-mono text-xs font-semibold text-zinc-800">{issue.key}</span>
              </button>
            }
          />
          <span className="text-zinc-300">/</span>
          <button
            onClick={() => {
              setSelectedIssueId(null);
              navigateTo('project-overview', issue.projectId);
            }}
            className="text-xs text-zinc-500 hover:text-zinc-900 transition-colors truncate max-w-[150px]"
          >
            {project?.name || 'Project'}
          </button>
        </div>
      }
      footer={
        <div className="w-full flex items-center justify-between">
          <div className="text-[11px] text-zinc-400">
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
            className="w-full text-base font-semibold text-zinc-900 border-b border-transparent hover:border-zinc-200 focus:border-zinc-400 focus:outline-none py-1 transition-colors bg-transparent"
            placeholder="Issue title..."
          />
        </div>

        {/* Quick Context Bar / Properties Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-zinc-50/70 border border-zinc-200 rounded-[6px]">
          {/* Status */}
          <div>
            <label className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider block mb-1">
              Status
            </label>
            <Dropdown
              value={issue.status}
              onChange={(val) => updateIssue(issue.id, { status: val as IssueStatus })}
              items={statusOptions}
              trigger={
                <button
                  type="button"
                  className="w-full flex items-center justify-between px-2 py-1 bg-white border border-zinc-200 rounded hover:border-zinc-300 text-xs shadow-2xs"
                >
                  <StatusBadge status={issue.status} size="xs" />
                </button>
              }
            />
          </div>

          {/* Priority */}
          <div>
            <label className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider block mb-1">
              Priority
            </label>
            <Dropdown
              value={issue.priority}
              onChange={(val) => updateIssue(issue.id, { priority: val as Priority })}
              items={priorityOptions}
              trigger={
                <button
                  type="button"
                  className="w-full flex items-center justify-between px-2 py-1 bg-white border border-zinc-200 rounded hover:border-zinc-300 text-xs shadow-2xs"
                >
                  <PriorityBadge priority={issue.priority} size="xs" />
                </button>
              }
            />
          </div>

          {/* Assignee */}
          <div>
            <label className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider block mb-1">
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
                  className="w-full flex items-center gap-1.5 px-2 py-1 bg-white border border-zinc-200 rounded hover:border-zinc-300 text-xs shadow-2xs truncate"
                >
                  <UserAvatar user={assignee} size="xs" />
                  <span className="truncate text-zinc-800 text-[11px] font-medium">
                    {assignee ? assignee.name.split(' ')[0] : 'Unassigned'}
                  </span>
                </button>
              }
            />
          </div>

          {/* Story Points */}
          <div>
            <label className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider block mb-1">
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
                className="w-full h-7 px-2 bg-white border border-zinc-200 rounded text-xs font-mono font-medium text-zinc-800 focus:outline-none focus:border-zinc-400 text-center shadow-2xs"
                placeholder="Pts"
              />
            </div>
          </div>
        </div>

        {/* Secondary Metadata Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-zinc-100">
          <div>
            <label className="text-[11px] font-medium text-zinc-500 block mb-1">Sprint</label>
            <Dropdown
              value={issue.sprintId || 'none'}
              onChange={(val) => updateIssue(issue.id, { sprintId: val === 'none' ? null : val })}
              items={sprintOptions}
              trigger={
                <button
                  type="button"
                  className="w-full text-left px-2.5 py-1.5 bg-white border border-zinc-200 rounded hover:border-zinc-300 text-xs text-zinc-800 flex items-center justify-between"
                >
                  <span className="truncate">{currentSprint ? currentSprint.name : 'Backlog'}</span>
                </button>
              }
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-zinc-500 block mb-1">Due Date</label>
            <div className="relative flex items-center">
              <input
                type="date"
                value={issue.dueDate || ''}
                onChange={(e) => updateIssue(issue.id, { dueDate: e.target.value || undefined })}
                className="w-full h-8 px-2.5 bg-white border border-zinc-200 rounded text-xs text-zinc-800 focus:outline-none focus:border-zinc-400"
              />
            </div>
          </div>
        </div>

        {/* Labels Tag Manager */}
        <div>
          <label className="text-[11px] font-medium text-zinc-500 block mb-1.5">Labels</label>
          <div className="flex flex-wrap items-center gap-1.5">
            {issue.labels.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200 text-xs font-mono"
              >
                #{label}
                <button
                  onClick={() => handleRemoveLabel(label)}
                  className="text-zinc-400 hover:text-zinc-700"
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
                  className="h-6 w-20 px-1.5 text-xs bg-white border border-zinc-300 rounded focus:outline-none focus:border-zinc-500 font-mono"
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
                className="inline-flex items-center gap-1 px-2 py-0.5 text-xs text-zinc-500 hover:text-zinc-800 border border-dashed border-zinc-300 rounded hover:border-zinc-400 transition-colors"
              >
                <Plus className="w-3 h-3" /> Add Label
              </button>
            )}
          </div>
        </div>

        {/* Description Section */}
        <div>
          <label className="text-[11px] font-medium text-zinc-500 block mb-1.5">Description</label>
          <textarea
            rows={5}
            value={issue.description}
            onChange={(e) => updateIssue(issue.id, { description: e.target.value })}
            placeholder="Add detailed acceptance criteria, logs, or context..."
            className="w-full p-2.5 text-xs text-zinc-800 bg-white border border-zinc-200 rounded-[5px] focus:outline-none focus:border-zinc-400 leading-relaxed font-sans"
          />
        </div>

        {/* Subtasks / Checklist */}
        <div className="border border-zinc-200 rounded-[6px] p-3 bg-zinc-50/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-zinc-800 flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5 text-zinc-500" />
              Subtasks ({issue.subtasks.filter((s) => s.completed).length}/{issue.subtasks.length})
            </span>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setIsAddingSubtask(true)}
              leftIcon={<Plus className="w-3 h-3" />}
            >
              Add subtask
            </Button>
          </div>

          <div className="space-y-1.5">
            {issue.subtasks.map((st) => (
              <div
                key={st.id}
                onClick={() => toggleSubtask(issue.id, st.id)}
                className="flex items-center gap-2 px-2 py-1 rounded hover:bg-white transition-colors cursor-pointer border border-transparent hover:border-zinc-200"
              >
                <input
                  type="checkbox"
                  checked={st.completed}
                  onChange={() => {}}
                  className="rounded border-zinc-300 text-zinc-900 focus:ring-0 w-3.5 h-3.5"
                />
                <span
                  className={`text-xs ${
                    st.completed ? 'line-through text-zinc-400' : 'text-zinc-800'
                  }`}
                >
                  {st.title}
                </span>
              </div>
            ))}

            {isAddingSubtask && (
              <form onSubmit={handleAddSubtaskSubmit} className="flex items-center gap-2 mt-2">
                <input
                  type="text"
                  placeholder="What needs to be done?"
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  className="flex-1 h-7 px-2 text-xs bg-white border border-zinc-300 rounded focus:outline-none focus:border-zinc-500"
                  autoFocus
                />
                <Button variant="primary" size="xs" type="submit">
                  Save
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setIsAddingSubtask(false)}
                >
                  Cancel
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Activity & Comments Tabs */}
        <div className="border-t border-zinc-200 pt-4">
          <div className="flex items-center gap-4 border-b border-zinc-200 mb-3 text-xs">
            <button
              onClick={() => setActiveTab('comments')}
              className={`pb-2 font-medium flex items-center gap-1.5 border-b-2 -mb-px transition-colors ${
                activeTab === 'comments'
                  ? 'border-zinc-900 text-zinc-900'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" /> Comments ({issue.comments.length})
            </button>
            <button
              onClick={() => setActiveTab('activity')}
              className={`pb-2 font-medium flex items-center gap-1.5 border-b-2 -mb-px transition-colors ${
                activeTab === 'activity'
                  ? 'border-zinc-900 text-zinc-900'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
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
                    className="w-full p-2 text-xs bg-white border border-zinc-200 rounded focus:outline-none focus:border-zinc-400"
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
                      className="flex gap-2.5 p-2.5 rounded bg-zinc-50 border border-zinc-100"
                    >
                      <UserAvatar user={author} size="sm" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-zinc-900 text-xs">
                            {author?.name || 'User'}
                          </span>
                          <span className="text-[10px] text-zinc-400">{comment.createdAt}</span>
                        </div>
                        <p className="text-zinc-700 text-xs leading-relaxed">{comment.content}</p>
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
                  <div key={act.id} className="flex items-center gap-2 text-xs text-zinc-600">
                    <UserAvatar user={actor} size="xs" />
                    <span className="font-medium text-zinc-800">{actor?.name || 'User'}</span>
                    <span>{act.action}</span>
                    <span className="text-zinc-400 text-[10px]">· {act.timestamp}</span>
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
