import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { Play, Plus, Calendar, CheckCircle2 } from 'lucide-react';

export const SprintsPage: React.FC = () => {
  const { sprints, setIsCreateSprintOpen } = useUI();

  return (
    <div className="space-y-6">
      <PageHeader title="Sprint Management"
        subtitle="Plan sprint cycles, set duration, and track iteration velocity."
        actions={
          <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setIsCreateSprintOpen(true)}>
            Create Sprint
          </Button>
        }
      />

      <div className="px-4 sm:px-6 pb-6 space-y-4">
        {sprints.map(sprint => (
          <div key={sprint.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <h3 className="text-base sm:text-lg font-semibold text-slate-100 truncate">{sprint.name}</h3>
                <span className={`text-xs px-2.5 py-0.5 font-bold rounded-full shrink-0 ${
                  sprint.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-400'
                }`}>
                  {sprint.status}
                </span>
              </div>
              <p className="text-xs text-slate-400">{sprint.goal || 'No goal set'}</p>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-400 shrink-0">
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-indigo-400" /> {sprint.startDate || 'Aug 25'} - {sprint.endDate || 'Sep 08'}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
