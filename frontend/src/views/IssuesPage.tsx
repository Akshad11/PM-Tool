import React, { useState } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { Plus, Search, Filter } from 'lucide-react';
import { DataTable, ColumnDef } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { IssueTypeIcon } from '@/components/common/IssueTypeIcon';
import { UserAvatar } from '@/components/common/UserAvatar';

export const IssuesPage: React.FC = () => {
  const { issues, projects, currentUser, authRole, setSelectedIssueId, setIsQuickCreateOpen } = useUI();
  const [search, setSearch] = useState('');

  const isEmployee = authRole === 'USER';
  // If employee, strictly only show issues/bugs/tasks assigned to them
  const scopedIssues = isEmployee
    ? issues.filter(i => i.assigneeId === currentUser?.id || i.subtasks?.some((st: any) => st.assigneeId === currentUser?.id))
    : issues;

  const filtered = scopedIssues.filter(i => i.title.toLowerCase().includes(search.toLowerCase()) || i.key.toLowerCase().includes(search.toLowerCase()));

  
  const columns: ColumnDef<any>[] = [
    { key: 'key', header: 'Key', render: (row: any) => <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">{row.key}</span> },
    { key: 'type', header: 'Type', render: (row: any) => <IssueTypeIcon type={row.type} /> },
    { key: 'title', header: 'Title', render: (row: any) => <span className="font-medium text-zinc-800 dark:text-slate-200">{row.title}</span> },
    { key: 'priority', header: 'Priority', render: (row: any) => <PriorityBadge priority={row.priority} /> },
    { key: 'status', header: 'Status', render: (row: any) => <StatusBadge status={row.status} /> },
    { key: 'assignee', header: 'Assignee', render: (row: any) => <UserAvatar name={row.assigneeName || 'Unassigned'} size="xs" /> }
  ];


  return (
    <div className="space-y-6">
      <PageHeader
        title={isEmployee ? "My Assigned Work Items" : "All Issues"}
        subtitle={isEmployee ? "Stories, tasks, and bugs assigned to you." : "Comprehensive issue list across all modules and releases."}
        actions={
          projects.length > 0 ? (
            <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsQuickCreateOpen(true)}>
              Create Issue
            </Button>
          ) : undefined
        }
      />

      <div className="px-4 sm:px-6 pb-6">
        <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 space-y-4 shadow-2xs transition-colors">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search issues by key or title..."
                className="w-full bg-zinc-50 dark:bg-slate-950 border border-zinc-200 dark:border-slate-800 text-zinc-900 dark:text-slate-200 text-xs rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          <DataTable
            columns={columns}
            data={filtered}
            onRowClick={(row) => setSelectedIssueId(row.id)}
            emptyTitle="No issues found"
            emptyDescription={
              projects.length === 0
                ? "You are not assigned to any projects yet. Please contact your Workspace Administrator."
                : "No matching work items found."
            }
          />
        </div>
      </div>
    </div>
  );
};
