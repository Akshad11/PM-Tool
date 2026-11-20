import React, { useState, useMemo } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { Plus, Kanban, ArrowDown, Filter, Calendar } from 'lucide-react';
import { IssueCard } from '@/components/issue/IssueCard';
import { Issue, IssueStatus } from '@/types';

export const BoardPage: React.FC = () => {
  const {
    issues,
    sprints,
    updateIssue,
    setIsQuickCreateOpen,
    activeProjectId,
    projects,
    hasPermission,
    authRole,
  } = useUI();
  const [draggedIssueId, setDraggedIssueId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<IssueStatus | null>(null);
  const [dragOverIssueId, setDragOverIssueId] = useState<string | null>(null);
  const [selectedSprintFilter, setSelectedSprintFilter] = useState<string>('ACTIVE');

  const canEdit =
    hasPermission('issue.update') ||
    hasPermission('EDIT_ISSUES') ||
    authRole === 'TENANT_ADMIN' ||
    authRole === 'SUPER_ADMIN';

  const columns: { title: string; status: IssueStatus; color: string; activeGlow: string }[] = [
    { title: 'TO DO', status: 'TODO', color: 'border-slate-700', activeGlow: 'ring-slate-400/30' },
    { title: 'IN PROGRESS', status: 'IN_PROGRESS', color: 'border-indigo-500/50', activeGlow: 'ring-indigo-500/40' },
    { title: 'IN REVIEW', status: 'IN_REVIEW', color: 'border-amber-500/50', activeGlow: 'ring-amber-500/40' },
    { title: 'DONE', status: 'DONE', color: 'border-emerald-500/50', activeGlow: 'ring-emerald-500/40' },
  ];

  const activeProject = projects.find((p) => p.id === activeProjectId);
  const projectSprints = useMemo(
    () => sprints.filter((s) => s.projectId === activeProjectId),
    [sprints, activeProjectId]
  );
  const activeSprint = useMemo(
    () => projectSprints.find((s) => s.status === 'ACTIVE'),
    [projectSprints]
  );

  const boardIssues = useMemo(() => {
    let list = issues.filter((i) => i.projectId === activeProjectId);
    if (selectedSprintFilter === 'ACTIVE') {
      if (activeSprint) {
        list = list.filter((i) => i.sprintId === activeSprint.id);
      }
    } else if (selectedSprintFilter === 'BACKLOG') {
      list = list.filter((i) => !i.sprintId);
    } else if (selectedSprintFilter !== 'ALL') {
      list = list.filter((i) => i.sprintId === selectedSprintFilter);
    }
    return list;
  }, [issues, activeProjectId, selectedSprintFilter, activeSprint]);

  const handleDragStart = (e: React.DragEvent, issue: Issue) => {
    if (!canEdit) return;
    setDraggedIssueId(issue.id);
    e.dataTransfer.setData('text/plain', issue.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedIssueId(null);
    setDragOverColumn(null);
    setDragOverIssueId(null);
  };

  const handleColumnDragOver = (e: React.DragEvent, status: IssueStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== status) {
      setDragOverColumn(status);
    }
  };

  const handleColumnDragLeave = (e: React.DragEvent, status: IssueStatus) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    if (dragOverColumn === status) {
      setDragOverColumn(null);
    }
  };

  const handleColumnDrop = async (e: React.DragEvent, targetStatus: IssueStatus) => {
    e.preventDefault();
    const issueId = e.dataTransfer.getData('text/plain') || draggedIssueId;
    handleDragEnd();

    if (!issueId) return;
    const targetIssue = issues.find((i) => i.id === issueId);
    if (!targetIssue) return;

    if (targetIssue.status !== targetStatus) {
      await updateIssue(issueId, { status: targetStatus });
    }
  };

  const handleCardDrop = async (e: React.DragEvent, targetCard: Issue) => {
    e.preventDefault();
    e.stopPropagation();
    const issueId = e.dataTransfer.getData('text/plain') || draggedIssueId;
    handleDragEnd();

    if (!issueId || issueId === targetCard.id) return;
    const draggedIssue = issues.find((i) => i.id === issueId);
    if (!draggedIssue) return;

    // Calculate position
    const colIssues = boardIssues
      .filter((i) => i.status === targetCard.status && i.id !== issueId)
      .sort((a, b) => (a.position || 0) - (b.position || 0));

    const targetIndex = colIssues.findIndex((i) => i.id === targetCard.id);
    let newPosition = targetCard.position || 1000;

    if (targetIndex === 0) {
      newPosition = Math.max(1, (targetCard.position || 1000) / 2);
    } else {
      const prevCard = colIssues[targetIndex - 1];
      newPosition = ((prevCard.position || 0) + (targetCard.position || 1000)) / 2;
    }

    await updateIssue(issueId, {
      status: targetCard.status,
      position: newPosition,
    });
  };

  if (!activeProject) {
    return (
      <div className="p-8 text-center max-w-md mx-auto my-12 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-2xl shadow-2xs">
        <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center mx-auto mb-3">
          <Kanban className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-zinc-900 dark:text-slate-100">No Project Assigned</h3>
        <p className="text-xs text-zinc-500 dark:text-slate-400 mt-1 mb-4 leading-relaxed">
          You have not been granted permission to access any projects yet. Please contact your Workspace Administrator to request access.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={activeProject ? `${activeProject.name} Board` : 'Active Sprint Board'}
        subtitle="Drag and drop cards across swimlanes to update real-time sprint status."
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 px-2.5 py-1.5 rounded-lg shadow-sm">
              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
              <select
                value={selectedSprintFilter}
                onChange={(e) => setSelectedSprintFilter(e.target.value)}
                className="text-xs bg-transparent text-zinc-800 dark:text-zinc-200 focus:outline-none cursor-pointer"
              >
                <option value="ACTIVE">{activeSprint ? `Active: ${activeSprint.name}` : 'Active Sprint (None)'}</option>
                <option value="ALL">All Project Issues</option>
                <option value="BACKLOG">Backlog Only</option>
                {projectSprints.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.status})</option>
                ))}
              </select>
            </div>
            {canEdit && (
              <Button
                variant="primary"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => setIsQuickCreateOpen(true)}
              >
                Add Card
              </Button>
            )}
          </div>
        }
      />

      <div className="px-4 sm:px-6 pb-6">
        <div className="flex md:grid md:grid-cols-4 gap-4 overflow-x-auto pb-4 min-w-0">
          {columns.map((col) => {
            const colIssues = boardIssues
              .filter((i) => i.status === col.status)
              .sort((a, b) => (a.position || 0) - (b.position || 0));
            const isColumnTargeted = dragOverColumn === col.status;

            return (
              <div
                key={col.status}
                onDragOver={(e) => handleColumnDragOver(e, col.status)}
                onDragLeave={(e) => handleColumnDragLeave(e, col.status)}
                onDrop={(e) => handleColumnDrop(e, col.status)}
                className={`bg-zinc-100/70 dark:bg-slate-900/80 border-t-2 ${col.color} border-x border-b border-zinc-200 dark:border-slate-800 rounded-xl p-3 flex flex-col min-h-[550px] w-[280px] shrink-0 md:w-auto md:shrink transition-all duration-150 ${isColumnTargeted
                    ? `ring-2 ${col.activeGlow} bg-zinc-200/80 dark:bg-slate-800 border-zinc-300 dark:border-slate-700`
                    : ''
                  }`}
              >
                <div className="flex items-center justify-between px-2 py-2 mb-3 select-none">
                  <span className="text-xs font-bold text-zinc-700 dark:text-slate-300 tracking-wider">
                    {col.title}
                  </span>
                  <span className="text-xs font-mono font-semibold px-2 py-0.5 bg-zinc-200 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 rounded-full">
                    {colIssues.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1 flex flex-col">
                  {colIssues.map((issue) => (
                    <div
                      key={issue.id}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (draggedIssueId && draggedIssueId !== issue.id) {
                          setDragOverIssueId(issue.id);
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverIssueId === issue.id) {
                          setDragOverIssueId(null);
                        }
                      }}
                      onDrop={(e) => handleCardDrop(e, issue)}
                      className="relative transition-all"
                    >
                      {dragOverIssueId === issue.id && (
                        <div className="absolute -top-1.5 inset-x-0 h-1 bg-indigo-500 rounded-full shadow-sm z-10 animate-pulse" />
                      )}
                      <IssueCard
                        issue={issue}
                        isDragging={draggedIssueId === issue.id}
                        onDragStart={handleDragStart}
                        onDragEnd={handleDragEnd}
                      />
                    </div>
                  ))}

                  {/* Empty state or Drop target placeholder */}
                  {colIssues.length === 0 && !isColumnTargeted && (
                    <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-lg p-6 text-center text-xs text-slate-500 select-none">
                      <Kanban className="w-6 h-6 text-slate-700 mb-2" />
                      <span>No issues in {col.title}</span>
                      <span className="text-[10px] text-slate-600 mt-0.5">Drag cards here</span>
                    </div>
                  )}

                  {isColumnTargeted && (
                    <div className="border-2 border-dashed border-indigo-400/60 bg-indigo-500/10 rounded-lg p-4 text-center text-xs font-semibold text-indigo-300 flex items-center justify-center gap-1.5 transition-all mt-auto animate-pulse">
                      <ArrowDown className="w-3.5 h-3.5" />
                      <span>Drop to set status to {col.title}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
