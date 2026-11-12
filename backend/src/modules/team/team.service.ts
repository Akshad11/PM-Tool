import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class TeamService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(tenantId: string) {
    const teams = await this.db.team.findMany({
      where: { tenantId },
      include: {
        lead: { select: { id: true, name: true, email: true, avatar: true } },
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true, jobTitle: true } },
          },
        },
        projects: { select: { id: true, name: true, key: true } },
      },
      orderBy: { name: 'asc' },
    });

    return teams.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description || '',
      leadId: t.leadId || '',
      lead: t.lead,
      memberIds: t.members.map((m) => m.userId),
      members: t.members.map((m) => m.user).filter(Boolean),
      projectIds: t.projects.map((p) => p.id),
      projects: t.projects,
      capacityPoints: t.capacityPoints,
    }));
  }

  async findOne(tenantId: string, teamId: string) {
    const team = await this.db.team.findFirst({
      where: { id: teamId, tenantId },
      include: {
        lead: { select: { id: true, name: true, email: true, avatar: true } },
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true, jobTitle: true } },
          },
        },
        projects: { select: { id: true, name: true, key: true } },
      },
    });
    if (!team) throw new NotFoundException('Team not found');

    return {
      id: team.id,
      name: team.name,
      description: team.description || '',
      leadId: team.leadId || '',
      lead: team.lead,
      memberIds: team.members.map((m) => m.userId),
      members: team.members.map((m) => m.user).filter(Boolean),
      projectIds: team.projects.map((p) => p.id),
      projects: team.projects,
      capacityPoints: team.capacityPoints,
    };
  }

  async create(tenantId: string, data: any) {
    const leadId =
      data.leadId &&
      typeof data.leadId === 'string' &&
      data.leadId.trim() !== ''
        ? data.leadId.trim()
        : null;

    const team = await this.db.team.create({
      data: {
        tenantId,
        name: data.name,
        description: data.description || null,
        leadId,
        capacityPoints: data.capacityPoints || 30,
      },
    });

    if (data.memberIds && Array.isArray(data.memberIds)) {
      for (const userId of data.memberIds) {
        await this.db.teamMember.create({
          data: { teamId: team.id, userId },
        });
      }
    }

    return team;
  }

  async update(tenantId: string, teamId: string, data: any) {
    const team = await this.db.team.findFirst({
      where: { id: teamId, tenantId },
    });
    if (!team) throw new NotFoundException('Team not found');

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined)
      updateData.description = data.description || null;
    if (data.leadId !== undefined) {
      updateData.leadId =
        data.leadId &&
        typeof data.leadId === 'string' &&
        data.leadId.trim() !== ''
          ? data.leadId.trim()
          : null;
    }
    if (data.capacityPoints !== undefined)
      updateData.capacityPoints = data.capacityPoints;

    return this.db.team.update({
      where: { id: teamId },
      data: updateData,
    });
  }

  async delete(tenantId: string, teamId: string) {
    const team = await this.db.team.findFirst({
      where: { id: teamId, tenantId },
    });
    if (!team) throw new NotFoundException('Team not found');

    return this.db.team.delete({ where: { id: teamId } });
  }

  async addMember(tenantId: string, teamId: string, userId: string) {
    const team = await this.db.team.findFirst({
      where: { id: teamId, tenantId },
    });
    if (!team) throw new NotFoundException('Team not found');

    return this.db.teamMember.upsert({
      where: { teamId_userId: { teamId, userId } },
      update: {},
      create: { teamId, userId },
    });
  }

  async removeMember(tenantId: string, teamId: string, userId: string) {
    const team = await this.db.team.findFirst({
      where: { id: teamId, tenantId },
    });
    if (!team) throw new NotFoundException('Team not found');

    return this.db.teamMember.delete({
      where: { teamId_userId: { teamId, userId } },
    });
  }
}
