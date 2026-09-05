import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class SprintService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(tenantId: string, projectId?: string) {
    const where: any = { tenantId };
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
        velocity: s.velocity || 30,
        totalPoints,
        completedPoints,
      };
    });
  }

  async findOne(tenantId: string, sprintId: string) {
    const sprint = await this.db.sprint.findFirst({
      where: { id: sprintId, tenantId },
      include: { issues: true },
    });
    if (!sprint) throw new NotFoundException('Sprint not found');

    const completedPoints = sprint.issues
      .filter((i) => i.status === 'DONE')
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
      velocity: sprint.velocity || 30,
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
    return this.update(tenantId, sprintId, {
      status: 'ACTIVE',
      startDate: new Date(),
    });
  }

  async completeSprint(tenantId: string, sprintId: string) {
    return this.update(tenantId, sprintId, {
      status: 'COMPLETED',
      endDate: new Date(),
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

  async getSprintIssues(tenantId: string, sprintId: string) {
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
