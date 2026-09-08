import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { UserPlus, X, Mail } from 'lucide-react';
import { Button } from '../common/Button';

export const InviteUserModal: React.FC = () => {
  const { isInviteUserOpen, setIsInviteUserOpen, inviteUsers, roles, teams } = useUI();

  const [emailsText, setEmailsText] = useState('');
  const [selectedRole, setSelectedRole] = useState(roles[0]?.name || 'Developer');
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || 'team-1');

  if (!isInviteUserOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emails = emailsText
      .split(/[\n,]+/)
      .map((em) => em.trim())
      .filter((em) => em.length > 0 && em.includes('@'));

    if (emails.length === 0) return;

    inviteUsers(emails, selectedRole, selectedTeamId);
    setEmailsText('');
    setIsInviteUserOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-[8px] shadow-2xl p-4 sm:p-5 space-y-4 animate-in fade-in zoom-in-98 duration-150 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 flex items-center justify-center">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white">Invite Members to Workspace</h2>
              <p className="text-[11px] text-zinc-500 dark:text-slate-400">Send invitations to join your organization</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsInviteUserOpen(false)}
            className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">
              Email Addresses (one per line or comma-separated)
            </label>
            <textarea
              rows={3}
              value={emailsText}
              onChange={(e) => setEmailsText(e.target.value)}
              required
              placeholder="developer@acme.corp, designer@acme.corp"
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-300 dark:border-slate-700 rounded-[5px] text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-slate-500 focus:outline-none focus:border-zinc-900 dark:focus:border-purple-500 resize-none font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Assigned Role</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-slate-800 border border-zinc-300 dark:border-slate-700 rounded-[5px] text-zinc-900 dark:text-white font-medium focus:outline-none focus:border-zinc-900 dark:focus:border-purple-500 cursor-pointer"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.name} className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-white">
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-zinc-700 dark:text-slate-300 font-semibold mb-1">Assigned Team</label>
              <select
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-slate-800 border border-zinc-300 dark:border-slate-700 rounded-[5px] text-zinc-900 dark:text-white font-medium focus:outline-none focus:border-zinc-900 dark:focus:border-purple-500 cursor-pointer"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id} className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-white">
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-slate-800">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsInviteUserOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Send Invitations
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
