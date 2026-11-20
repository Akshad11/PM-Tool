import React, { useState, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';

export const CreateSprintModal: React.FC = () => {
  const { isCreateSprintOpen, setIsCreateSprintOpen, createSprint, projects, activeProjectId } = useUI();
  const [projectId, setProjectId] = useState(activeProjectId);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    if (activeProjectId) {
      setProjectId(activeProjectId);
    }
  }, [activeProjectId, isCreateSprintOpen]);

  if (!isCreateSprintOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createSprint({
      projectId,
      name: name.trim() || undefined,
      goal: goal.trim(),
      startDate,
      endDate,
      totalPoints: totalPoints > 0 ? totalPoints : undefined,
    });
    setName('');
    setGoal('');
    setIsCreateSprintOpen(false);
  };

  return (
    <Modal
      isOpen={isCreateSprintOpen}
      onClose={() => setIsCreateSprintOpen(false)}
      title="Create New Sprint"
      description="Plan an iteration cycle with a defined goal, start date, and target story point commitment."
      size="md"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={() => setIsCreateSprintOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit}>
            Create Sprint
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Target Project"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          options={projects.map((p) => ({ value: p.id, label: `${p.name} (${p.key})` }))}
        />

        <Input
          label="Sprint Name"
          placeholder="e.g. Sprint 1, Sprint 2..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />

        <div className="flex flex-col gap-1 text-left">
          <label className="text-xs font-medium text-zinc-700 dark:text-slate-300">Sprint Goal</label>
          <textarea
            rows={2}
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="What is the primary deliverable or objective for this 2-week cycle?"
            className="w-full p-2.5 text-xs bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100 border border-zinc-200 dark:border-slate-700 rounded-[5px] focus:outline-none focus:border-zinc-400 dark:focus:border-slate-500 leading-relaxed"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <Input
          label="Committed Capacity (Story Points)"
          type="number"
          min="1"
          max="200"
          value={totalPoints}
          onChange={(e) => setTotalPoints(Number(e.target.value))}
        />
      </form>
    </Modal>
  );
};
