import React from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { BarChart3, TrendingUp, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Analytics"
        subtitle="Sprint velocity, burn-down trends, and issue distribution reports."
      />

      <div className="px-4 sm:px-6 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm">
              <TrendingUp className="w-4 h-4" /> Velocity Chart
            </div>
            <div className="h-40 bg-slate-950 rounded-lg flex items-end justify-between p-4 border border-slate-800">
              <div className="w-8 bg-indigo-500/40 rounded-t h-1/2"></div>
              <div className="w-8 bg-indigo-500/60 rounded-t h-3/4"></div>
              <div className="w-8 bg-indigo-500/80 rounded-t h-2/3"></div>
              <div className="w-8 bg-indigo-500 rounded-t h-5/6"></div>
            </div>
            <div className="text-xs text-slate-400 text-center">Average Velocity: 34 Story Points / Sprint</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
              <CheckCircle2 className="w-4 h-4" /> Resolution Rate
            </div>
            <div className="h-40 bg-slate-950 rounded-lg flex items-center justify-center border border-slate-800">
              <div className="text-3xl font-extrabold text-emerald-400">92.4%</div>
            </div>
            <div className="text-xs text-slate-400 text-center">Issues completed on schedule</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
              <Layers className="w-4 h-4" /> Issue Distribution
            </div>
            <div className="h-40 bg-slate-950 rounded-lg p-4 border border-slate-800 space-y-3 flex flex-col justify-center">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300"><span>Features</span><span>55%</span></div>
                <div className="h-1.5 bg-indigo-500 rounded-full w-full"></div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300"><span>Bugs</span><span>25%</span></div>
                <div className="h-1.5 bg-rose-500 rounded-full w-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
