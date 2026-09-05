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
  const { issues, setSelectedIssueId, setIsQuickCreateOpen } = useUI();
  const [search, setSearch] = useState('');

  const filtered = issues.filter(i => i.title.toLowerCase().includes(search.toLowerCase()) || i.key.toLowerCase().includes(search.toLowerCase()));

  
  const columns: ColumnDef<any>[] = [
    { key: 'key', header: 'Key', render: (row: any) => <span className="font-mono text-xs font-bold text-indigo-400">{row.key}</span> },
    { key: 'type', header: 'Type', render: (row: any) => <IssueTypeIcon type={row.type} /> },
    { key: 'title', header: 'Title', render: (row: any) => <span className="font-medium text-slate-200">{row.title}</span> },
    { key: 'priority', header: 'Priority', render: (row: any) => <PriorityBadge priority={row.priority} /> },
    { key: 'status', header: 'Status', render: (row: any) => <StatusBadge status={row.status} /> },
    { key: 'assignee', header: 'Assignee', render: (row: any) => <UserAvatar name={row.assigneeName || 'Unassigned'} size="xs" /> }
  ];


  return (
    <div className="space-y-6">
      <PageHeader title="All Issues"
        subtitle="Comprehensive issue list across all modules and releases."
        actions={
          <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsQuickCreateOpen(true)}>
            Create Issue
          </Button>
        }
      />

      <div className="px-4 sm:px-6 pb-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search issues by key or title..."
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <DataTable
            columns={columns}
            data={filtered}
            onRowClick={(row) => setSelectedIssueId(row.id)}
          />
        </div>
      </div>
    </div>
  );
};
