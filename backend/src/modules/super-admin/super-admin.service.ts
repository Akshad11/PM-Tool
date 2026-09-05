import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcrypt';
import { DatabaseService } from '../../database/database.service';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class SuperAdminService {
  constructor(
    private readonly db: DatabaseService,
    private readonly authService?: AuthService,
  ) {}

  async getDashboardMetrics() {
    const [totalTenants, activeTenants, totalUsers, auditLogsCount, tenants] =
      await Promise.all([
        this.db.tenant.count({ where: { deletedAt: null } }),
        this.db.tenant.count({ where: { status: 'ACTIVE', deletedAt: null } }),
        this.db.user.count({ where: { deletedAt: null } }),
        this.db.auditLog.count(),
        this.db.tenant.findMany({
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            _count: {
              select: { users: true, projects: true, teams: true },
            },
          },
        }),
      ]);

    return {
      totalTenants,
      activeTenants,
      totalUsers,
      auditLogsCount,
      tenants: tenants.map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        domain: t.domain,
        plan: t.plan,
        status: t.status,
        ownerName: t.ownerName || 'Admin',
        ownerEmail: t.ownerEmail || `admin@${t.slug}.com`,
        timezone: t.timezone,
        userCount: t._count.users,
        maxUsers: t.maxUsers,
        projectCount: t._count.projects,
        teamCount: t._count.teams,
        storageUsedGb: 12.4,
        storageLimitGb: t.maxStorageGb,
        monthlyActiveUsers: t._count.users,
        createdAt: t.createdAt.toISOString().split('T')[0],
        lastActivity: 'Just now',
        billingCycle: t.billingCycle,
        mfaEnforced: t.mfaEnforced,
        ssoEnabled: t.ssoEnabled,
      })),
    };
  }

  async getTenants() {
    const tenants = await this.db.tenant.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { users: true, projects: true, teams: true } },
      },
    });

    return tenants.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      domain: t.domain || `${t.slug}.internal`,
      plan: t.plan,
      status: t.status,
      ownerName: t.ownerName || 'Admin User',
      ownerEmail: t.ownerEmail || `admin@${t.slug}.com`,
      timezone: t.timezone,
      userCount: t._count.users,
      maxUsers: t.maxUsers,
      projectCount: t._count.projects,
      teamCount: t._count.teams,
      storageUsedGb: 14.5,
      storageLimitGb: t.maxStorageGb,
      monthlyActiveUsers: t._count.users,
      createdAt: t.createdAt.toISOString().split('T')[0],
      lastActivity: 'Just now',
      billingCycle: t.billingCycle,
      mfaEnforced: t.mfaEnforced,
      ssoEnabled: t.ssoEnabled,
    }));
  }

  async createTenant(data: any) {
    const slug =
      data.slug ||
      (data.name
        ? data.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        : 'new-tenant');
    const tenant = await this.db.tenant.create({
      data: {
        name: data.name || 'Untitled Tenant',
        slug,
        domain: data.domain || `${slug}.internal`,
        plan: data.plan || 'Enterprise',
        status: data.status || 'ACTIVE',
        ownerName: data.ownerName || 'Admin User',
        ownerEmail: data.ownerEmail || `admin@${slug}.com`,
        timezone: data.timezone || 'UTC',
        maxUsers: data.maxUsers || 100,
        maxStorageGb: data.plan === 'Enterprise' ? 500 : 100,
        billingCycle: data.billingCycle || 'Annual',
        mfaEnforced: data.mfaEnforced ?? false,
        ssoEnabled: data.ssoEnabled ?? false,
      },
    });

    await this.db.auditLog
      .create({
        data: {
          tenantId: tenant.id,
          action: 'Created tenant',
          resource: `Tenant / ${tenant.name}`,
          ipAddress: '127.0.0.1',
          resourceId: tenant.id,
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});

    // Automatically provision initial tenant administrator user and role
    try {
      await this.provisionTenantAdmin(tenant.id, {
        email: tenant.ownerEmail,
        name: tenant.ownerName,
        password: data.adminPassword || 'Admin@123',
      });
    } catch (_) {}

    return tenant;
  }

  async updateTenant(id: string, data: any) {
    const tenant = await this.db.tenant.findUnique({ where: { id } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const updated = await this.db.tenant.update({
      where: { id },
      data: {
        name: data.name,
        plan: data.plan,
        status: data.status,
        domain: data.domain,
        timezone: data.timezone,
        maxUsers: data.maxUsers,
        maxStorageGb: data.maxStorageGb,
        billingCycle: data.billingCycle,
        mfaEnforced: data.mfaEnforced,
        ssoEnabled: data.ssoEnabled,
      },
    });

    await this.db.auditLog
      .create({
        data: {
          tenantId: id,
          action: 'Updated tenant',
          resource: `Tenant / ${updated.name}`,
          ipAddress: '127.0.0.1',
          resourceId: id,
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});

    return updated;
  }

  async suspendTenant(id: string) {
    const res = await this.updateTenant(id, { status: 'SUSPENDED' });
    await this.db.auditLog
      .create({
        data: {
          tenantId: id,
          action: 'Suspended tenant',
          resource: `Tenant / ${res.name}`,
          ipAddress: '127.0.0.1',
          resourceId: id,
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});
    return res;
  }

  async activateTenant(id: string) {
    const res = await this.updateTenant(id, { status: 'ACTIVE' });
    await this.db.auditLog
      .create({
        data: {
          tenantId: id,
          action: 'Activated tenant',
          resource: `Tenant / ${res.name}`,
          ipAddress: '127.0.0.1',
          resourceId: id,
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});
    return res;
  }

  async deleteTenant(id: string) {
    const deleted = await this.db.tenant.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    await this.db.auditLog
      .create({
        data: {
          tenantId: id,
          action: 'Deleted tenant',
          resource: `Tenant / ${deleted.name}`,
          ipAddress: '127.0.0.1',
          resourceId: id,
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});
    return deleted;
  }

  async getPlatformUsers() {
    const users = await this.db.user.findMany({
      where: { tenantId: null, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((u) => ({
      id: u.id,
      name: u.name || u.email.split('@')[0],
      email: u.email,
      role: 'Super Admin',
      status: u.status,
      tenantAccess: 'ALL',
      lastActive: u.lastActivity || 'Just now',
      createdAt: u.createdAt.toISOString().split('T')[0],
      initials: u.initials || 'SA',
    }));
  }

  async getAuditLogs() {
    const logs = await this.db.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { tenant: true },
    });

    return logs.map((l) => ({
      id: l.id,
      timestamp: l.createdAt.toLocaleString(),
      actor: 'Platform Administrator',
      actorEmail: 'superadmin@system.com',
      actorRole: 'Super Admin',
      action: l.action,
      resource: l.resource,
      tenant: l.tenant?.name || 'Global Platform',
      tenantId: l.tenantId || undefined,
      ipAddress: l.ipAddress || '127.0.0.1',
      status: 'Success',
      severity: 'INFO',
      details: l.resourceId
        ? `Target ID: ${l.resourceId}`
        : 'Operation succeeded',
    }));
  }

  async getSettings() {
    const settings = await this.db.systemSetting.findMany();
    const settingsMap: Record<string, string> = {};
    settings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    return {
      maintenanceMode: settingsMap['maintenanceMode'] === 'true',
      allowRegistration: settingsMap['allowRegistration'] !== 'false',
      defaultMaxUsers: parseInt(settingsMap['defaultMaxUsers'] || '100', 10),
      securityAuditInterval: settingsMap['securityAuditInterval'] || '7d',
    };
  }

  async updateSettings(data: Record<string, any>) {
    for (const key of Object.keys(data)) {
      await this.db.systemSetting.upsert({
        where: { key },
        update: { value: String(data[key]) },
        create: { key, value: String(data[key]) },
      });
    }
    return this.getSettings();
  }

  async provisionTenantAdmin(tenantId: string, data: any) {
    const tenant = await this.db.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const email = (
      data.email ||
      tenant.ownerEmail ||
      `admin@${tenant.slug}.com`
    )
      .trim()
      .toLowerCase();
    const name = (
      data.name ||
      data.ownerName ||
      tenant.ownerName ||
      'Tenant Administrator'
    ).trim();
    const password = data.password || 'Admin@123';
    const passwordHash = await bcrypt.hash(password, 10);
    const initials =
      name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2) || 'TA';

    // 1. Ensure an Admin Role exists for this tenant
    const roleCode = `admin_${tenant.id.replace(/-/g, '_')}`;
    let adminRole = await this.db.role.findFirst({
      where: {
        OR: [
          {
            tenantId: tenant.id,
            name: { contains: 'Admin', mode: 'insensitive' },
          },
          {
            tenantId: tenant.id,
            code: { contains: 'admin', mode: 'insensitive' },
          },
          { code: roleCode },
          { code: `${tenant.slug}_admin` },
        ],
      },
    });

    if (!adminRole) {
      adminRole = await this.db.role.upsert({
        where: { code: roleCode },
        create: {
          tenantId: tenant.id,
          name: 'Tenant Administrator',
          code: roleCode,
          description: `Full administrative workspace permissions for ${tenant.name}`,
          isSystem: true,
        },
        update: {
          tenantId: tenant.id,
          name: 'Tenant Administrator',
        },
      });
    }

    // Link all permissions to role
    const allPerms = await this.db.permission.findMany();
    for (const perm of allPerms) {
      await this.db.rolePermission
        .upsert({
          where: {
            roleId_permissionId: {
              roleId: adminRole.id,
              permissionId: perm.id,
            },
          },
          create: { roleId: adminRole.id, permissionId: perm.id },
          update: {},
        })
        .catch(() => {});
    }

    // 2. Create or update the Tenant Admin User
    let user = await this.db.user.findUnique({ where: { email } });
    if (user) {
      user = await this.db.user.update({
        where: { id: user.id },
        data: {
          tenantId: tenant.id,
          email,
          name,
          passwordHash,
          isActive: true,
          status: 'ACTIVE',
          initials,
          jobTitle: data.jobTitle || user.jobTitle || 'Tenant Administrator',
        },
      });
    } else {
      user = await this.db.user.create({
        data: {
          tenantId: tenant.id,
          email,
          name,
          passwordHash,
          jobTitle: data.jobTitle || 'Tenant Administrator',
          initials,
          status: 'ACTIVE',
          isActive: true,
        },
      });
    }

    // 3. Assign the Admin Role to this User
    await this.db.userRole
      .upsert({
        where: { userId_roleId: { userId: user.id, roleId: adminRole.id } },
        create: { userId: user.id, roleId: adminRole.id },
        update: {},
      })
      .catch(() => {});

    // 4. Update tenant owner metadata
    await this.db.tenant.update({
      where: { id: tenant.id },
      data: { ownerEmail: email, ownerName: name },
    });

    await this.db.auditLog
      .create({
        data: {
          tenantId: tenant.id,
          action: 'Provisioned tenant admin',
          resource: `Tenant / ${tenant.name}`,
          ipAddress: '127.0.0.1',
          resourceId: user.id,
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: adminRole.name,
        status: user.status,
      },
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        ownerEmail: email,
        ownerName: name,
      },
      temporaryPassword: password,
    };
  }

  async impersonateTenant(tenantId: string) {
    const tenant = await this.db.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    // Find an active user in this tenant
    let adminUser = await this.db.user.findFirst({
      where: {
        tenantId,
        deletedAt: null,
        isActive: true,
      },
      include: {
        userRoles: { include: { role: true } },
      },
    });

    if (!adminUser) {
      // Auto-provision an admin user if tenant has none
      const provisionRes = await this.provisionTenantAdmin(tenantId, {
        email: tenant.ownerEmail || `admin@${tenant.slug}.com`,
        name: tenant.ownerName || 'Admin User',
      });
      adminUser = await this.db.user.findUnique({
        where: { id: provisionRes.user.id },
        include: { userRoles: { include: { role: true } } },
      });
    }

    if (!adminUser) {
      throw new NotFoundException(
        'Could not provision or find an administrator for this tenant',
      );
    }

    if (!this.authService) {
      throw new Error(
        'AuthService is required for tenant impersonation tokens',
      );
    }

    const tokens = await this.authService.generateTokens(adminUser);
    const profile = await this.authService.getProfile(adminUser.id);

    await this.db.auditLog
      .create({
        data: {
          tenantId: tenant.id,
          action: 'Super Admin impersonated tenant admin',
          resource: `Tenant / ${tenant.name}`,
          ipAddress: '127.0.0.1',
          resourceId: adminUser.id,
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});

    return {
      ...tokens,
      user: profile,
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        domain: tenant.domain,
        plan: tenant.plan,
        status: tenant.status,
      },
    };
  }
}
