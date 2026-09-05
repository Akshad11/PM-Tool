import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class ProjectService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(tenantId: string) {
    const projects = await this.db.project.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      include: {
        owner: true,
        team: true,
      },
    });

    return projects.map((p) => ({
      id: p.id,
      key: p.key,
      name: p.name,
      description: p.description || '',
      ownerId: p.ownerId || '',
      status: p.status,
      teamId: p.teamId || '',
      category: p.category,
      createdAt: p.createdAt.toISOString().split('T')[0],
    }));
  }

  async findOne(tenantId: string, projectId: string) {
    const project = await this.db.project.findFirst({
      where: { id: projectId, tenantId },
      include: {
        owner: true,
        team: true,
        epics: true,
        sprints: true,
      },
    });

    if (!project) throw new NotFoundException('Project not found');

    return {
      id: project.id,
      key: project.key,
      name: project.name,
      description: project.description || '',
      ownerId: project.ownerId || '',
      status: project.status,
      teamId: project.teamId || '',
      category: project.category,
      createdAt: project.createdAt.toISOString().split('T')[0],
      epics: project.epics,
      sprints: project.sprints,
    };
  }

  async create(tenantId: string, data: any) {
    const key =
      data.key ||
      (data.name ? data.name.substring(0, 4).toUpperCase() : 'PROJ');

    const ownerId =
      data.ownerId &&
      typeof data.ownerId === 'string' &&
      data.ownerId.trim() !== ''
        ? data.ownerId.trim()
        : null;
    const teamId =
      data.teamId &&
      typeof data.teamId === 'string' &&
      data.teamId.trim() !== ''
        ? data.teamId.trim()
        : null;

    const project = await this.db.project.create({
      data: {
        tenantId,
        key,
        name: data.name,
        description: data.description || null,
        ownerId,
        teamId,
        category: data.category || 'PRODUCT',
        status: data.status || 'ACTIVE',
      },
    });

    return project;
  }

  async update(tenantId: string, projectId: string, data: any) {
    const project = await this.db.project.findFirst({
      where: { id: projectId, tenantId },
    });
    if (!project) throw new NotFoundException('Project not found');

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined)
      updateData.description = data.description || null;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.ownerId !== undefined) {
      updateData.ownerId =
        data.ownerId &&
        typeof data.ownerId === 'string' &&
        data.ownerId.trim() !== ''
          ? data.ownerId.trim()
          : null;
    }
    if (data.teamId !== undefined) {
      updateData.teamId =
        data.teamId &&
        typeof data.teamId === 'string' &&
        data.teamId.trim() !== ''
          ? data.teamId.trim()
          : null;
    }

    return this.db.project.update({
      where: { id: projectId },
      data: updateData,
    });
  }

  async delete(tenantId: string, projectId: string) {
    const project = await this.db.project.findFirst({
      where: { id: projectId, tenantId },
    });
    if (!project) throw new NotFoundException('Project not found');

    return this.db.project.delete({ where: { id: projectId } });
  }

  async getOverview(tenantId: string, projectId: string) {
    const project = await this.findOne(tenantId, projectId);
    const [totalIssues, completedIssues, activeSprint] = await Promise.all([
      this.db.issue.count({ where: { tenantId, projectId } }),
      this.db.issue.count({ where: { tenantId, projectId, status: 'DONE' } }),
      this.db.sprint.findFirst({
        where: { tenantId, projectId, status: 'ACTIVE' },
      }),
    ]);

    return {
      ...project,
      totalIssues,
      completedIssues,
      activeSprint,
      completionRate:
        totalIssues > 0 ? Math.round((completedIssues / totalIssues) * 100) : 0,
    };
  }
}
