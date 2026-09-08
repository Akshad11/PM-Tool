import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { Mail, UserPlus, RefreshCw, XCircle } from 'lucide-react';

export const TenantInvitationsPage: React.FC = () => {
  const { setIsInviteUserOpen } = useUI();

  const invitations = [
    { id: 'inv-1', email: 'sarah.connor@acme.com', role: 'Project Manager', sentAt: 'Aug 27, 2026' },
    { id: 'inv-2', email: 'alex.vance@acme.com', role: 'Developer', sentAt: 'Aug 28, 2026' }
  ];

  return (
    <div>
      <PageHeader
        title="Pending Invitations"
        subtitle="Track active email invitations sent to prospective team members."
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
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs">
          <div className="divide-y divide-zinc-100 dark:divide-slate-800">
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="py-3 px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50 dark:hover:bg-slate-800/60 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-8 h-8 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-zinc-900 dark:text-slate-100 truncate">{inv.email}</div>
                    <div className="text-xs text-zinc-500 dark:text-slate-400 truncate">
                      Invited as <span className="font-medium text-zinc-700 dark:text-slate-300">{inv.role}</span> • {inv.sentAt}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0 self-end sm:self-auto">
                  <Button variant="secondary" size="xs" leftIcon={<RefreshCw className="w-3 h-3" />}>
                    Resend
                  </Button>
                  <Button variant="destructive" size="xs" leftIcon={<XCircle className="w-3 h-3 text-rose-500" />}>
                    Revoke
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
