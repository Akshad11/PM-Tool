import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class SprintService {
  constructor(private readonly db: DatabaseService) { }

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
        return null;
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

  async findAll(tenantId: string, projectId?: string, user?: any) {
    const where: any = { tenantId };

    if (user?.id) {
      const allowedProjectIds = await this.getEmployeeProjectIds(user.id, tenantId);
      if (allowedProjectIds !== null) {
        if (projectId) {
          if (!allowedProjectIds.includes(projectId)) {
            return [];
          }
        } else {
          where.projectId = { in: allowedProjectIds };
        }
      }
    }

    if (projectId) where.projectId = projectId;

    const sprints = await this.db.sprint.findMany({
      where,
      orderBy: { position: 'asc' },
      include: {
        issues: true,
      },
    });

    return sprints.map((s) => {
      const completedPoints = s.issues
        .filter((i) => i.status === 'DONE')
        .reduce((acc, curr) => acc + (curr.storyPoints || 0), 0);
      const totalPoints = s.issues.reduce(
        (acc, curr) => acc + (curr.storyPoints || 0),
        0,
      );

      return {
        id: s.id,
        projectId: s.projectId,
        name: s.name,
        goal: s.goal || '',
        status: s.status,
        startDate: s.startDate
          ? s.startDate.toISOString().split('T')[0]
          : undefined,
        endDate: s.endDate ? s.endDate.toISOString().split('T')[0] : undefined,
        velocity: s.velocity ?? completedPoints,
        totalPoints,
        completedPoints,
      };
    });
  }

  async findOne(tenantId: string, sprintId: string, user?: any) {
    const sprint = await this.db.sprint.findFirst({
      where: { id: sprintId, tenantId },
      include: { issues: true },
    });
    if (!sprint) throw new NotFoundException('Sprint not found');

    if (user?.id) {
      const allowedProjectIds = await this.getEmployeeProjectIds(user.id, tenantId);
      if (allowedProjectIds !== null && sprint.projectId) {
        if (!allowedProjectIds.includes(sprint.projectId)) {
          throw new ForbiddenException('You do not have permission to view sprints in this project.');
        }
      }
    }

    const completedPoints = sprint.issues
      .filter((i) => i.status === 'DONE' || i.status === 'COMPLETED')
      .reduce((acc, curr) => acc + (curr.storyPoints || 0), 0);
    const totalPoints = sprint.issues.reduce(
      (acc, curr) => acc + (curr.storyPoints || 0),
      0,
    );

    return {
      id: sprint.id,
      projectId: sprint.projectId,
      name: sprint.name,
      goal: sprint.goal || '',
      status: sprint.status,
      startDate: sprint.startDate
        ? sprint.startDate.toISOString().split('T')[0]
        : undefined,
      endDate: sprint.endDate
        ? sprint.endDate.toISOString().split('T')[0]
        : undefined,
      velocity: sprint.velocity ?? completedPoints,
      totalPoints,
      completedPoints,
    };
  }

  async create(tenantId: string, data: any) {
    return this.db.sprint.create({
      data: {
        tenantId,
        projectId: data.projectId,
        name: data.name,
        goal: data.goal,
        status: data.status || 'PLANNED',
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
      },
    });
  }

  async update(tenantId: string, sprintId: string, data: any) {
    const sprint = await this.db.sprint.findFirst({
      where: { id: sprintId, tenantId },
    });
    if (!sprint) throw new NotFoundException('Sprint not found');

    return this.db.sprint.update({
      where: { id: sprintId },
      data: {
        name: data.name,
        goal: data.goal,
        status: data.status,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
    });
  }

  async startSprint(tenantId: string, sprintId: string) {
    const sprint = await this.db.sprint.findFirst({
      where: { id: sprintId, tenantId },
    });
    if (!sprint) throw new NotFoundException('Sprint not found');

    // In Scrum, verify whether another sprint is already ACTIVE in this project
    const activeSprint = await this.db.sprint.findFirst({
      where: {
        tenantId,
        projectId: sprint.projectId,
        status: 'ACTIVE',
        id: { not: sprintId },
      },
    });
    if (activeSprint) {
      throw new BadRequestException(
        `Sprint "${activeSprint.name}" is already active in this project. Complete it before starting another sprint.`
      );
    }

    const startDate = new Date();
    const endDate = sprint.endDate || new Date(startDate.getTime() + 14 * 24 * 60 * 60 * 1000);

    return this.db.sprint.update({
      where: { id: sprintId },
      data: {
        status: 'ACTIVE',
        startDate,
        endDate,
      },
    });
  }

  async completeSprint(tenantId: string, sprintId: string, targetSprintId?: string | null) {
    const sprint = await this.db.sprint.findFirst({
      where: { id: sprintId, tenantId },
      include: { issues: true },
    });
    if (!sprint) throw new NotFoundException('Sprint not found');

    const completedIssues = sprint.issues.filter(
      (i) => i.status === 'DONE' || i.status === 'COMPLETED'
    );
    const completedPoints = completedIssues.reduce(
      (acc, curr) => acc + (curr.storyPoints || 0),
      0
    );
    const totalPoints = sprint.issues.reduce(
      (acc, curr) => acc + (curr.storyPoints || 0),
      0
    );

    // Calculate actual sprint velocity from completed story points
    const velocity = completedPoints;

    // Move incomplete issues to targetSprintId (or backlog if null/unspecified)
    const incompleteIssues = sprint.issues.filter(
      (i) => i.status !== 'DONE' && i.status !== 'COMPLETED'
    );

    if (incompleteIssues.length > 0) {
      await this.db.issue.updateMany({
        where: {
          id: { in: incompleteIssues.map((i) => i.id) },
        },
        data: {
          sprintId: targetSprintId || null,
        },
      });
    }

    return this.db.sprint.update({
      where: { id: sprintId },
      data: {
        status: 'COMPLETED',
        endDate: new Date(),
        completedPoints,
        totalPoints,
        velocity,
      },
    });
  }

  async delete(tenantId: string, sprintId: string) {
    const sprint = await this.db.sprint.findFirst({
      where: { id: sprintId, tenantId },
    });
    if (!sprint) throw new NotFoundException('Sprint not found');

    // Move issues in sprint to backlog
    await this.db.issue.updateMany({
      where: { sprintId },
      data: { sprintId: null },
    });

    return this.db.sprint.delete({ where: { id: sprintId } });
  }

  async getSprintIssues(tenantId: string, sprintId: string, user?: any) {
    const sprint = await this.db.sprint.findFirst({
      where: { id: sprintId, tenantId },
    });
    if (!sprint) throw new NotFoundException('Sprint not found');

    if (user?.id) {
      const allowedProjectIds = await this.getEmployeeProjectIds(user.id, tenantId);
      if (allowedProjectIds !== null && sprint.projectId) {
        if (!allowedProjectIds.includes(sprint.projectId)) {
          throw new ForbiddenException('You do not have permission to view issues in this sprint.');
        }
      }
    }

    return this.db.issue.findMany({
      where: { tenantId, sprintId },
      orderBy: { position: 'asc' },
      include: {
        subtasks: true,
        comments: true,
        activities: true,
      },
    });
  }
}
