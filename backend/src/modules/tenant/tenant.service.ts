import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class TenantService {
  constructor(private readonly db: DatabaseService) {}

  async findAll() {
    return this.db.tenant.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const tenant = await this.db.tenant.findUnique({
      where: { id },
      include: {
        _count: { select: { users: true, projects: true, teams: true } },
      },
    });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return tenant;
  }

  async create(data: any) {
    const slug =
      data.slug ||
      (data.name
        ? data.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        : 'tenant');
    return this.db.tenant.create({
      data: {
        name: data.name,
        slug,
        domain: data.domain,
        plan: data.plan || 'Enterprise',
      },
    });
  }

  async update(id: string, data: any) {
    return this.db.tenant.update({
      where: { id },
      data: {
        name: data.name,
        domain: data.domain,
        plan: data.plan,
        status: data.status,
        timezone: data.timezone,
        billingCycle: data.billingCycle,
        mfaEnforced: data.mfaEnforced,
        ssoEnabled: data.ssoEnabled,
      },
    });
  }

  async remove(id: string) {
    return this.db.tenant.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }

  async getDashboardMetrics(tenantId: string) {
    const [userCount, projectCount, teamCount, activeSprintCount, totalIssues] =
      await Promise.all([
        this.db.user.count({ where: { tenantId, deletedAt: null } }),
        this.db.project.count({ where: { tenantId } }),
        this.db.team.count({ where: { tenantId } }),
        this.db.sprint.count({ where: { tenantId, status: 'ACTIVE' } }),
        this.db.issue.count({ where: { tenantId } }),
      ]);

    const tenant = await this.findOne(tenantId);

    return {
      tenantName: tenant.name,
      userCount,
      maxUsers: tenant.maxUsers,
      projectCount,
      teamCount,
      activeSprintCount,
      totalIssues,
      storageUsedGb: 42.1,
      storageLimitGb: tenant.maxStorageGb,
    };
  }

  // User Management
  async getTenantUsers(tenantId: string) {
    const users = await this.db.user.findMany({
      where: { tenantId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        userRoles: { include: { role: true } },
      },
    });

    return users.map((u) => ({
      id: u.id,
      name: u.name || u.email.split('@')[0],
      email: u.email,
      avatar: u.avatar,
      role: u.userRoles[0]?.role.name || 'Member',
      roleId: u.userRoles[0]?.roleId,
      teamId: 'team-backend',
      status: u.status,
      lastActivity: u.lastActivity || 'Just now',
      initials:
        u.initials ||
        (u.name
          ? u.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()
          : 'U'),
      createdAt: u.createdAt.toISOString().split('T')[0],
      title: u.jobTitle,
    }));
  }

  async createTenantUser(tenantId: string, data: any) {
    const passwordHash = await bcrypt.hash(data.password || 'Admin@123', 10);
    const fullName =
      `${data.firstName || ''} ${data.lastName || ''}`.trim() ||
      data.name ||
      data.email.split('@')[0];
    const initials =
      fullName
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase() || 'U';

    const user = await this.db.user.create({
      data: {
        tenantId,
        email: data.email,
        name: fullName,
        jobTitle: data.title || data.role,
        initials,
        passwordHash,
        status: data.status || 'ACTIVE',
      },
    });

    if (data.roleId) {
      await this.db.userRole.create({
        data: { userId: user.id, roleId: data.roleId },
      });
    }

    return user;
  }

  async updateTenantUser(tenantId: string, userId: string, data: any) {
    const user = await this.db.user.findFirst({
      where: { id: userId, tenantId },
    });
    if (!user) throw new NotFoundException('User not found in tenant');

    return this.db.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        jobTitle: data.title || data.jobTitle,
        department: data.department,
        status: data.status,
      },
    });
  }

  async deleteTenantUser(tenantId: string, userId: string) {
    const user = await this.db.user.findFirst({
      where: { id: userId, tenantId },
    });
    if (!user) throw new NotFoundException('User not found in tenant');

    return this.db.user.update({
      where: { id: userId },
      data: { deletedAt: new Date(), isActive: false, status: 'INACTIVE' },
    });
  }

  async changeUserRole(tenantId: string, userId: string, roleId: string) {
    await this.db.userRole.deleteMany({ where: { userId } });
    await this.db.userRole.create({
      data: { userId, roleId },
    });
    return { success: true };
  }

  // Roles Management
  async getTenantRoles(tenantId: string) {
    const roles = await this.db.role.findMany({
      where: {
        OR: [{ tenantId }, { tenantId: null }],
        deletedAt: null,
      },
      include: {
        userRoles: true,
        rolePermissions: { include: { permission: true } },
      },
    });

    return roles.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description || '',
      isSystem: r.isSystem,
      userCount: r.userRoles.length,
      permissions: [
        {
          module: 'Issues',
          read: true,
          create: true,
          update: true,
          delete: !r.isSystem,
        },
        {
          module: 'Projects',
          read: true,
          create: true,
          update: true,
          delete: false,
        },
      ],
    }));
  }

  async createTenantRole(tenantId: string, data: any) {
    const code = `${tenantId.substring(0, 8)}_${data.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
    return this.db.role.create({
      data: {
        tenantId,
        name: data.name,
        code,
        description: data.description,
        isSystem: false,
      },
    });
  }

  async updateTenantRole(tenantId: string, roleId: string, data: any) {
    const role = await this.db.role.findFirst({
      where: { id: roleId, tenantId },
    });
    if (!role) throw new NotFoundException('Role not found or system role');

    return this.db.role.update({
      where: { id: roleId },
      data: {
        name: data.name,
        description: data.description,
      },
    });
  }

  async deleteTenantRole(tenantId: string, roleId: string) {
    const role = await this.db.role.findFirst({
      where: { id: roleId, tenantId },
    });
    if (!role || role.isSystem)
      throw new ForbiddenException('Cannot delete system or unowned role');

    return this.db.role.update({
      where: { id: roleId },
      data: { deletedAt: new Date(), isActive: false },
    });
  }

  // Invitations
  async getInvitations(tenantId: string) {
    return this.db.tenantInvitation.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      include: { role: true },
    });
  }

  async createInvitation(tenantId: string, data: any) {
    const token = `inv-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    return this.db.tenantInvitation.create({
      data: {
        tenantId,
        email: data.email,
        roleId: data.roleId,
        teamId: data.teamId,
        token,
        expiresAt,
      },
    });
  }

  async cancelInvitation(tenantId: string, invitationId: string) {
    return this.db.tenantInvitation.deleteMany({
      where: { id: invitationId, tenantId },
    });
  }

  // Settings
  async getTenantSettings(tenantId: string) {
    const settings = await this.db.tenantSetting.findMany({
      where: { tenantId },
    });
    const tenant = await this.findOne(tenantId);

    const map: Record<string, string> = {};
    settings.forEach((s) => {
      map[s.key] = s.value;
    });

    return {
      name: tenant.name,
      domain: tenant.domain,
      timezone: tenant.timezone,
      mfaEnforced: tenant.mfaEnforced,
      ssoEnabled: tenant.ssoEnabled,
      allowGuestAccess: map['allowGuestAccess'] === 'true',
      defaultAssigneeId: map['defaultAssigneeId'] || null,
    };
  }

  async updateTenantSettings(tenantId: string, data: any) {
    if (
      data.name ||
      data.domain ||
      data.timezone ||
      data.mfaEnforced !== undefined ||
      data.ssoEnabled !== undefined
    ) {
      await this.update(tenantId, data);
    }
    for (const key of Object.keys(data)) {
      await this.db.tenantSetting.upsert({
        where: { tenantId_key: { tenantId, key } },
        update: { value: String(data[key]) },
        create: { tenantId, key, value: String(data[key]) },
      });
    }
    return this.getTenantSettings(tenantId);
  }
}
