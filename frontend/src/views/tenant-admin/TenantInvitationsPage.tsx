import React, { useState, useEffect, useCallback } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { Mail, UserPlus, Copy, XCircle, Check, Clock, Shield, Search } from 'lucide-react';
import { api } from '@/api/client';

interface InvitationItem {
  id: string;
  email: string;
  token: string;
  roleId?: string;
  teamId?: string;
  role?: { id: string; name: string };
  createdAt: string;
  expiresAt: string;
}

export const TenantInvitationsPage: React.FC = () => {
  const { setIsInviteUserOpen, addToast } = useUI();
  const [invitations, setInvitations] = useState<InvitationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchInvitations = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await api.get('/tenant/invitations');
      if (Array.isArray(data)) {
        setInvitations(data);
      }
    } catch (err: any) {
      console.error('Failed to load tenant invitations:', err);
      addToast('Failed to load pending invitations', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchInvitations();
  }, [fetchInvitations]);

  const handleCopyLink = async (inv: InvitationItem) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const link = `${origin}/login?invitationToken=${inv.token}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(inv.id);
      addToast(`Invitation link copied for ${inv.email}`, 'success');
      setTimeout(() => setCopiedId(null), 2500);
    } catch (err) {
      addToast('Failed to copy link to clipboard', 'error');
    }
  };

  const handleRevoke = async (invitationId: string, email: string) => {
    try {
      await api.delete(`/tenant/invitations/${invitationId}`);
      setInvitations((prev) => prev.filter((i) => i.id !== invitationId));
      addToast(`Revoked invitation for ${email}`, 'warning');
    } catch (err: any) {
      addToast(err?.message || 'Failed to revoke invitation', 'error');
    }
  };

  const filteredInvitations = invitations.filter((inv) =>
    inv.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.role?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        title="Pending Invitations"
        subtitle="Track, copy, and manage active workspace invitation links sent to prospective team members."
        actions={
          <Button
            variant="primary"
            leftIcon={<UserPlus className="w-4 h-4" />}
            onClick={() => setIsInviteUserOpen(true)}
          >
            Send Invitation
          </Button>
        }
      />

      <div className="px-4 sm:px-6 py-6 space-y-6">
        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search by email or assigned role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-lg text-xs text-zinc-900 dark:text-slate-100 placeholder-zinc-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-zinc-400 dark:text-slate-500">
              Loading invitations...
            </div>
          ) : filteredInvitations.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Mail className="w-8 h-8 mx-auto text-zinc-300 dark:text-slate-600" />
              <div className="text-xs font-medium text-zinc-700 dark:text-slate-300">
                {searchQuery ? 'No invitations matching search criteria' : 'No pending invitations'}
              </div>
              <p className="text-[11px] text-zinc-400 dark:text-slate-500">
                {searchQuery ? 'Try another keyword' : 'Invite your teammates to collaborate on this workspace.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 dark:divide-slate-800">
              {filteredInvitations.map((inv) => {
                const isCopied = copiedId === inv.id;
                const formattedDate = new Date(inv.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });
                const roleName = inv.role?.name || 'Member';

                return (
                  <div
                    key={inv.id}
                    className="py-3 px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50 dark:hover:bg-slate-800/60 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-8 h-8 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-zinc-900 dark:text-slate-100 truncate">
                          {inv.email}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 font-medium text-zinc-700 dark:text-slate-300">
                            <Shield className="w-3 h-3 text-blue-500" />
                            {roleName}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1 text-[11px] text-zinc-400 dark:text-slate-500">
                            <Clock className="w-3 h-3" /> Sent on {formattedDate}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => handleCopyLink(inv)}
                        leftIcon={
                          isCopied ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )
                        }
                      >
                        {isCopied ? 'Link Copied!' : 'Copy Link'}
                      </Button>
                      <Button
                        variant="destructive"
                        size="xs"
                        onClick={() => handleRevoke(inv.id, inv.email)}
                        leftIcon={<XCircle className="w-3 h-3 text-rose-500" />}
                      >
                        Revoke
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
