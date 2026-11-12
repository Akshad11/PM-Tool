import React, { useState, useEffect } from 'react';
import { useUI } from '@/context/UIContext';
import { PageHeader } from '@/components/common/PageHeader';
import { api } from '@/api/client';
import {
  BarChart3,
  TrendingUp,
  CheckCircle2,
  Clock,
  Layers,
  Users,
  FolderKanban,
  UserCheck,
  AlertTriangle,
  BookOpen,
  CheckSquare,
  Bug,
  Search,
  Filter,
} from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { IssueTypeIcon } from '@/components/common/IssueTypeIcon';

export const ReportsPage: React.FC = () => {
  const { currentUser, issues, sprints, projects, teams, users } = useUI();

  const isAdmin =
    currentUser?.authRole === 'TENANT_ADMIN' ||
    currentUser?.authRole === 'SUPER_ADMIN' ||
    (currentUser?.role && currentUser?.role.toLowerCase().includes('admin'));

  // Admin View State: 'teams' | 'employees' | 'projects'
  const [activeTab, setActiveTab] = useState<'teams' | 'employees' | 'projects'>('teams');
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [serverAnalytics, setServerAnalytics] = useState<{
    teamStats: any[];
    employeeStats: any[];
    projectStats: any[];
  } | null>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      setIsLoadingAnalytics(true);
      api
        .get('/reports/analytics')
        .then((res: any) => {
          if (res) setServerAnalytics(res);
        })
        .catch(() => {
          // Graceful fallback to client-computed stats if endpoint unavailable
        })
        .finally(() => setIsLoadingAnalytics(false));
    }
  }, [isAdmin]);

  // ─────────────────────────────────────────────────────────────────────────────
  // EMPLOYEE COMPUTATIONS (Strictly Personal Metrics)
  // ─────────────────────────────────────────────────────────────────────────────
  const myIssues = issues.filter((i) => i.assigneeId === currentUser?.id);
  const myDoneIssues = myIssues.filter((i) => i.status === 'DONE');
  const myInProgressIssues = myIssues.filter(
    (i) => i.status === 'IN_PROGRESS' || i.status === 'IN_REVIEW',
  );
  const myTodoIssues = myIssues.filter((i) => i.status === 'TODO');

  const myTotalStoryPoints = myIssues.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
  const myCompletedPoints = myDoneIssues.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
  const myRemainingHours = myIssues
    .filter((i) => i.status !== 'DONE')
    .reduce((sum, i) => sum + (Number(i.remainingHours) || 0), 0);

  const myCompletionRate =
    myIssues.length > 0 ? Math.round((myDoneIssues.length / myIssues.length) * 100) : 0;

  // Personal Velocity across past completed sprints
  const completedSprints = sprints.filter((s) => s.status === 'COMPLETED');
  const sprintVelocityData = completedSprints.slice(-4).map((s) => {
    const sIssues = issues.filter((i) => i.sprintId === s.id && i.assigneeId === currentUser?.id);
    const committed = sIssues.reduce((acc, i) => acc + (i.storyPoints || 0), 0);
    const completed = sIssues
      .filter((i) => i.status === 'DONE')
      .reduce((acc, i) => acc + (i.storyPoints || 0), 0);
    return { name: s.name, committed, completed };
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // TENANT ADMIN COMPUTATIONS (Aggregate Fallbacks)
  // ─────────────────────────────────────────────────────────────────────────────
  const adminTeams =
    serverAnalytics?.teamStats ||
    teams.map((t) => {
      const teamIssues = issues.filter((i) => (t as any).memberIds?.includes(i.assigneeId));
      const done = teamIssues.filter((i) => i.status === 'DONE');
      return {
        id: t.id,
        name: t.name,
        description: t.description,
        memberCount: (t as any).memberCount || 3,
        totalIssues: teamIssues.length,
        completedIssues: done.length,
        completedPoints: done.reduce((sum, i) => sum + (i.storyPoints || 0), 0),
        openBugs: teamIssues.filter((i) => i.type === 'BUG' && i.status !== 'DONE').length,
      };
    });

  const adminEmployees =
    serverAnalytics?.employeeStats ||
    users.map((u) => {
      const uIssues = issues.filter((i) => i.assigneeId === u.id);
      const done = uIssues.filter((i) => i.status === 'DONE');
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        jobTitle: u.role || 'Developer',
        department: 'Engineering',
        totalAssigned: uIssues.length,
        completed: done.length,
        inProgress: uIssues.filter((i) => i.status === 'IN_PROGRESS' || i.status === 'IN_REVIEW').length,
        openBugs: uIssues.filter((i) => i.type === 'BUG' && i.status !== 'DONE').length,
        completedPoints: done.reduce((sum, i) => sum + (i.storyPoints || 0), 0),
        remainingHours: uIssues.filter((i) => i.status !== 'DONE').reduce((sum, i) => sum + (Number(i.remainingHours) || 0), 0),
      };
    });

  const filteredEmployees = adminEmployees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(employeeSearch.toLowerCase()) ||
      emp.email.toLowerCase().includes(employeeSearch.toLowerCase()) ||
      (emp.jobTitle && emp.jobTitle.toLowerCase().includes(employeeSearch.toLowerCase())),
  );

  const adminProjects =
    serverAnalytics?.projectStats ||
    projects.map((p) => {
      const pIssues = issues.filter((i) => i.projectId === p.id);
      const done = pIssues.filter((i) => i.status === 'DONE');
      return {
        id: p.id,
        name: p.name,
        key: p.key,
        totalIssues: pIssues.length,
        featuresCount: pIssues.filter((i) => i.type === 'FEATURE').length,
        storiesCount: pIssues.filter((i) => i.type === 'STORY').length,
        tasksCount: pIssues.filter((i) => i.type === 'TASK').length,
        bugsCount: pIssues.filter((i) => i.type === 'BUG').length,
        completionPercentage: pIssues.length > 0 ? Math.round((done.length / pIssues.length) * 100) : 0,
        activeSprintsCount: sprints.filter((s) => s.projectId === p.id && s.status === 'ACTIVE').length,
      };
    });

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER: EMPLOYEE VIEW
  // ─────────────────────────────────────────────────────────────────────────────
  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="My Sprint Performance & Workload"
          subtitle="Personal velocity, assigned work items, and completion tracking."
        />

        <div className="px-4 sm:px-6 pb-8 space-y-6">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-slate-100">
                    {myCompletedPoints} <span className="text-xs text-zinc-400 font-normal">pts</span>
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-slate-400">Completed Velocity</div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-slate-100">
                    {myCompletionRate}%
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-slate-400">Task Completion Rate</div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center shrink-0">
                  <CheckSquare className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-slate-100">
                    {myIssues.length}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-slate-400">My Assigned Items</div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-lg flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-slate-100">
                    {myRemainingHours} <span className="text-xs text-zinc-400 font-normal">hrs</span>
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-slate-400">Remaining Effort</div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Personal Velocity Trend */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-slate-100 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-500" /> Personal Velocity Trend
                </h3>
                <span className="text-xs text-zinc-400">Last {Math.max(1, sprintVelocityData.length)} Sprints</span>
              </div>

              {sprintVelocityData.length > 0 ? (
                <div className="h-44 bg-zinc-50/50 dark:bg-slate-950/50 rounded-lg p-4 border border-zinc-200/80 dark:border-slate-800/80 flex items-end justify-around gap-4">
                  {sprintVelocityData.map((s, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-1.5 flex-1 max-w-[80px]">
                      <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                        {s.completed} pts
                      </div>
                      <div className="w-full bg-zinc-200 dark:bg-slate-800 rounded-t h-28 flex items-end overflow-hidden">
                        <div
                          className="w-full bg-indigo-500 dark:bg-indigo-600 rounded-t transition-all duration-500"
                          style={{
                            height: `${Math.min(100, Math.max(15, (s.completed / (s.committed || 1)) * 100))}%`,
                          }}
                        />
                      </div>
                      <span className="text-[10px] text-zinc-500 dark:text-slate-400 truncate max-w-full">
                        {s.name}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-44 bg-zinc-50/50 dark:bg-slate-950/50 rounded-lg border border-zinc-200/80 dark:border-slate-800/80 flex items-center justify-center text-xs text-zinc-400">
                  Complete sprint iterations to generate historical velocity metrics.
                </div>
              )}
            </div>

            {/* Task Status Distribution */}
            <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-2xs">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-slate-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-500" /> My Status Distribution
              </h3>

              <div className="space-y-3 pt-2">
                <div>
                  <div className="flex justify-between text-xs mb-1 text-zinc-600 dark:text-slate-300">
                    <span>Completed (Done)</span>
                    <span className="font-semibold text-emerald-600">{myDoneIssues.length}</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{
                        width: `${myIssues.length ? (myDoneIssues.length / myIssues.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1 text-zinc-600 dark:text-slate-300">
                    <span>In Progress / Review</span>
                    <span className="font-semibold text-blue-600">{myInProgressIssues.length}</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all"
                      style={{
                        width: `${myIssues.length ? (myInProgressIssues.length / myIssues.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1 text-zinc-600 dark:text-slate-300">
                    <span>To Do (Backlog / Planned)</span>
                    <span className="font-semibold text-zinc-500">{myTodoIssues.length}</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-zinc-400 dark:bg-slate-600 rounded-full transition-all"
                      style={{
                        width: `${myIssues.length ? (myTodoIssues.length / myIssues.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Active Work Breakdown List */}
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-slate-100">
              Assigned Work Items ({myIssues.length})
            </h3>

            {myIssues.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-400">
                You currently have no tasks or user stories assigned in your active projects.
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 dark:divide-slate-800">
                {myIssues.map((issue) => (
                  <div
                    key={issue.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <IssueTypeIcon type={issue.type} />
                      <div className="min-w-0 flex-1">
                        <span className="text-xs text-indigo-600 dark:text-indigo-400 font-mono font-medium mr-2">
                          {issue.key}
                        </span>
                        <span className="text-sm font-medium text-zinc-800 dark:text-slate-200">
                          {issue.title}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                      <span className="text-xs font-mono font-semibold text-zinc-600 dark:text-slate-300 bg-zinc-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                        {issue.storyPoints || 0} pts
                      </span>
                      <PriorityBadge priority={issue.priority} />
                      <StatusBadge status={issue.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER: TENANT ADMIN VIEW (Teams, Employees, Projects Multi-Dimensional)
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspace Reports & Analytics"
        subtitle="Cross-project velocity, team capacity, and employee workload intelligence."
      />

      <div className="px-4 sm:px-6 pb-8 space-y-6">
        {/* Navigation Tabs Switcher */}
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('teams')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'teams'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" /> By Teams
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('employees')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'employees'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-slate-200'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" /> By Employees
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'projects'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-zinc-100 dark:bg-slate-800 text-zinc-600 dark:text-slate-400 hover:text-zinc-900 dark:hover:text-slate-200'
              }`}
            >
              <FolderKanban className="w-3.5 h-3.5" /> By Projects
            </button>
          </div>
        </div>

        {/* ─── TAB 1: TEAM-WISE ANALYTICS ─── */}
        {activeTab === 'teams' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {adminTeams.map((team) => (
                <div
                  key={team.id}
                  className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-4 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-slate-100">
                        {team.name}
                      </h4>
                      <p className="text-xs text-zinc-500 dark:text-slate-400 line-clamp-1">
                        {team.description || `${team.memberCount} active engineers`}
                      </p>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-200 dark:border-indigo-900">
                      {team.completedPoints || 0} pts delivered
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-2 border-y border-zinc-100 dark:border-slate-800 text-center">
                    <div>
                      <div className="text-base font-bold text-zinc-900 dark:text-slate-100">
                        {team.totalIssues}
                      </div>
                      <div className="text-[10px] text-zinc-400">Total Work</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                        {team.completedIssues}
                      </div>
                      <div className="text-[10px] text-zinc-400">Completed</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-rose-600 dark:text-rose-400">
                        {team.openBugs || 0}
                      </div>
                      <div className="text-[10px] text-zinc-400">Open Bugs</div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-zinc-500">
                      <span>Team Completion</span>
                      <span className="font-semibold text-zinc-700 dark:text-slate-300">
                        {team.totalIssues > 0
                          ? Math.round((team.completedIssues / team.totalIssues) * 100)
                          : 0}
                        %
                      </span>
                    </div>
                    <div className="w-full h-2 bg-zinc-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{
                          width: `${
                            team.totalIssues > 0
                              ? Math.round((team.completedIssues / team.totalIssues) * 100)
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {adminTeams.length === 0 && (
              <div className="py-12 text-center text-xs text-zinc-400 bg-white dark:bg-slate-900 rounded-xl border border-zinc-200 dark:border-slate-800">
                No teams configured yet. Create teams to view aggregate team velocity and capacity.
              </div>
            )}
          </div>
        )}

        {/* ─── TAB 2: EMPLOYEE-WISE ANALYTICS ─── */}
        {activeTab === 'employees' && (
          <div className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-slate-100">
                Developer Workload & Velocity Ledger
              </h3>
              <div className="relative max-w-xs w-full">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Filter by employee name, role..."
                  value={employeeSearch}
                  onChange={(e) => setEmployeeSearch(e.target.value)}
                  className="w-full h-8 pl-8 pr-3 text-xs bg-zinc-50 dark:bg-slate-800 border border-zinc-200 dark:border-slate-700 rounded-lg text-zinc-900 dark:text-slate-100 focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-slate-800 text-zinc-500 font-semibold">
                    <th className="pb-2.5">Employee</th>
                    <th className="pb-2.5">Job Title</th>
                    <th className="pb-2.5 text-center">Assigned</th>
                    <th className="pb-2.5 text-center">Completed</th>
                    <th className="pb-2.5 text-center">Delivered Pts</th>
                    <th className="pb-2.5 text-center">Remaining Hrs</th>
                    <th className="pb-2.5 text-center">Open Bugs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-slate-800">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-zinc-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-3 flex items-center gap-2.5">
                        <UserAvatar name={emp.name} size="sm" />
                        <div>
                          <div className="font-semibold text-zinc-900 dark:text-slate-100">
                            {emp.name}
                          </div>
                          <div className="text-[10px] text-zinc-400">{emp.email}</div>
                        </div>
                      </td>
                      <td className="py-3 text-zinc-600 dark:text-slate-300">{emp.jobTitle}</td>
                      <td className="py-3 text-center font-bold text-zinc-800 dark:text-slate-200">
                        {emp.totalAssigned}
                      </td>
                      <td className="py-3 text-center font-bold text-emerald-600">
                        {emp.completed}
                      </td>
                      <td className="py-3 text-center font-bold text-indigo-600">
                        {emp.completedPoints} pts
                      </td>
                      <td className="py-3 text-center text-zinc-500 font-mono">
                        {emp.remainingHours || 0}h
                      </td>
                      <td className="py-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded font-bold ${
                            emp.openBugs > 0
                              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'
                              : 'text-zinc-400'
                          }`}
                        >
                          {emp.openBugs}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─── TAB 3: PROJECT-WISE ANALYTICS ─── */}
        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {adminProjects.map((proj) => (
              <div
                key={proj.id}
                className="bg-white dark:bg-slate-900 border border-zinc-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-mono font-bold flex items-center justify-center text-xs">
                      {proj.key}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-slate-100">
                        {proj.name}
                      </h4>
                      <p className="text-[11px] text-zinc-400">
                        {proj.activeSprintsCount} active sprint(s)
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                    {proj.completionPercentage}% Done
                  </span>
                </div>

                {/* Breakdown Badges */}
                <div className="grid grid-cols-4 gap-2 text-center text-xs py-2 bg-zinc-50/70 dark:bg-slate-950/50 rounded-lg border border-zinc-200/60 dark:border-slate-800/60">
                  <div>
                    <div className="text-xs font-bold text-amber-600">{proj.featuresCount}</div>
                    <div className="text-[10px] text-zinc-400">Features</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-blue-600">{proj.storiesCount}</div>
                    <div className="text-[10px] text-zinc-400">Stories</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-emerald-600">{proj.tasksCount}</div>
                    <div className="text-[10px] text-zinc-400">Tasks</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-rose-600">{proj.bugsCount}</div>
                    <div className="text-[10px] text-zinc-400">Bugs</div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="w-full h-2 bg-zinc-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${proj.completionPercentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-zinc-400">
                    <span>{proj.totalIssues} total items logged</span>
                    <span>Rollup Progress</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
