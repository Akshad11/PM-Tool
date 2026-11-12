import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Search, Shield, UserCheck } from 'lucide-react';

export const CreateProjectModal: React.FC = () => {
  const { isCreateProjectOpen, setIsCreateProjectOpen, createProject, teams, users, navigateTo } = useUI();
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [teamId, setTeamId] = useState(teams[0]?.id || '');
  const [category, setCategory] = useState<'PRODUCT' | 'INFRASTRUCTURE' | 'MOBILE' | 'INTERNAL'>('PRODUCT');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [searchMemberQuery, setSearchMemberQuery] = useState('');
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

  const toggleMember = (userId: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const filteredUsers = users.filter((u) => {
    const q = searchMemberQuery.toLowerCase();
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.jobTitle || u.title || '').toLowerCase().includes(q)
    );
  });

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
        memberIds: selectedMemberIds,
      });

      setIsCreateProjectOpen(false);
      setName('');
      setKey('');
      setDescription('');
      setSelectedMemberIds([]);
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
          <label className="text-xs font-medium text-zinc-700 dark:text-slate-300">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief purpose, target audience, and architecture summary..."
            className="w-full p-2.5 text-xs bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100 border border-zinc-200 dark:border-slate-700 rounded-[5px] focus:outline-none focus:border-zinc-400 dark:focus:border-slate-500 leading-relaxed"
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

        {/* Project Permission & Direct Member Assignment */}
        <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-700 dark:text-slate-300 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Project Permissions (Assign Employees)</span>
            </label>
            <span className="text-[11px] text-zinc-500 font-mono">
              {selectedMemberIds.length} employee{selectedMemberIds.length !== 1 ? 's' : ''} permitted
            </span>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-slate-400 leading-tight">
            Only employees assigned here or members of the Owning Team will be able to see and access this project.
          </p>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Filter employees by name or email..."
              value={searchMemberQuery}
              onChange={(e) => setSearchMemberQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="max-h-36 overflow-y-auto space-y-1 p-2 bg-zinc-50 dark:bg-slate-900/60 rounded-md border border-zinc-200 dark:border-slate-800">
            {filteredUsers.length === 0 ? (
              <div className="text-center py-3 text-xs text-zinc-400">No matching employees found</div>
            ) : (
              filteredUsers.map((u) => {
                const isSelected = selectedMemberIds.includes(u.id);
                return (
                  <label
                    key={u.id}
                    className={`flex items-center gap-2 p-1.5 rounded text-xs cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200'
                        : 'hover:bg-zinc-100 dark:hover:bg-slate-800 text-zinc-700 dark:text-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleMember(u.id)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <div className="w-5 h-5 rounded-full bg-zinc-200 dark:bg-slate-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                      {u.name ? u.name.substring(0, 2).toUpperCase() : 'EM'}
                    </div>
                    <div className="truncate flex-1">
                      <span className="font-medium">{u.name || u.email}</span>
                      <span className="text-[10px] text-zinc-400 ml-1.5">({u.jobTitle || u.title || u.role || 'Member'})</span>
                    </div>
                  </label>
                );
              })
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
};
