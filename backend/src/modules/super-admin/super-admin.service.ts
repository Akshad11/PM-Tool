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
    const targetId = tenantId || data?.tenantId;
    let tenant = await this.db.tenant.findUnique({ where: { id: targetId } });
    if (!tenant && typeof this.db.tenant.findFirst === 'function') {
      tenant = await this.db.tenant.findFirst({
        where: { slug: targetId },
      });
    }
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
        tenantId: tenant.id,
        OR: [
          { name: { contains: 'Admin', mode: 'insensitive' } },
          { code: { contains: 'admin', mode: 'insensitive' } },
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

    // Link permissions to role
    const allPerms = await this.db.permission.findMany();
    const targetPerms =
      data.permissions && Array.isArray(data.permissions) && data.permissions.length > 0
        ? allPerms.filter((p) => data.permissions.includes(p.code))
        : allPerms;

    for (const perm of targetPerms) {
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

    // 2. Create or update the Tenant Admin User - Explicitly set tenantId
    let user = await this.db.user.findUnique({ where: { email } });
    if (user) {
      user = await this.db.user.update({
        where: { id: user.id },
        data: {
          tenantId: tenant.id, // Explicitly set tenantId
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
          tenantId: tenant.id, // Explicitly set tenantId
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

    // 4. Update tenant owner metadata only if no owner or explicitly marked
    if (!tenant.ownerEmail || data.isPrimaryOwner) {
      await this.db.tenant.update({
        where: { id: tenant.id },
        data: { ownerEmail: email, ownerName: name },
      });
    }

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
        tenantId: tenant.id,
        tenantName: tenant.name,
        tenantSlug: tenant.slug,
        email: user.email,
        name: user.name,
        role: adminRole.name,
        status: user.status,
      },
      tenant: {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        ownerEmail: tenant.ownerEmail || email,
        ownerName: tenant.ownerName || name,
      },
      temporaryPassword: password,
    };
  }

  async impersonateTenant(tenantId: string) {
    const tenant = await this.db.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    // 1. First look for an existing user who is explicitly a Tenant Administrator
    let adminUser = await this.db.user.findFirst({
      where: {
        tenantId,
        deletedAt: null,
        isActive: true,
        userRoles: {
          some: {
            role: {
              OR: [
                { code: { contains: 'admin', mode: 'insensitive' } },
                { name: { contains: 'admin', mode: 'insensitive' } },
              ],
            },
          },
        },
      },
      include: {
        userRoles: { include: { role: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    // 2. If no admin role found, look for tenant owner
    if (!adminUser && tenant.ownerEmail) {
      adminUser = await this.db.user.findFirst({
        where: {
          tenantId,
          email: tenant.ownerEmail,
          deletedAt: null,
          isActive: true,
        },
        include: {
          userRoles: { include: { role: true } },
        },
      });
    }

    // 3. Ensure a Tenant Administrator role exists for this tenant
    let adminRole = await this.db.role.findFirst({
      where: {
        tenantId,
        OR: [
          { code: { contains: 'admin', mode: 'insensitive' } },
          { name: { contains: 'admin', mode: 'insensitive' } },
        ],
      },
    });

    if (!adminRole) {
      adminRole = await this.db.role.create({
        data: {
          tenantId,
          name: 'Tenant Administrator',
          code: `admin_${tenant.id.replace(/-/g, '_')}`,
          description: `Full administrative access for ${tenant.name}`,
          isSystem: true,
        },
      });
    }

    // Ensure all platform permissions are granted to this adminRole
    const allPermissions = await this.db.permission.findMany();
    for (const perm of allPermissions) {
      const existingRp = await this.db.rolePermission.findFirst({
        where: { roleId: adminRole.id, permissionId: perm.id },
      });
      if (!existingRp) {
        await this.db.rolePermission.create({
          data: { roleId: adminRole.id, permissionId: perm.id },
        });
      }
    }

    // 4. If still no active user, auto-provision one with full tenant admin access
    if (!adminUser) {
      const defaultEmail = tenant.ownerEmail || `admin@${tenant.slug || 'tenant'}.internal`;
      const passHash = await bcrypt.hash('Admin@123', 10);
      adminUser = await this.db.user.create({
        data: {
          tenantId,
          email: defaultEmail,
          name: tenant.ownerName || `${tenant.name} Administrator`,
          jobTitle: 'Tenant Administrator',
          passwordHash: passHash,
          status: 'ACTIVE',
          isActive: true,
        },
        include: { userRoles: { include: { role: true } } },
      });
    }

    // 5. Ensure adminUser is explicitly assigned the Tenant Administrator role
    const hasAdminRole = adminUser.userRoles?.some((ur: any) =>
      ur.role?.code?.toLowerCase().includes('admin') || ur.role?.name?.toLowerCase().includes('admin'),
    );
    if (!hasAdminRole) {
      await this.db.userRole.create({
        data: {
          userId: adminUser.id,
          roleId: adminRole.id,
        },
      });
    }

    if (!this.authService) {
      throw new Error(
        'AuthService is required for tenant impersonation tokens',
      );
    }

    const tokens = await this.authService.generateTokens(adminUser);
    const profile = await this.authService.getProfile(adminUser.id);
    profile.authRole = 'TENANT_ADMIN';
    if (!profile.permissions || profile.permissions.length === 0) {
      profile.permissions = allPermissions.map((p) => p.code);
    }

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

  // ─── Tenant Administrators & Permissions Management ──────────────────────
  async getTenantAdminUsers() {
    const tenants = await this.db.tenant.findMany({
      where: { deletedAt: null },
      include: {
        users: {
          where: { deletedAt: null },
          include: {
            userRoles: {
              include: {
                role: {
                  include: {
                    rolePermissions: {
                      include: {
                        permission: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    const defaultAdminPerms = [
      'tenant.view',
      'tenant.update',
      'tenant.billing',
      'user.view',
      'user.manage',
      'role.view',
      'role.manage',
      'project.view',
      'project.manage',
      'issue.view',
      'issue.manage',
      'sprint.view',
      'sprint.manage',
      'audit.view',
      'audit.export',
    ];

    const adminUsers: any[] = [];

    for (const tenant of tenants) {
      const admins = tenant.users.filter(
        (u) =>
          u.email === tenant.ownerEmail ||
          u.userRoles.some(
            (ur) =>
              ur.role.code.toLowerCase().includes('admin') ||
              ur.role.code.toLowerCase().includes('owner'),
          ) ||
          u.jobTitle?.toLowerCase().includes('admin'),
      );

      if (admins.length === 0 && tenant.ownerEmail) {
        adminUsers.push({
          id: `admin-${tenant.id}`,
          tenantId: tenant.id,
          tenantName: tenant.name,
          tenantSlug: tenant.slug,
          name: tenant.ownerName || 'Admin User',
          email: tenant.ownerEmail,
          jobTitle: 'Tenant Administrator',
          status: tenant.status === 'SUSPENDED' ? 'INACTIVE' : 'ACTIVE',
          assignedRole: 'Tenant Administrator (Owner)',
          permissions: defaultAdminPerms,
          lastActive: 'Recently',
          createdAt: tenant.createdAt.toISOString().split('T')[0],
        });
      } else {
        for (const admin of admins) {
          const permissionCodes = new Set<string>();
          let roleName = 'Tenant Administrator';
          for (const ur of admin.userRoles) {
            roleName = ur.role.name || roleName;
            for (const rp of ur.role.rolePermissions) {
              if (rp.permission?.code) {
                permissionCodes.add(rp.permission.code);
              }
            }
          }

          if (permissionCodes.size === 0) {
            defaultAdminPerms.forEach((c) => permissionCodes.add(c));
          }

          adminUsers.push({
            id: admin.id,
            tenantId: tenant.id,
            tenantName: tenant.name,
            tenantSlug: tenant.slug,
            name: admin.name || admin.email.split('@')[0],
            email: admin.email,
            jobTitle: admin.jobTitle || 'Tenant Administrator',
            status:
              admin.isActive && admin.status === 'ACTIVE'
                ? 'ACTIVE'
                : 'INACTIVE',
            assignedRole: roleName,
            permissions: Array.from(permissionCodes),
            lastActive: admin.lastActivity || 'Just now',
            createdAt: admin.createdAt.toISOString().split('T')[0],
          });
        }
      }
    }

    return adminUsers;
  }

  async updateTenantAdminStatus(
    userId: string,
    status: 'ACTIVE' | 'INACTIVE',
  ) {
    if (userId.startsWith('admin-')) {
      const tenantId = userId.replace('admin-', '');
      const tenant = await this.db.tenant.findUnique({ where: { id: tenantId } });
      if (tenant) {
        const provisioned = await this.provisionTenantAdmin(tenantId, {
          email: tenant.ownerEmail || `admin@${tenant.slug}.com`,
          name: tenant.ownerName || 'Admin User',
        });
        userId = provisioned.user.id;
      }
    }

    const user = await this.db.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Tenant administrator not found');

    const updated = await this.db.user.update({
      where: { id: userId },
      data: {
        status: status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE',
        isActive: status === 'ACTIVE',
      },
    });

    await this.db.auditLog
      .create({
        data: {
          tenantId: user.tenantId,
          action: `Super Admin set administrator status to ${status}`,
          resource: `Admin / ${user.email}`,
          ipAddress: '127.0.0.1',
          resourceId: user.id,
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});

    return {
      id: updated.id,
      status: updated.status,
      isActive: updated.isActive,
    };
  }

  async updateTenantAdminPermissions(
    userId: string,
    permissions: string[],
  ) {
    if (userId.startsWith('admin-')) {
      const tenantId = userId.replace('admin-', '');
      const tenant = await this.db.tenant.findUnique({ where: { id: tenantId } });
      if (tenant) {
        const provisioned = await this.provisionTenantAdmin(tenantId, {
          email: tenant.ownerEmail || `admin@${tenant.slug}.com`,
          name: tenant.ownerName || 'Admin User',
        });
        userId = provisioned.user.id;
      }
    }

    const user = await this.db.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });

    if (!user) throw new NotFoundException('Tenant administrator not found');

    let adminRole = user.userRoles[0]?.role;
    if (!adminRole && user.tenantId) {
      adminRole = await this.db.role.create({
        data: {
          tenantId: user.tenantId,
          name: 'Tenant Administrator',
          code: `admin_${user.tenantId.substring(0, 8)}`,
          description: 'Customized tenant administrator role',
          isSystem: true,
        },
      });
      await this.db.userRole.create({
        data: { userId: user.id, roleId: adminRole.id },
      });
    }

    if (adminRole) {
      // Clear existing role permissions
      await this.db.rolePermission.deleteMany({
        where: { roleId: adminRole.id },
      });

      // Find or create permission records and link
      for (const code of permissions) {
        let perm = await this.db.permission.findUnique({ where: { code } });
        if (!perm) {
          perm = await this.db.permission.create({
            data: {
              code,
              name: code
                .split('.')
                .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                .join(' '),
              description: `Permission for ${code}`,
            },
          });
        }

        await this.db.rolePermission
          .create({
            data: {
              roleId: adminRole.id,
              permissionId: perm.id,
            },
          })
          .catch(() => {});
      }
    }

    await this.db.auditLog
      .create({
        data: {
          tenantId: user.tenantId,
          action: 'Super Admin updated administrator permissions',
          resource: `Admin / ${user.email}`,
          ipAddress: '127.0.0.1',
          resourceId: user.id,
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});

    return { success: true, permissions };
  }

  async resetTenantAdminPassword(userId: string, newPassword?: string) {
    const password = newPassword || `Pulse@${Math.random().toString(36).slice(-8)}!1`;
    const passwordHash = await bcrypt.hash(password, 10);

    let user = await this.db.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Administrator user not found');

    await this.db.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    await this.db.auditLog
      .create({
        data: {
          tenantId: user.tenantId,
          action: 'Super Admin reset administrator password',
          resource: `Admin / ${user.email}`,
          ipAddress: '127.0.0.1',
          resourceId: user.id,
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});

    return {
      success: true,
      userId: user.id,
      email: user.email,
      temporaryPassword: password,
      message: 'Password reset successfully',
    };
  }

  async createTenantAdmin(
    tenantId: string,
    data: { email: string; name: string; jobTitle?: string; password?: string; permissions?: string[] },
  ) {
    return this.provisionTenantAdmin(tenantId, data);
  }

  // ─── Global Seed Roles & Permission Matrix ────────────────────────────────
  async getSeedRolesAndPermissions() {
    const platformPermissions = [
      // Tenants & Organization
      {
        code: 'tenant.view',
        name: 'View Organization',
        module: 'Organization',
        description: 'Inspect organization parameters, subscription plan, and seat quotas',
      },
      {
        code: 'tenant.update',
        name: 'Update Organization Settings',
        module: 'Organization',
        description: 'Change organization vanity domain, name, timezone, and security policies',
      },
      {
        code: 'tenant.billing',
        name: 'Manage Billing & Invoices',
        module: 'Organization',
        description: 'Upgrade plan tiers, manage payment instruments, and download invoices',
      },

      // Identity & Access Management
      {
        code: 'user.view',
        name: 'View Workspace Members',
        module: 'IAM',
        description: 'List team members and inspect profile details',
      },
      {
        code: 'user.manage',
        name: 'Manage & Invite Users',
        module: 'IAM',
        description: 'Invite new employees, reset credentials, deactivate members, and assign roles',
      },
      {
        code: 'role.view',
        name: 'View Roles & Scopes',
        module: 'IAM',
        description: 'View custom workspace roles and permission matrix',
      },
      {
        code: 'role.manage',
        name: 'Create & Modify Roles',
        module: 'IAM',
        description: 'Create customized workspace roles and toggle granular permission scopes',
      },

      // Projects & Governance
      {
        code: 'project.view',
        name: 'View Projects',
        module: 'Projects',
        description: 'Inspect workspace project boards, roadmaps, and details',
      },
      {
        code: 'project.create',
        name: 'Create New Projects',
        module: 'Projects',
        description: 'Provision new project workspaces with key prefixes and custom settings',
      },
      {
        code: 'project.update',
        name: 'Edit Project Settings',
        module: 'Projects',
        description: 'Modify project details, assign project leads, and adjust workflows',
      },
      {
        code: 'project.delete',
        name: 'Archive & Delete Projects',
        module: 'Projects',
        description: 'Archive or permanently remove project nodes from workspace',
      },

      // Issues & Workflows
      {
        code: 'issue.view',
        name: 'Browse & Search Issues',
        module: 'Issues',
        description: 'View epics, tasks, stories, bugs, and activity threads',
      },
      {
        code: 'issue.create',
        name: 'Create Tasks & Epics',
        module: 'Issues',
        description: 'Create new issue tickets, assign story points, and upload attachments',
      },
      {
        code: 'issue.update',
        name: 'Update & Transition Issues',
        module: 'Issues',
        description: 'Change issue status, edit descriptions, log work, and manage subtasks',
      },
      {
        code: 'issue.assign',
        name: 'Assign Issues',
        module: 'Issues',
        description: 'Reassign tasks and epics to other team members',
      },
      {
        code: 'issue.delete',
        name: 'Delete Issues',
        module: 'Issues',
        description: 'Permanently remove issue tickets from project backlog',
      },

      // Agile & Sprints
      {
        code: 'sprint.view',
        name: 'View Sprint Boards',
        module: 'Sprints',
        description: 'Inspect active sprint Kanban boards and velocity charts',
      },
      {
        code: 'sprint.manage',
        name: 'Sprint Lifecycle Governance',
        module: 'Sprints',
        description: 'Create sprints, plan backlogs, start cycles, and complete sprint retrospectives',
      },

      // Compliance & Telemetry
      {
        code: 'audit.view',
        name: 'View Security Audit Logs',
        module: 'Audit & Compliance',
        description: 'Inspect tenant security event timeline and member login logs',
      },
      {
        code: 'audit.export',
        name: 'Export Compliance Telemetry',
        module: 'Audit & Compliance',
        description: 'Download signed CSV/JSON compliance audit ledgers',
      },
      {
        code: 'settings.update',
        name: 'Global Workspace Configuration',
        module: 'Audit & Compliance',
        description: 'Configure tenant-level integrations, edge webhooks, and default issue states',
      },
    ];

    // Template seed roles that every tenant receives on creation
    const seedRoles = [
      {
        id: 'seed-role-tenant-admin',
        name: 'Tenant Administrator (Owner)',
        code: 'tenant_admin',
        description: 'Unrestricted administrative authority across all projects, members, billing, and settings in this organization.',
        isDefault: true,
        category: 'Administration',
        permissionCodes: platformPermissions.map((p) => p.code),
      },
      {
        id: 'seed-role-project-manager',
        name: 'Project Manager',
        code: 'project_manager',
        description: 'Project governance, sprint planning, backlog triage, milestone tracking, and velocity reporting.',
        isDefault: true,
        category: 'Project Management',
        permissionCodes: [
          'feature.view',
          'feature.create',
          'feature.update',
          'feature.delete',
          'project.view',
          'project.create',
          'project.update',
          'project.manage',
          'project.delete',
          'project.edit',
          'issue.view',
          'issue.create',
          'issue.update',
          'issue.edit_own',
          'issue.edit_all',
          'issue.assign',
          'issue.delete',
          'subtask.manage',
          'sprint.view',
          'sprint.manage',
          'board.reorder',
          'team.view',
          'user.view',
          'role.view',
          'audit.view',
          'comments.create',
          'attachments.upload',
        ],
      },
      {
        id: 'seed-role-lead-engineer',
        name: 'Lead Engineer / Scrum Master',
        code: 'lead_engineer',
        description: 'Team leadership, sprint execution, story point estimation, issue transition review, and technical subtask workflows.',
        isDefault: true,
        category: 'Engineering',
        permissionCodes: [
          'project.view',
          'issue.view',
          'issue.create',
          'issue.update',
          'issue.assign',
          'sprint.view',
          'sprint.manage',
          'user.view',
          'role.view',
        ],
      },
      {
        id: 'seed-role-developer',
        name: 'Software Engineer / Contributor',
        code: 'developer',
        description: 'Active contributor with rights to create issues, write comments, complete subtasks, and transition board cards.',
        isDefault: true,
        category: 'Engineering',
        permissionCodes: [
          'project.view',
          'issue.view',
          'issue.create',
          'issue.update',
          'sprint.view',
          'user.view',
          'role.view',
        ],
      },
      {
        id: 'seed-role-viewer',
        name: 'Viewer / Stakeholder',
        code: 'viewer',
        description: 'Read-only stakeholder access to review progress on boards, backlogs, and roadmaps without editing privileges.',
        isDefault: true,
        category: 'General',
        permissionCodes: ['project.view', 'issue.view', 'sprint.view', 'user.view', 'role.view'],
      },
    ];

    return {
      seedRoles,
      platformPermissions,
    };
  }

  async updateSeedRole(
    roleId: string,
    data: { name?: string; description?: string; permissionCodes: string[] },
  ) {
    await this.db.auditLog
      .create({
        data: {
          action: `Super Admin updated seed template role ${roleId}`,
          resource: `Seed Role Template / ${roleId}`,
          ipAddress: '127.0.0.1',
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});

    return { success: true, roleId, ...data };
  }

  async createSeedRole(data: {
    name: string;
    code: string;
    description: string;
    category?: string;
    permissionCodes: string[];
  }) {
    const roleId = `seed-role-${data.code.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

    await this.db.auditLog
      .create({
        data: {
          action: `Super Admin created new seed template role ${data.name}`,
          resource: `Seed Role Template / ${data.code}`,
          ipAddress: '127.0.0.1',
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});

    return {
      id: roleId,
      name: data.name,
      code: data.code,
      description: data.description,
      category: data.category || 'General',
      isDefault: false,
      permissionCodes: data.permissionCodes,
    };
  }

  async syncSeedRolesToTenant(tenantId: string) {
    const tenant = await this.db.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const { seedRoles, platformPermissions } =
      await this.getSeedRolesAndPermissions();

    // Ensure all platform permissions exist in database
    for (const perm of platformPermissions) {
      await this.db.permission
        .upsert({
          where: { code: perm.code },
          create: {
            code: perm.code,
            name: perm.name,
            description: perm.description,
          },
          update: { name: perm.name, description: perm.description },
        })
        .catch(() => {});
    }

    // Seed roles into this tenant
    for (const seedRole of seedRoles) {
      const roleCode = `${seedRole.code}_${tenant.slug}`.toLowerCase();
      const role = await this.db.role.upsert({
        where: { code: roleCode },
        create: {
          tenantId: tenant.id,
          name: seedRole.name,
          code: roleCode,
          description: seedRole.description,
          isSystem: true,
        },
        update: {
          name: seedRole.name,
          description: seedRole.description,
        },
      });

      // Attach permissions
      for (const permCode of seedRole.permissionCodes) {
        const perm = await this.db.permission.findUnique({
          where: { code: permCode },
        });
        if (perm) {
          await this.db.rolePermission
            .upsert({
              where: {
                roleId_permissionId: {
                  roleId: role.id,
                  permissionId: perm.id,
                },
              },
              create: { roleId: role.id, permissionId: perm.id },
              update: {},
            })
            .catch(() => {});
        }
      }
    }

    await this.db.auditLog
      .create({
        data: {
          tenantId: tenant.id,
          action: 'Super Admin synced template seed roles to tenant',
          resource: `Tenant / ${tenant.name}`,
          ipAddress: '127.0.0.1',
          resourceId: tenant.id,
          correlationId: randomUUID(),
        },
      })
      .catch(() => {});

    return {
      success: true,
      message: `Successfully seeded ${seedRoles.length} template roles to ${tenant.name}`,
    };
  }
}

