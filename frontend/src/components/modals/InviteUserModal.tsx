import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { UserPlus, X, Copy, Check, CheckCircle2 } from 'lucide-react';
import { Button } from '../common/Button';

export const InviteUserModal: React.FC = () => {
  const { isInviteUserOpen, setIsInviteUserOpen, inviteUsers, roles, teams, addToast } = useUI();

  const [emailsText, setEmailsText] = useState('');
  const [selectedRole, setSelectedRole] = useState(roles[0]?.name || 'Developer');
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdInvitations, setCreatedInvitations] = useState<any[]>([]);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  if (!isInviteUserOpen) return null;

  const handleClose = () => {
    setEmailsText('');
    setCreatedInvitations([]);
    setCopiedToken(null);
    setIsInviteUserOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emails = emailsText
      .split(/[\n,]+/)
      .map((em) => em.trim().toLowerCase())
      .filter((em) => em.length > 0 && em.includes('@'));

    if (emails.length === 0) return;

    setIsSubmitting(true);
    try {
      const results = await inviteUsers(emails, selectedRole, selectedTeamId);
      if (results && results.length > 0) {
        setCreatedInvitations(results);
      } else {
        handleClose();
      }
    } catch (err: any) {
      addToast(err?.message || 'Failed to send invitations', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyLink = async (token: string, email: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const link = `${origin}/login?invitationToken=${token}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedToken(token);
      addToast(`Invitation link copied for ${email}`, 'success');
      setTimeout(() => setCopiedToken(null), 2500);
    } catch (err) {
      addToast('Failed to copy link', 'error');
    }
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
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
                {createdInvitations.length > 0 ? 'Invitations Created!' : 'Invite Members to Workspace'}
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-slate-400">
                {createdInvitations.length > 0
                  ? 'Copy the invitation links below to share with your team members'
                  : 'Send invitations to join your organization'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-zinc-400 hover:text-zinc-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {createdInvitations.length > 0 ? (
          /* Success Screen: Link Copying */
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center gap-2.5 text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                Successfully generated invitation links for <strong>{createdInvitations.length}</strong> team member(s).
              </span>
            </div>

            <div className="space-y-2.5 max-h-60 overflow-y-auto divide-y divide-zinc-100 dark:divide-slate-800">
              {createdInvitations.map((inv) => {
                const origin = typeof window !== 'undefined' ? window.location.origin : '';
                const link = `${origin}/login?invitationToken=${inv.token}`;
                const isCopied = copiedToken === inv.token;

                return (
                  <div key={inv.id || inv.token} className="pt-2 first:pt-0 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-zinc-800 dark:text-slate-200">
                      <span>{inv.email}</span>
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => handleCopyLink(inv.token, inv.email)}
                        leftIcon={
                          isCopied ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )
                        }
                      >
                        {isCopied ? 'Copied!' : 'Copy Link'}
                      </Button>
                    </div>
                    <div className="p-2 bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded font-mono text-[10px] text-zinc-600 dark:text-slate-400 truncate select-all">
                      {link}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-slate-800">
              <Button type="button" variant="primary" size="sm" onClick={handleClose}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          /* Modal Form */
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
                  <option value="" className="bg-white dark:bg-slate-800 text-zinc-900 dark:text-white">
                    None (No specific squad)
                  </option>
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
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
                Generate Invitation Links
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
