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
      <PageHeader title="Pending Invitations"
        subtitle="Track active email invitations sent to prospective team members."
        actions={
          <Button variant="primary" leftIcon={<UserPlus className="w-4 h-4" />} onClick={() => setIsInviteUserOpen(true)}>
            Send Invitation
          </Button>
        }
      />

      <div className="px-4 sm:px-6 pb-6 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="divide-y divide-slate-800">
            {invitations.map(inv => (
              <div key={inv.id} className="py-3 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-8 h-8 bg-indigo-500/10 text-indigo-400 rounded-full flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-200 truncate">{inv.email}</div>
                    <div className="text-xs text-slate-400 truncate">Invited as {inv.role} • {inv.sentAt}</div>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0 self-end sm:self-auto">
                  <Button variant="ghost" size="sm" leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>Resend</Button>
                  <Button variant="ghost" size="sm" leftIcon={<XCircle className="w-3.5 h-3.5 text-rose-400" />}>Revoke</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
