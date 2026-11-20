import React, { useState, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { IssueType, Priority, IssueStatus } from '@/types';

export const QuickCreateModal: React.FC = () => {
  const {
    isQuickCreateOpen,
    setIsQuickCreateOpen,
    createIssue,
    projects,
    activeProjectId,
    users,
    sprints,
    epics,
    issues,
    currentUser,
    setSelectedIssueId,
    hasPermission,
    authRole,
  } = useUI();

  const [projectId, setProjectId] = useState(activeProjectId);
  const [parentId, setParentId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<IssueType>('TASK');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [status, setStatus] = useState<IssueStatus>('TODO');
  const [assigneeId, setAssigneeId] = useState(currentUser.id);
  const [sprintId, setSprintId] = useState<string>('');
  const [epicId, setEpicId] = useState<string>('');
  const [storyPoints, setStoryPoints] = useState<number>(3);
  const [labelsInput, setLabelsInput] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isQuickCreateOpen) {
      const timer = setTimeout(() => {
        setProjectId(activeProjectId);
        const activeSprint = sprints.find((s) => s.projectId === activeProjectId && s.status === 'ACTIVE');
        setSprintId(activeSprint ? activeSprint.id : '');
        setParentId('');
        setTitle('');
        setDescription('');
        setError('');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isQuickCreateOpen, activeProjectId, sprints]);

  if (!isQuickCreateOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Issue title is required.');
      return;
    }

    setIsSubmitting(true);
    const labels = labelsInput
      .split(',')
      .map((l) => l.trim().toLowerCase())
      .filter(Boolean);

    const newIssue = await createIssue({
      projectId,
      title: title.trim(),
      description: description.trim(),
      type,
      priority,
      status,
      parentId: parentId || null,
      assigneeId: assigneeId || null,
      sprintId: sprintId || null,
      epicId: epicId || null,
      storyPoints: Number(storyPoints) || undefined,
      labels,
      dueDate: dueDate || undefined,
    });

    setIsSubmitting(false);
    setIsQuickCreateOpen(false);
    if (newIssue?.id) {
      setSelectedIssueId(newIssue.id);
    }
  };

  const projectSprints = sprints.filter((s) => s.projectId === projectId);
  const projectEpics = epics.filter((e) => e.projectId === projectId);

  return (
    <Modal
      isOpen={isQuickCreateOpen}
      onClose={() => setIsQuickCreateOpen(false)}
      title="Create New Issue"
      description="Quickly log a task, bug, story, or epic to your backlog or active sprint."
      size="lg"
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsQuickCreateOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSubmit}
            isLoading={isSubmitting}
          >
            Create Issue
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Project"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            options={projects.map((p) => ({ value: p.id, label: `${p.name} (${p.key})` }))}
          />
          <Select
            label="Issue Type"
            value={type}
            onChange={(e) => {
              setType(e.target.value as IssueType);
              setParentId('');
            }}
            options={[
              ...((hasPermission('feature.create') || hasPermission('CREATE_FEATURE') || authRole === 'TENANT_ADMIN' || authRole === 'SUPER_ADMIN')
                ? [{ value: 'FEATURE', label: 'Feature (Portfolio Backlog)' }]
                : []),
              { value: 'STORY', label: 'User Story (Requirement)' },
              { value: 'TASK', label: 'Task (Work Item)' },
              { value: 'BUG', label: 'Bug (Defect)' },
              { value: 'EPIC', label: 'Epic' },
            ]}
          />
        </div>

        {/* Azure DevOps Parent Hierarchy Selection */}
        {(type === 'STORY' || type === 'BUG') && (
          <div className="flex flex-col gap-1 text-left">
            <Select
              label="Parent Feature (Optional)"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              options={[
                { value: '', label: 'No parent feature (Standalone Story)' },
                ...issues
                  .filter((i) => i.projectId === projectId && i.type === 'FEATURE')
                  .map((f) => ({
                    value: f.id,
                    label: `${f.key}: ${f.title}`,
                  })),
              ]}
            />
          </div>
        )}

        {type === 'TASK' && (
          <div className="flex flex-col gap-1 text-left">
            <Select
              label="Parent User Story / Bug (Optional)"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              options={[
                { value: '', label: 'No parent story (Standalone Task)' },
                ...issues
                  .filter((i) => i.projectId === projectId && (i.type === 'STORY' || i.type === 'BUG'))
                  .map((s) => ({
                    value: s.id,
                    label: `[${s.type}] ${s.key}: ${s.title}`,
                  })),
              ]}
            />
          </div>
        )}

        <Input
          label="Title"
          placeholder="e.g. Fix authentication timeout during token refresh..."
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError('');
          }}
          error={error}
          autoFocus
        />

        <div className="flex flex-col gap-1 text-left">
          <label className="text-xs font-medium text-zinc-700 dark:text-slate-300">Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add context, acceptance criteria, steps to reproduce..."
            className="w-full p-2.5 text-xs bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100 border border-zinc-200 dark:border-slate-700 rounded-[5px] focus:outline-none focus:border-zinc-400 dark:focus:border-slate-500 leading-relaxed"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as IssueStatus)}
            options={[
              { value: 'TODO', label: 'Todo' },
              { value: 'IN_PROGRESS', label: 'In Progress' },
              { value: 'IN_REVIEW', label: 'In Review' },
              { value: 'BACKLOG', label: 'Backlog' },
              { value: 'DONE', label: 'Done' },
            ]}
          />

          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            options={[
              { value: 'URGENT', label: 'Urgent' },
              { value: 'HIGH', label: 'High' },
              { value: 'MEDIUM', label: 'Medium' },
              { value: 'LOW', label: 'Low' },
              { value: 'NONE', label: 'None' },
            ]}
          />

          <Input
            label="Story Points"
            type="number"
            min="0"
            max="100"
            value={storyPoints}
            onChange={(e) => setStoryPoints(Number(e.target.value))}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Assignee"
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            options={[
              { value: '', label: 'Unassigned' },
              ...users.map((u) => ({ value: u.id, label: `${u.name} (${u.role})` })),
            ]}
          />

          <Select
            label="Sprint"
            value={sprintId}
            onChange={(e) => setSprintId(e.target.value)}
            options={[
              { value: '', label: 'No sprint (Backlog)' },
              ...projectSprints.map((s) => ({ value: s.id, label: `${s.name} (${s.status})` })),
            ]}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Select
            label="Epic (Optional)"
            value={epicId}
            onChange={(e) => setEpicId(e.target.value)}
            options={[
              { value: '', label: 'None' },
              ...projectEpics.map((ep) => ({ value: ep.id, label: ep.title })),
            ]}
          />

          <Input
            label="Due Date (Optional)"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />

          <Input
            label="Labels (comma separated)"
            placeholder="auth, api, p1"
            value={labelsInput}
            onChange={(e) => setLabelsInput(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
};
