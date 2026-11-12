import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import {
  Users,
  Plus,
  Shield,
  Trash2,
  UserPlus,
  X,
  Briefcase,
  Layers,
  Sparkles,
} from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';

export const TeamsPage: React.FC = () => {
  const {
    teams,
    users,
    projects,
    setIsCreateTeamOpen,
    addTeamMember,
    removeTeamMember,
    deleteTeam,
    hasPermission,
    authRole,
    showConfirmation,
  } = useUI();

  const [addingMemberTeamId, setAddingMemberTeamId] = useState<string | null>(null);
  const [selectedUserIdToAdd, setSelectedUserIdToAdd] = useState<string>('');

  const canManageTeams =
    hasPermission('MANAGE_TEAMS') ||
    authRole === 'TENANT_ADMIN' ||
    authRole === 'SUPER_ADMIN';

  const handleAddMember = async (teamId: string) => {
    if (!selectedUserIdToAdd) return;
    await addTeamMember(teamId, selectedUserIdToAdd);
    setSelectedUserIdToAdd('');
    setAddingMemberTeamId(null);
  };

  const handleDeleteTeam = (teamId: string, teamName: string) => {
    showConfirmation({
      title: `Delete Team "${teamName}"?`,
      description:
        'Are you sure you want to delete this squad? All members will be unassigned from this team. Associated projects will remain active.',
      variant: 'danger',
      confirmLabel: 'Delete Team',
      onConfirm: async () => {
        await deleteTeam(teamId);
      },
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teams & Squads"
        subtitle="Cross-functional engineering, product design, and delivery squads."
        actions={
          canManageTeams ? (
            <Button
              variant="primary"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsCreateTeamOpen(true)}
            >
              Create Team
            </Button>
          ) : undefined
        }
      />

      <div className="px-4 sm:px-6 pb-6 space-y-6">
        {teams.length === 0 ? (
          <div className="py-16 text-center bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl space-y-3">
            <Users className="w-10 h-10 mx-auto text-zinc-300 dark:text-slate-600" />
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-slate-100">
              No squads established yet
            </h3>
            <p className="text-xs text-zinc-500 dark:text-slate-400 max-w-sm mx-auto">
              Create your first team to assign team leads, organize developers, and allocate sprint capacity.
            </p>
            {canManageTeams && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => setIsCreateTeamOpen(true)}
              >
                Create Team
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {teams.map((team) => {
              // Resolve team lead
              const lead =
                team.lead ||
                users.find((u) => u.id === team.leadId);

              // Resolve member users
              const memberUsers = (team.members && team.members.length > 0)
                ? team.members
                : users.filter((u) => team.memberIds?.includes(u.id));

              // Resolve assigned projects
              const teamProjects = projects.filter(
                (p) => p.teamId === team.id || team.projectIds?.includes(p.id)
              );

              // Users available to add to this team
              const availableUsers = users.filter(
                (u) => !team.memberIds?.includes(u.id)
              );

              const isAddingMember = addingMemberTeamId === team.id;

              return (
                <div
                  key={team.id}
                  className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-2xs transition-colors hover:border-zinc-300 dark:hover:border-slate-700"
                >
                  <div className="space-y-3">
                    {/* Header: Icon, Name, Capacity */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center font-bold shrink-0">
                          <Users className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-semibold text-zinc-900 dark:text-slate-100 truncate">
                            {team.name}
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-slate-400">
                            <span>{memberUsers.length} member{memberUsers.length === 1 ? '' : 's'}</span>
                            <span>•</span>
                            <span className="font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                              {team.capacityPoints || 50} pts/sprint
                            </span>
                          </div>
                        </div>
                      </div>

                      {canManageTeams && (
                        <button
                          type="button"
                          onClick={() => handleDeleteTeam(team.id, team.name)}
                          className="text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 p-1 rounded transition-colors"
                          title="Delete squad"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-xs text-zinc-500 dark:text-slate-400 leading-relaxed min-h-[32px]">
                      {team.description || 'Dedicated engineering squad delivering product features.'}
                    </p>

                    {/* Team Lead Pill */}
                    {lead && (
                      <div className="p-2 bg-zinc-50 dark:bg-slate-800/60 border border-zinc-200/80 dark:border-slate-800 rounded-lg flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <UserAvatar name={lead.name} size="xs" />
                          <div className="min-w-0 flex-1 truncate">
                            <span className="font-medium text-zinc-800 dark:text-slate-200 truncate block">
                              {lead.name}
                            </span>
                            <span className="text-[10px] text-zinc-400 dark:text-slate-500">
                              Team Lead
                            </span>
                          </div>
                        </div>
                        <Shield className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      </div>
                    )}

                    {/* Associated Projects */}
                    {teamProjects.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-slate-500">
                          Assigned Projects
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {teamProjects.map((proj) => (
                            <span
                              key={proj.id}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/40 text-[11px] font-medium"
                            >
                              <Briefcase className="w-2.5 h-2.5" />
                              {proj.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Member Avatars List */}
                    <div className="space-y-1.5 pt-1 border-t border-zinc-100 dark:border-slate-800/80">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-slate-500">
                          Squad Members
                        </span>
                        {canManageTeams && availableUsers.length > 0 && !isAddingMember && (
                          <button
                            type="button"
                            onClick={() => setAddingMemberTeamId(team.id)}
                            className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" /> Add Member
                          </button>
                        )}
                      </div>

                      {/* Member list with avatar chips */}
                      <div className="flex flex-wrap gap-1.5">
                        {memberUsers.map((member) => (
                          <div
                            key={member.id}
                            className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-zinc-100 dark:bg-slate-800 text-zinc-800 dark:text-slate-200 text-xs border border-zinc-200 dark:border-slate-700"
                          >
                            <UserAvatar name={member.name} size="xs" />
                            <span className="truncate max-w-[90px]">{member.name.split(' ')[0]}</span>
                            {canManageTeams && (
                              <button
                                type="button"
                                onClick={() => removeTeamMember(team.id, member.id)}
                                className="text-zinc-400 hover:text-rose-500 rounded-full"
                                title={`Remove ${member.name}`}
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
                        ))}

                        {memberUsers.length === 0 && (
                          <span className="text-xs italic text-zinc-400 dark:text-slate-500">
                            No members assigned yet
                          </span>
                        )}
                      </div>

                      {/* Quick Add Member Dropdown */}
                      {isAddingMember && (
                        <div className="pt-2 flex items-center gap-2">
                          <select
                            value={selectedUserIdToAdd}
                            onChange={(e) => setSelectedUserIdToAdd(e.target.value)}
                            className="flex-1 h-7 px-2 text-xs bg-zinc-50 dark:bg-slate-800 border border-zinc-300 dark:border-slate-700 rounded text-zinc-900 dark:text-slate-100 focus:outline-none"
                          >
                            <option value="">Select workspace user...</option>
                            {availableUsers.map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.name} ({u.role || u.email})
                              </option>
                            ))}
                          </select>
                          <Button
                            variant="primary"
                            size="xs"
                            disabled={!selectedUserIdToAdd}
                            onClick={() => handleAddMember(team.id)}
                          >
                            Add
                          </Button>
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => {
                              setAddingMemberTeamId(null);
                              setSelectedUserIdToAdd('');
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
