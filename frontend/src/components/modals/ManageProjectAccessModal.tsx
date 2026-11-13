import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { ShieldCheck, UserPlus, Trash2, Users, AlertCircle, CheckCircle2 } from 'lucide-react';

export const ManageProjectAccessModal: React.FC = () => {
  const {
    isManageProjectAccessOpen,
    setIsManageProjectAccessOpen,
    targetProjectForAccess,
    setTargetProjectForAccess,
    users,
    addProjectMember,
    removeProjectMember,
  } = useUI();

  const [selectedUserId, setSelectedUserId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isManageProjectAccessOpen || !targetProjectForAccess) return null;

  const project = targetProjectForAccess;

  // Existing member IDs
  const existingMemberIds = new Set(project.memberIds || []);

  // Available users to grant direct access to
  const availableUsers = users.filter((u) => !existingMemberIds.has(u.id));

  const handleClose = () => {
    setIsManageProjectAccessOpen(false);
    setTargetProjectForAccess(null);
    setSelectedUserId('');
    setError('');
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) {
      setError('Please select an employee to grant access.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      await addProjectMember(project.id, selectedUserId);
      setSelectedUserId('');
    } catch (err: any) {
      setError(err?.message || 'Failed to grant project access');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    try {
      setIsSubmitting(true);
      await removeProjectMember(project.id, userId);
    } catch (err: any) {
      setError(err?.message || 'Failed to revoke access');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isManageProjectAccessOpen}
      onClose={handleClose}
      title={`Project Access & Permissions: ${project.name}`}
      description={`Employees must be assigned here or belong to the owning team to view and work on ${project.key}.`}
      size="md"
      footer={
        <Button variant="secondary" size="sm" onClick={handleClose}>
          Done
        </Button>
      }
    >
      <div className="space-y-5">
        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Grant Access Section */}
        <div className="bg-zinc-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-zinc-200 dark:border-slate-700/80 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-slate-100">
            <UserPlus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Grant Access to an Employee</span>
          </div>
          <form onSubmit={handleAddMember} className="flex gap-2">
            <select
              value={selectedUserId}
              onChange={(e) => {
                setSelectedUserId(e.target.value);
                if (error) setError('');
              }}
              disabled={isSubmitting || availableUsers.length === 0}
              className="flex-1 text-xs bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-700 rounded-lg px-3 py-2 text-zinc-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">
                {availableUsers.length === 0
                  ? 'All tenant employees currently have access'
                  : 'Select an employee to grant permission...'}
              </option>
              {availableUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name || u.email} ({u.jobTitle || u.title || u.role || 'Employee'}) - {u.email}
                </option>
              ))}
            </select>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!selectedUserId || isSubmitting}
              isLoading={isSubmitting}
            >
              Give Access
            </Button>
          </form>
        </div>

        {/* Owning Team Info */}
        {project.team && (
          <div className="px-3 py-2 bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/50 rounded-lg flex items-center justify-between text-xs text-indigo-900 dark:text-indigo-200">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>
                Owning Team: <strong>{project.team.name}</strong>
              </span>
            </div>
            <span className="text-[11px] text-indigo-600 dark:text-indigo-400">All team members inherit access</span>
          </div>
        )}

        {/* Current Members with Access */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-slate-300">
            <span>Members with Access ({project.members?.length || 0})</span>
            <span className="text-[11px] font-normal text-zinc-500 dark:text-slate-400">
              Only these employees can see this project
            </span>
          </div>

          <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 divide-y divide-zinc-100 dark:divide-slate-800">
            {(!project.members || project.members.length === 0) ? (
              <div className="text-center py-6 text-xs text-zinc-500 dark:text-slate-400">
                No employees currently assigned. Add an employee above or assign an Owning Team.
              </div>
            ) : (
              project.members.map((m: any) => {
                const isDirect = project.directMemberIds?.includes(m.id);
                const isOwner = m.role === 'OWNER' || project.ownerId === m.id;
                const isTeam = m.role === 'TEAM_MEMBER';

                return (
                  <div
                    key={m.id}
                    className="pt-1.5 first:pt-0 flex items-center justify-between text-xs py-1"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-zinc-200 dark:bg-slate-700 text-zinc-700 dark:text-slate-200 flex items-center justify-center font-bold text-[11px] shrink-0">
                        {m.name ? m.name.substring(0, 2).toUpperCase() : 'EM'}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-zinc-900 dark:text-slate-100 truncate flex items-center gap-1.5">
                          <span>{m.name || m.email}</span>
                          {isOwner && (
                              <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded font-mono">
                                Owner
                              </span>
                          )}
                              {isTeam && (
                                  <span className="text-[10px] bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 px-1.5 py-0.5 rounded font-mono">
                                    via Team
                                  </span>
                          )}
                                  {isDirect && (
                            <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.5 rounded font-mono">
                              Direct Permission
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-slate-400 truncate">
                          {m.email} {m.jobTitle ? `· ${m.jobTitle}` : ''}
                        </div>
                      </div>
                    </div>

                    {isDirect && (
                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={() => handleRemoveMember(m.id)}
                              disabled={isSubmitting}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 p-1"
                              title="Revoke access"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                        );
              })
            )}
                      </div>
                    </div>
                  </div>
    </Modal>
          );
};

