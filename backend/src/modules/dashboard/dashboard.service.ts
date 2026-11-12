import { Injectable, ForbiddenException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class DashboardService {
  constructor(private readonly db: DatabaseService) {}

  async getEmployeeProjectIds(userId: string, tenantId: string): Promise<string[] | null> {
    const userRoles = await this.db.userRole.findMany({
      where: { userId },
      include: { role: true },
    });
    for (const ur of userRoles) {
      const code = (ur.role.code || '').toLowerCase();
      const name = (ur.role.name || '').toLowerCase();
      if (
        code.includes('admin') ||
        name.includes('admin') ||
        code.includes('owner') ||
        name.includes('owner')
      ) {
        return null; // Admin has workspace-wide access
      }
    }
    const tenant = await this.db.tenant.findUnique({
      where: { id: tenantId },
      select: { ownerEmail: true },
    });
    const user = await this.db.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });
    if (tenant && user && tenant.ownerEmail === user.email) {
      return null;
    }

    const memberships = await this.db.projectMember.findMany({
      where: { userId },
      select: { projectId: true },
    });
    return memberships.map((m: any) => m.projectId);
  }

  async getUserDashboard(tenantId: string, userId: string) {
    const allowedProjectIds = await this.getEmployeeProjectIds(userId, tenantId);

    const issueWhere: any = {
      tenantId,
      assigneeId: userId,
      type: { in: ['STORY', 'TASK', 'BUG'] }, // Exclude high-level portfolio features from personal work items
    };

    const sprintWhere: any = {
      tenantId,
      status: 'ACTIVE',
    };

    const activityWhere: any = { tenantId };

    if (allowedProjectIds !== null) {
      issueWhere.projectId = { in: allowedProjectIds };
      sprintWhere.projectId = { in: allowedProjectIds };
      activityWhere.issue = { projectId: { in: allowedProjectIds } };
    }

    const [assignedIssues, activeSprint, recentActivity] = await Promise.all([
      this.db.issue.findMany({
        where: issueWhere,
        orderBy: [{ priority: 'asc' }, { updatedAt: 'desc' }],
        take: 10,
        include: {
          project: { select: { id: true, name: true, key: true } },
        },
      }),
      this.db.sprint.findFirst({
        where: sprintWhere,
        include: { issues: true },
      }),
      this.db.issueActivity.findMany({
        where: activityWhere,
        orderBy: { timestamp: 'desc' },
        take: 10,
        include: { issue: true, user: true },
      }),
    ]);

    const activeSprintStats = activeSprint
      ? {
          id: activeSprint.id,
          name: activeSprint.name,
          completedPoints: activeSprint.issues
            .filter((i) => i.status === 'DONE')
            .reduce((sum, i) => sum + (i.storyPoints || 0), 0),
          totalPoints: activeSprint.issues.reduce(
            (sum, i) => sum + (i.storyPoints || 0),
            0,
          ),
          daysRemaining: Math.max(
            0,
            Math.ceil(
              ((activeSprint.endDate?.getTime() || Date.now()) - Date.now()) /
                (1000 * 60 * 60 * 24),
            ),
          ),
        }
      : null;

    return {
      myWorkCount: assignedIssues.length,
      assignedIssues: assignedIssues.map((i) => ({
        id: i.id,
        key: i.key,
        title: i.title,
        type: i.type,
        status: i.status,
        priority: i.priority,
        storyPoints: i.storyPoints || 0,
        projectName: i.project?.name,
        updatedAt: i.updatedAt.toISOString(),
      })),
      activeSprint: activeSprintStats,
      recentActivity: recentActivity.map((a) => ({
        id: a.id,
        user: a.user?.name || 'User',
        action: a.action,
        target: a.issue?.key || 'Issue',
        timestamp: a.timestamp.toLocaleString(),
      })),
    };
  }

  async getVelocityReport(tenantId: string, projectId: string, userId?: string) {
    const allowedProjectIds = userId ? await this.getEmployeeProjectIds(userId, tenantId) : null;
    if (allowedProjectIds !== null && !allowedProjectIds.includes(projectId)) {
      throw new ForbiddenException('You do not have access to reports for this project.');
    }

    const sprints = await this.db.sprint.findMany({
      where: { tenantId, projectId, status: 'COMPLETED' },
      orderBy: { createdAt: 'asc' },
      take: 6,
      include: { issues: true },
    });

    const isEmployee = allowedProjectIds !== null && !!userId;

    return sprints.map((s) => {
      const relevantIssues = isEmployee
        ? s.issues.filter((i) => i.assigneeId === userId)
        : s.issues;

      return {
        sprint: s.name,
        committed: relevantIssues.reduce((acc, i) => acc + (i.storyPoints || 0), 0),
        completed: relevantIssues
          .filter((i) => i.status === 'DONE')
          .reduce((acc, i) => acc + (i.storyPoints || 0), 0),
      };
    });
  }

  async getBurndownReport(tenantId: string, projectId: string, userId?: string) {
    const allowedProjectIds = userId ? await this.getEmployeeProjectIds(userId, tenantId) : null;
    if (allowedProjectIds !== null && !allowedProjectIds.includes(projectId)) {
      throw new ForbiddenException('You do not have access to reports for this project.');
    }

    const activeSprint = await this.db.sprint.findFirst({
      where: { tenantId, projectId, status: 'ACTIVE' },
      include: { issues: true },
    });

    if (!activeSprint) return { days: [], ideal: [], actual: [] };

    const isEmployee = allowedProjectIds !== null && !!userId;
    const relevantIssues = isEmployee
      ? activeSprint.issues.filter((i) => i.assigneeId === userId)
      : activeSprint.issues;

    const totalPoints = relevantIssues.reduce(
      (acc, i) => acc + (i.storyPoints || 0),
      0,
    );

    const completedPoints = relevantIssues
      .filter((i) => i.status === 'DONE')
      .reduce((acc, i) => acc + (i.storyPoints || 0), 0);

    const remainingPoints = Math.max(0, totalPoints - completedPoints);

    return {
      totalPoints,
      days: ['Day 1', 'Day 3', 'Day 5', 'Day 7', 'Day 9', 'Day 11', 'Day 14'],
      ideal: [
        totalPoints,
        Math.round(totalPoints * 0.8),
        Math.round(totalPoints * 0.6),
        Math.round(totalPoints * 0.4),
        Math.round(totalPoints * 0.2),
        0,
      ],
      actual: [
        totalPoints,
        Math.round(totalPoints * 0.85),
        Math.round(totalPoints * 0.65),
        remainingPoints,
      ],
    };
  }

  async getProgressReport(tenantId: string, projectId: string, userId?: string) {
    const allowedProjectIds = userId ? await this.getEmployeeProjectIds(userId, tenantId) : null;
    if (allowedProjectIds !== null && !allowedProjectIds.includes(projectId)) {
      throw new ForbiddenException('You do not have access to reports for this project.');
    }

    const where: any = { tenantId, projectId };
    if (allowedProjectIds !== null && userId) {
      where.assigneeId = userId;
    }

    const issues = await this.db.issue.findMany({ where });
    const counts: Record<string, number> = {
      TODO: 0,
      IN_PROGRESS: 0,
      IN_REVIEW: 0,
      DONE: 0,
    };
    issues.forEach((i) => {
      counts[i.status] = (counts[i.status] || 0) + 1;
    });
    return counts;
  }

  async getWorkloadReport(tenantId: string, projectId: string, userId?: string) {
    const allowedProjectIds = userId ? await this.getEmployeeProjectIds(userId, tenantId) : null;
    if (allowedProjectIds !== null && !allowedProjectIds.includes(projectId)) {
      throw new ForbiddenException('You do not have access to reports for this project.');
    }

    const where: any = { tenantId, projectId };
    const issues = await this.db.issue.findMany({
      where,
      include: { assignee: true },
    });

    const isEmployee = allowedProjectIds !== null && !!userId;

    const workloadMap: Record<string, number> = {};
    issues.forEach((i) => {
      if (isEmployee && i.assigneeId !== userId) return;
      const name = i.assignee?.name || 'Unassigned';
      workloadMap[name] = (workloadMap[name] || 0) + (i.storyPoints || 1);
    });

    return Object.keys(workloadMap).map((user) => ({
      user,
      points: workloadMap[user],
    }));
  }

  async getTenantAdminAnalytics(tenantId: string, projectId?: string) {
    const projectFilter: any = { tenantId };
    if (projectId) projectFilter.id = projectId;

    const [teams, users, projects, allIssues] = await Promise.all([
      this.db.team.findMany({
        where: { tenantId },
        include: {
          members: {
            include: { user: true },
          },
        },
      }),
      this.db.user.findMany({
        where: { tenantId, isActive: true },
        include: {
          userRoles: { include: { role: true } },
        },
      }),
      this.db.project.findMany({
        where: projectFilter,
        include: {
          sprints: true,
          epics: true,
        },
      }),
      this.db.issue.findMany({
        where: { tenantId, ...(projectId ? { projectId } : {}) },
        include: {
          assignee: true,
          project: true,
        },
      }),
    ]);

    // 1. Team-Wise Stats
    const teamStats = teams.map((team) => {
      const memberUserIds = team.members.map((tm) => tm.userId);
      const teamIssues = allIssues.filter(
        (i) => i.assigneeId && memberUserIds.includes(i.assigneeId),
      );

      const completedIssues = teamIssues.filter((i) => i.status === 'DONE');
      const inProgressIssues = teamIssues.filter(
        (i) => i.status === 'IN_PROGRESS' || i.status === 'IN_REVIEW',
      );
      const openBugs = teamIssues.filter(
        (i) => i.type === 'BUG' && i.status !== 'DONE',
      );

      const completedPoints = completedIssues.reduce(
        (sum, i) => sum + (i.storyPoints || 0),
        0,
      );
      const totalPoints = teamIssues.reduce(
        (sum, i) => sum + (i.storyPoints || 0),
        0,
      );

      return {
        id: team.id,
        name: team.name,
        description: team.description || '',
        memberCount: team.members.length,
        totalIssues: teamIssues.length,
        completedIssues: completedIssues.length,
        inProgressIssues: inProgressIssues.length,
        openBugs: openBugs.length,
        completedPoints,
        totalPoints,
        velocity: completedPoints,
      };
    });

    // 2. Employee-Wise Stats
    const employeeStats = users.map((u) => {
      const userIssues = allIssues.filter((i) => i.assigneeId === u.id);
      const completed = userIssues.filter((i) => i.status === 'DONE');
      const inProgress = userIssues.filter(
        (i) => i.status === 'IN_PROGRESS' || i.status === 'IN_REVIEW',
      );
      const openBugs = userIssues.filter(
        (i) => i.type === 'BUG' && i.status !== 'DONE',
      );

      const completedPoints = completed.reduce(
        (sum, i) => sum + (i.storyPoints || 0),
        0,
      );
      const remainingHours = userIssues
        .filter((i) => i.status !== 'DONE')
        .reduce((sum, i) => sum + (Number(i.remainingHours) || 0), 0);

      const roleName = u.userRoles[0]?.role?.name || 'Team Member';

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        jobTitle: u.jobTitle || roleName,
        department: u.department || 'Engineering',
        totalAssigned: userIssues.length,
        completed: completed.length,
        inProgress: inProgress.length,
        openBugs: openBugs.length,
        completedPoints,
        remainingHours,
      };
    });

    // 3. Project-Wise Stats
    const projectStats = projects.map((p) => {
      const projIssues = allIssues.filter((i) => i.projectId === p.id);
      const features = projIssues.filter((i) => i.type === 'FEATURE');
      const stories = projIssues.filter((i) => i.type === 'STORY');
      const tasks = projIssues.filter((i) => i.type === 'TASK');
      const bugs = projIssues.filter((i) => i.type === 'BUG');
      const done = projIssues.filter((i) => i.status === 'DONE');

      const completionPct =
        projIssues.length > 0
          ? Math.round((done.length / projIssues.length) * 100)
          : 0;

      return {
        id: p.id,
        name: p.name,
        key: p.key,
        totalIssues: projIssues.length,
        featuresCount: features.length,
        storiesCount: stories.length,
        tasksCount: tasks.length,
        bugsCount: bugs.length,
        completionPercentage: completionPct,
        activeSprintsCount: p.sprints.filter((s) => s.status === 'ACTIVE').length,
      };
    });

    return {
      teamStats,
      employeeStats,
      projectStats,
    };
  }
}
