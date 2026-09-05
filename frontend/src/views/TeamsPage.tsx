import React from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { Users, Plus, Shield } from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';

export const TeamsPage: React.FC = () => {
  const { teams } = useUI();

  return (
    <div className="space-y-6">
      <PageHeader title="Teams"
        subtitle="Cross-functional engineering and product design squads."
      />

      <div className="px-4 sm:px-6 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {teams.map(team => (
            <div key={team.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600/20 text-indigo-400 rounded-lg flex items-center justify-center font-bold shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-slate-100 truncate">{team.name}</h3>
                  <span className="text-xs text-slate-400">{team.memberIds?.length || 4} members</span>
                </div>
              </div>
              <p className="text-xs text-slate-400">{team.description || 'Core engineering team working on features and architecture.'}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
