import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class ProjectService {
  constructor(private readonly db: DatabaseService) {}

  private async isUserAdmin(userId?: string, tenantId?: string): Promise<boolean> {
    if (!userId) return false;
    const user = await this.db.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });
    if (!user) return false;

    // Super Admin platform check
    if (!user.tenantId && user.userRoles.some((ur) => ur.role?.code === 'super_admin')) {
      return true;
    }

    // Tenant Admin & Project Manager check
    return user.userRoles.some((ur) => {
      const code = ur.role?.code?.toLowerCase() || '';
      const name = ur.role?.name?.toLowerCase() || '';
      return (
        code.includes('admin') ||
        name.includes('admin') ||
        code.includes('manager') ||
        name.includes('manager') ||
        name.includes('lead')
      );
    });
  }

  async findAll(tenantId: string, user?: any) {
    const isAdmin = await this.isUserAdmin(user?.id, tenantId);

    const where: any = { tenantId };

    // Regular employees can ONLY see projects they have permission to access:
    // 1) Explicit project member
    // 2) Member of the assigned owning team
    // 3) Owner of the project
    if (!isAdmin && user?.id) {
      where.OR = [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
        { team: { members: { some: { userId: user.id } } } },
      ];
    }

    const projects = await this.db.project.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        owner: { select: { id: true, name: true, email: true, avatar: true } },
        team: {
          include: {
            members: {
              include: {
                user: { select: { id: true, name: true, email: true, avatar: true, jobTitle: true } },
              },
            },
          },
        },
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true, jobTitle: true } },
          },
        },
      },
    });

    return projects.map((p) => {
      const memberMap = new Map<string, any>();

      if (p.owner) {
        memberMap.set(p.owner.id, { ...p.owner, role: 'OWNER' });
      }

      if (p.members) {
        for (const pm of p.members) {
          if (pm.user) {
            memberMap.set(pm.user.id, { ...pm.user, role: pm.role || 'MEMBER' });
          }
        }
      }

      if (p.team?.members) {
        for (const tm of p.team.members) {
          if (tm.user && !memberMap.has(tm.user.id)) {
            memberMap.set(tm.user.id, { ...tm.user, role: 'TEAM_MEMBER' });
          }
        }
      }

      const allMembers = Array.from(memberMap.values());

      return {
        id: p.id,
        key: p.key,
        name: p.name,
        description: p.description || '',
        ownerId: p.ownerId || '',
        leadName: p.owner?.name || 'Administrator',
        status: p.status,
        teamId: p.teamId || '',
        team: p.team ? { id: p.team.id, name: p.team.name } : null,
        category: p.category,
        createdAt: p.createdAt.toISOString().split('T')[0],
        members: allMembers,
        memberIds: Array.from(memberMap.keys()),
        directMemberIds: p.members ? p.members.map((m) => m.userId) : [],
      };
    });
  }

  async findOne(tenantId: string, projectId: string, user?: any) {
    const isAdmin = await this.isUserAdmin(user?.id, tenantId);

    const where: any = { id: projectId, tenantId };
    if (!isAdmin && user?.id) {
      where.OR = [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
        { team: { members: { some: { userId: user.id } } } },
      ];
    }

    const project = await this.db.project.findFirst({
      where,
      include: {
        owner: { select: { id: true, name: true, email: true, avatar: true } },
        team: {
          include: {
            members: {
              include: {
                user: { select: { id: true, name: true, email: true, avatar: true, jobTitle: true } },
              },
            },
          },
        },
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true, jobTitle: true } },
          },
        },
        epics: true,
        sprints: true,
      },
    });

    if (!project) throw new NotFoundException('Project not found or you do not have permission to view it.');

    const memberMap = new Map<string, any>();
    if (project.owner) memberMap.set(project.owner.id, { ...project.owner, role: 'OWNER' });
    if (project.members) {
      for (const pm of project.members) {
        if (pm.user) memberMap.set(pm.user.id, { ...pm.user, role: pm.role || 'MEMBER' });
      }
    }
    if (project.team?.members) {
      for (const tm of project.team.members) {
        if (tm.user && !memberMap.has(tm.user.id)) {
          memberMap.set(tm.user.id, { ...tm.user, role: 'TEAM_MEMBER' });
        }
      }
    }

    return {
      id: project.id,
      key: project.key,
      name: project.name,
      description: project.description || '',
      ownerId: project.ownerId || '',
      leadName: project.owner?.name || 'Administrator',
      status: project.status,
      teamId: project.teamId || '',
      team: project.team ? { id: project.team.id, name: project.team.name } : null,
      category: project.category,
      createdAt: project.createdAt.toISOString().split('T')[0],
      epics: project.epics,
      sprints: project.sprints,
      members: Array.from(memberMap.values()),
      memberIds: Array.from(memberMap.keys()),
      directMemberIds: project.members ? project.members.map((m) => m.userId) : [],
    };
  }

  async create(tenantId: string, data: any, user?: any) {
    const key =
      data.key ||
      (data.name ? data.name.substring(0, 4).toUpperCase() : 'PROJ');

    const ownerId =
      data.ownerId &&
      typeof data.ownerId === 'string' &&
      data.ownerId.trim() !== ''
        ? data.ownerId.trim()
        : user?.id || null;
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

    // Add assigned project members
    const memberIds: string[] = Array.isArray(data.memberIds) ? data.memberIds : [];
    for (const memberId of memberIds) {
      if (memberId && memberId !== ownerId) {
        await (this.db as any).projectMember.create({
          data: {
            projectId: project.id,
            userId: memberId,
            role: 'MEMBER',
          },
        }).catch(() => {});
      }
    }

    return this.findOne(tenantId, project.id, user);
  }

  async update(tenantId: string, projectId: string, data: any, user?: any) {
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

    await this.db.project.update({
      where: { id: projectId },
      data: updateData,
    });

    if (Array.isArray(data.memberIds)) {
      await (this.db as any).projectMember.deleteMany({
        where: { projectId },
      });
      for (const mId of data.memberIds) {
        if (mId) {
          await (this.db as any).projectMember.create({
            data: {
              projectId,
              userId: mId,
              role: 'MEMBER',
            },
          }).catch(() => {});
        }
      }
    }

    return this.findOne(tenantId, projectId, user);
  }

  async delete(tenantId: string, projectId: string) {
    const project = await this.db.project.findFirst({
      where: { id: projectId, tenantId },
    });
    if (!project) throw new NotFoundException('Project not found');

    return this.db.project.delete({ where: { id: projectId } });
  }

  async addMember(tenantId: string, projectId: string, userId: string, role = 'MEMBER') {
    const project = await this.db.project.findFirst({ where: { id: projectId, tenantId } });
    if (!project) throw new NotFoundException('Project not found');

    const existing = await (this.db as any).projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    });
    if (!existing) {
      await (this.db as any).projectMember.create({
        data: { projectId, userId, role },
      });
    }
    return this.findOne(tenantId, projectId);
  }

  async removeMember(tenantId: string, projectId: string, userId: string) {
    const project = await this.db.project.findFirst({ where: { id: projectId, tenantId } });
    if (!project) throw new NotFoundException('Project not found');

    await (this.db as any).projectMember.deleteMany({
      where: { projectId, userId },
    });
    return this.findOne(tenantId, projectId);
  }

  async getOverview(tenantId: string, projectId: string, user?: any) {
    const project = await this.findOne(tenantId, projectId, user);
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
