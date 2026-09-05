import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class DashboardService {
  constructor(private readonly db: DatabaseService) {}

  async getUserDashboard(tenantId: string, userId: string) {
    const [assignedIssues, activeSprint, recentActivity] = await Promise.all([
      this.db.issue.findMany({
        where: { tenantId, assigneeId: userId },
        orderBy: { position: 'asc' },
        take: 10,
      }),
      this.db.sprint.findFirst({
        where: { tenantId, status: 'ACTIVE' },
        include: { issues: true },
      }),
      this.db.issueActivity.findMany({
        where: { tenantId },
        orderBy: { timestamp: 'desc' },
        take: 10,
        include: { issue: true, user: true },
      }),
    ]);

    const activeSprintStats = activeSprint
      ? {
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
      assignedIssues,
      activeSprint: activeSprintStats,
      recentActivity: recentActivity.map((a) => ({
        id: a.id,
        user: a.user.name || 'User',
        action: a.action,
        target: a.issue?.key || 'Issue',
        timestamp: a.timestamp.toLocaleString(),
      })),
    };
  }

  async getVelocityReport(tenantId: string, projectId: string) {
    const sprints = await this.db.sprint.findMany({
      where: { tenantId, projectId, status: 'COMPLETED' },
      orderBy: { createdAt: 'asc' },
      take: 6,
      include: { issues: true },
    });

    return sprints.map((s) => ({
      sprint: s.name,
      committed: s.issues.reduce((acc, i) => acc + (i.storyPoints || 0), 0),
      completed: s.issues
        .filter((i) => i.status === 'DONE')
        .reduce((acc, i) => acc + (i.storyPoints || 0), 0),
    }));
  }

  async getBurndownReport(tenantId: string, projectId: string) {
    const activeSprint = await this.db.sprint.findFirst({
      where: { tenantId, projectId, status: 'ACTIVE' },
      include: { issues: true },
    });

    if (!activeSprint) return { days: [], ideal: [], actual: [] };

    const totalPoints = activeSprint.issues.reduce(
      (acc, i) => acc + (i.storyPoints || 0),
      0,
    );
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
        Math.round(totalPoints * 0.7),
        Math.round(totalPoints * 0.45),
      ],
    };
  }

  async getProgressReport(tenantId: string, projectId: string) {
    const issues = await this.db.issue.findMany({
      where: { tenantId, projectId },
    });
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

  async getWorkloadReport(tenantId: string, projectId: string) {
    const issues = await this.db.issue.findMany({
      where: { tenantId, projectId },
      include: { assignee: true },
    });

    const workloadMap: Record<string, number> = {};
    issues.forEach((i) => {
      const name = i.assignee?.name || 'Unassigned';
      workloadMap[name] = (workloadMap[name] || 0) + (i.storyPoints || 1);
    });

    return Object.keys(workloadMap).map((user) => ({
      user,
      points: workloadMap[user],
    }));
  }
}
