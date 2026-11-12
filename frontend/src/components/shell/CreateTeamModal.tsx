import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { UserAvatar } from '../common/UserAvatar';
import { Users, Search, Check, Shield } from 'lucide-react';

export const CreateTeamModal: React.FC = () => {
  const { isCreateTeamOpen, setIsCreateTeamOpen, createTeam, users, addToast } = useUI();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [leadId, setLeadId] = useState('');
  const [capacityPoints, setCapacityPoints] = useState(50);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [searchMember, setSearchMember] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isCreateTeamOpen) return null;

  const handleClose = () => {
    setName('');
    setDescription('');
    setLeadId('');
    setSelectedMemberIds([]);
    setSearchMember('');
    setError('');
    setIsCreateTeamOpen(false);
  };

  const toggleMember = (userId: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Team name is required.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      await createTeam({
        name: name.trim(),
        description: description.trim() || undefined,
        leadId: leadId || undefined,
        memberIds: selectedMemberIds,
        capacityPoints: Number(capacityPoints) || 50,
      });
      handleClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to create team.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchMember.toLowerCase()) ||
      u.email.toLowerCase().includes(searchMember.toLowerCase()) ||
      (u.role && u.role.toLowerCase().includes(searchMember.toLowerCase()))
  );

  return (
    <Modal
      isOpen={isCreateTeamOpen}
      onClose={handleClose}
      title="Create New Team"
      description="Create a cross-functional squad and assign engineering, design, or product members."
      size="lg"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit} isLoading={isSubmitting}>
            Create Team
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-2.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs rounded-[5px]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <Input
              label="Team Name"
              placeholder="e.g. Core Platform Squad"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              error={error.includes('name') ? error : undefined}
              autoFocus
            />
          </div>
          <div>
            <Input
              label="Capacity (Pts / Sprint)"
              type="number"
              min="10"
              max="200"
              value={capacityPoints}
              onChange={(e) => setCapacityPoints(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1 text-left">
          <label className="text-xs font-medium text-zinc-700 dark:text-slate-300">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Focus area, deliverables, or mission statement..."
            className="w-full p-2.5 text-xs bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100 border border-zinc-200 dark:border-slate-700 rounded-[5px] focus:outline-none focus:border-zinc-400 dark:focus:border-slate-500 leading-relaxed"
          />
        </div>

        {/* Team Lead Selector */}
        <div className="flex flex-col gap-1 text-left">
          <label className="text-xs font-medium text-zinc-700 dark:text-slate-300">Team Lead (Optional)</label>
          <select
            value={leadId}
            onChange={(e) => setLeadId(e.target.value)}
            className="w-full h-8 px-2.5 text-xs bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100 border border-zinc-200 dark:border-slate-700 rounded-[5px] focus:outline-none focus:border-zinc-400 dark:focus:border-slate-500 cursor-pointer"
          >
            <option value="" className="bg-white dark:bg-slate-800 text-zinc-700 dark:text-slate-300">
              No specific lead
            </option>
            {users.map((u) => (
              <option key={u.id} value={u.id} className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-100">
                {u.name} ({u.role || u.email})
              </option>
            ))}
          </select>
        </div>

        {/* Team Members Multi-Select */}
        <div className="space-y-2 pt-1 border-t border-zinc-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-700 dark:text-slate-300 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-500" />
              <span>Assign Members ({selectedMemberIds.length} selected)</span>
            </label>
            {selectedMemberIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedMemberIds([])}
                className="text-[11px] text-zinc-500 dark:text-slate-400 hover:text-zinc-800 dark:hover:text-slate-200"
              >
                Clear selection
              </button>
            )}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Search available workspace members..."
              value={searchMember}
              onChange={(e) => setSearchMember(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-zinc-50 dark:bg-slate-800/80 border border-zinc-200 dark:border-slate-700 rounded text-xs text-zinc-900 dark:text-slate-100 placeholder-zinc-400 dark:placeholder-slate-500 focus:outline-none focus:border-zinc-400 dark:focus:border-slate-500"
            />
          </div>

          <div className="max-h-48 overflow-y-auto border border-zinc-200 dark:border-slate-800 rounded-lg p-1 space-y-1 divide-y divide-zinc-100 dark:divide-slate-800/60">
            {filteredUsers.length === 0 ? (
              <div className="py-4 text-center text-xs text-zinc-400 dark:text-slate-500">
                No users found
              </div>
            ) : (
              filteredUsers.map((user) => {
                const isSelected = selectedMemberIds.includes(user.id);
                return (
                  <div
                    key={user.id}
                    onClick={() => toggleMember(user.id)}
                    className={`flex items-center justify-between p-2 rounded cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 font-medium'
                        : 'hover:bg-zinc-50 dark:hover:bg-slate-800/60 text-zinc-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <UserAvatar name={user.name} size="xs" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs truncate">{user.name}</div>
                        <div className="text-[10px] text-zinc-400 dark:text-slate-500 truncate">
                          {user.email} • {user.role || 'Member'}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-zinc-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
};

