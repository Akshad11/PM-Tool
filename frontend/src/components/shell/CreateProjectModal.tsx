import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';

export const CreateProjectModal: React.FC = () => {
  const { isCreateProjectOpen, setIsCreateProjectOpen, createProject, teams, navigateTo } = useUI();
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [teamId, setTeamId] = useState(teams[0]?.id || '');
  const [category, setCategory] = useState<'PRODUCT' | 'INFRASTRUCTURE' | 'MOBILE' | 'INTERNAL'>('PRODUCT');
  const [error, setError] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isCreateProjectOpen) return null;

  const handleNameChange = (val: string) => {
    setName(val);
    if (!key || key.length <= 4) {
      const generatedKey = val
        .replace(/[^a-zA-Z]/g, '')
        .toUpperCase()
        .substring(0, 4);
      if (generatedKey) setKey(generatedKey);
    }
  };

  const handleClose = () => {
    setIsCreateProjectOpen(false);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }
    if (!key.trim()) {
      setError('Project prefix key is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      const newProj = await createProject({
        name: name.trim(),
        key: key.trim().toUpperCase(),
        description: description.trim(),
        teamId: teamId.trim() ? teamId.trim() : undefined,
        category,
      });

      setIsCreateProjectOpen(false);
      setName('');
      setKey('');
      setDescription('');
      if (newProj?.id) {
        navigateTo('project-overview', newProj.id);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to create project');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isCreateProjectOpen}
      onClose={handleClose}
      title="Create New Project"
      description="Projects organize backlogs, boards, sprints, and team velocity metrics."
      size="md"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit} isLoading={isSubmitting}>
            Create Project
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && !error.includes('Project name') && !error.includes('prefix key') && (
          <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-[5px]">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <Input
              label="Project Name"
              placeholder="e.g. Analytics Pipeline"
              value={name}
              onChange={(e) => {
                handleNameChange(e.target.value);
                if (error) setError('');
              }}
              error={error.includes('Project name') ? error : undefined}
              autoFocus
            />
          </div>
          <div>
            <Input
              label="Prefix Key"
              placeholder="ANLY"
              maxLength={6}
              value={key}
              onChange={(e) => setKey(e.target.value.toUpperCase())}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1 text-left">
          <label className="text-xs font-medium text-zinc-700">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief purpose, target audience, and architecture summary..."
            className="w-full p-2.5 text-xs bg-white text-zinc-900 border border-zinc-200 rounded-[5px] focus:outline-none focus:border-zinc-400 leading-relaxed"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Owning Team"
            value={teamId}
            onChange={(e) => setTeamId(e.target.value)}
            options={[
              { value: '', label: 'None (No specific team)' },
              ...teams.map((t) => ({ value: t.id, label: t.name })),
            ]}
          />

          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as any)}
            options={[
              { value: 'PRODUCT', label: 'Product & Features' },
              { value: 'INFRASTRUCTURE', label: 'Core Infrastructure' },
              { value: 'MOBILE', label: 'Native Clients' },
              { value: 'INTERNAL', label: 'Internal Tooling' },
            ]}
          />
        </div>
      </form>
    </Modal>
  );
};
