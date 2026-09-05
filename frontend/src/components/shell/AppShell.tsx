import React, { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { CommandPalette } from './CommandPalette';
import { NotificationsDrawer } from './NotificationsDrawer';
import { QuickCreateModal } from './QuickCreateModal';
import { CreateSprintModal } from './CreateSprintModal';
import { CreateProjectModal } from './CreateProjectModal';
import { InviteUserModal } from './InviteUserModal';
import { IssueDetailDrawer } from '../issue/IssueDetailDrawer';
import { ToastContainer } from '../common/Toast';

interface AppShellProps {
  children: ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-900 flex font-sans antialiased selection:bg-zinc-900 selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <Topbar />
        <main className="flex-1 bg-[#fafafa] overflow-y-auto">{children}</main>
      </div>

      {/* Modals & Drawers */}
      <IssueDetailDrawer />
      <CommandPalette />
      <NotificationsDrawer />
      <QuickCreateModal />
      <CreateSprintModal />
      <CreateProjectModal />
      <InviteUserModal />
      <ToastContainer />
    </div>
  );
};
