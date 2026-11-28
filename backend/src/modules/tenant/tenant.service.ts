import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CacheService } from '../../infrastructure/cache/cache.service';
import { CacheKeys } from '../../infrastructure/cache/keys/cache-keys';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class TenantService {
  constructor(
    private readonly db: DatabaseService,
    private readonly cache: CacheService,
  ) { }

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

  async getPermissions() {
    const defaultPermissions = [
      // Features & Requirements (Portfolio Backlog)
      { code: 'feature.view', name: 'View Features', category: 'Features & Portfolio', description: 'Can view portfolio features, roadmap, and requirements hierarchy' },
      { code: 'feature.create', name: 'Create Features', category: 'Features & Portfolio', description: 'Can create top-level portfolio features and requirements' },
      { code: 'feature.update', name: 'Update Features', category: 'Features & Portfolio', description: 'Can edit feature details, roadmap alignment, and completion state' },
      { code: 'feature.delete', name: 'Delete Features', category: 'Features & Portfolio', description: 'Can delete portfolio features and backlog epics' },

      // Tasks & Sub-tasks
      { code: 'issue.view', name: 'View Issues & Sub-tasks', category: 'Tasks & Sub-tasks', description: 'Can view work items, tickets, and task hierarchy' },
      { code: 'issue.create', name: 'Create Work Items', category: 'Tasks & Sub-tasks', description: 'Can create stories, bugs, epics, and tasks' },
      { code: 'issue.update', name: 'Update Issues', category: 'Tasks & Sub-tasks', description: 'Can edit descriptions, story points, and transition issue states' },
      { code: 'issue.edit_own', name: 'Edit Assigned Tasks', category: 'Tasks & Sub-tasks', description: 'Can update details of tasks assigned to self' },
      { code: 'issue.edit_all', name: 'Edit All Tasks', category: 'Tasks & Sub-tasks', description: 'Can edit any task across the project' },
      { code: 'issue.assign', name: 'Assign & Reassign', category: 'Tasks & Sub-tasks', description: 'Can assign tasks and sub-tasks to members' },
      { code: 'issue.delete', name: 'Delete Work Items', category: 'Tasks & Sub-tasks', description: 'Can delete tasks, stories, and child work items' },
      { code: 'subtask.manage', name: 'Manage Sub-tasks', category: 'Tasks & Sub-tasks', description: 'Can create, update, and decompose Azure DevOps sub-tasks' },

      // Sprints & Boards
      { code: 'sprint.view', name: 'View Sprints & Boards', category: 'Sprints & Boards', description: 'Can view active sprint board, backlog, and velocity' },
      { code: 'sprint.manage', name: 'Manage Sprints', category: 'Sprints & Boards', description: 'Can start, complete, and plan sprint iterations' },
      { code: 'board.reorder', name: 'Reorder Board Columns', category: 'Sprints & Boards', description: 'Can move work items across board swimlanes and rank backlogs' },

      // Projects
      { code: 'project.view', name: 'View Projects', category: 'Projects', description: 'Can view project roadmap, boards, and overview' },
      { code: 'project.create', name: 'Create Projects', category: 'Projects', description: 'Can provision new team project workspaces and keys' },
      { code: 'project.update', name: 'Edit Project Settings', category: 'Projects', description: 'Can update project properties, leads, and configurations' },
      { code: 'project.edit', name: 'Edit Project Settings (Legacy)', category: 'Projects', description: 'Can update project properties and configurations' },
      { code: 'project.delete', name: 'Delete & Archive Projects', category: 'Projects', description: 'Can archive or remove project spaces' },

      // Teams & Collaboration
      { code: 'team.view', name: 'View Team Members', category: 'Teams & Collaboration', description: 'Can view team directory and member workload' },
      { code: 'comments.create', name: 'Post Comments & Worklogs', category: 'Teams & Collaboration', description: 'Can post comments and update discussion threads' },
      { code: 'attachments.upload', name: 'Upload Attachments', category: 'Teams & Collaboration', description: 'Can attach documents and artifacts to tasks' },

      // Identity & Access Management
      { code: 'user.view', name: 'View Members', category: 'Identity & Access', description: 'Can view tenant members and profile listings' },
      { code: 'user.manage', name: 'Manage Users & Invitations', category: 'Identity & Access', description: 'Can invite members, deactivate accounts, and manage users' },
      { code: 'role.view', name: 'View Tenant Roles', category: 'Identity & Access', description: 'Can inspect role definitions and permission scopes' },
      { code: 'role.manage', name: 'Manage Roles & Permissions', category: 'Identity & Access', description: 'Can create and configure custom tenant roles and permissions' },

      // Workspace & Compliance
      { code: 'tenant.update', name: 'Tenant Settings', category: 'Workspace & Compliance', description: 'Can update organization timezone, vanity settings, and policies' },
      { code: 'tenant.billing', name: 'Manage Billing & Invoices', category: 'Workspace & Compliance', description: 'Can manage subscriptions, payment methods, and invoices' },
      { code: 'audit.view', name: 'View Audit Logs', category: 'Workspace & Compliance', description: 'Can view workspace security audit history' },
      { code: 'audit.export', name: 'Export Audit Logs', category: 'Workspace & Compliance', description: 'Can export workspace audit log ledgers to CSV/JSON' },
      { code: 'settings.update', name: 'Platform/Tenant Settings', category: 'Workspace & Compliance', description: 'Can update workspace integrations and default settings' },
    ];

    for (const p of defaultPermissions) {
      await this.db.permission
        .upsert({
          where: { code: p.code },
          update: { name: p.name, description: p.description },
          create: { name: p.name, code: p.code, description: p.description },
        })
        .catch(() => { });
    }

    // Group into categories for frontend consumers
    const categoriesMap: Record<string, { id?: string; name: string; description: string; code: string }[]> = {};
    for (const perm of defaultPermissions) {
      if (!categoriesMap[perm.category]) {
        categoriesMap[perm.category] = [];
      }
      categoriesMap[perm.category].push({
        code: perm.code,
        name: perm.code, // key expected by checkbox matrices
        description: perm.description,
      });
    }

    return Object.entries(categoriesMap).map(([category, permissions]) => ({
      category,
      permissions,
    }));
  }

  async createTenantUser(tenantId: string, data: any, actorId?: string) {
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
        .toUpperCase()
        .slice(0, 2) || 'U';

    const user = await this.db.user.create({
      data: {
        tenantId,
        email: data.email.trim().toLowerCase(),
        name: fullName,
        jobTitle: data.jobTitle || data.title || data.role || 'Developer',
        department: data.department || null,
        initials,
        passwordHash,
        status: data.status || 'ACTIVE',
      },
    });

    // 1. Custom permissions handling
    if (
      data.customPermissions &&
      Array.isArray(data.customPermissions) &&
      data.customPermissions.length > 0
    ) {
      const roleCode = `custom_${tenantId.slice(0, 8)}_${user.id.slice(0, 8)}`;
      const customRole = await this.db.role.create({
        data: {
          tenantId,
          name: `${fullName} (Custom Role)`,
          code: roleCode,
          description: `Custom permissions for ${fullName}`,
          isSystem: false,
        },
      });

      const perms = await this.db.permission.findMany({
        where: { code: { in: data.customPermissions } },
      });

      for (const p of perms) {
        await this.db.rolePermission
          .create({
            data: { roleId: customRole.id, permissionId: p.id },
          })
          .catch(() => { });
      }

      await this.db.userRole.create({
        data: { userId: user.id, roleId: customRole.id },
      });
    } else if (data.roleId) {
      // 2. Direct role assignment by roleId (validate role belongs strictly to this tenant)
      const validRole = await this.db.role.findFirst({
        where: { id: data.roleId, tenantId, deletedAt: null },
      });
      if (validRole) {
        await this.db.userRole
          .create({
            data: { userId: user.id, roleId: validRole.id },
          })
          .catch(() => { });
      }
    } else if (data.presetRole || data.role) {
      // 3. Match existing tenant role by name or code first (handles custom roles and presets)
      const roleSearch = (data.presetRole || data.role).trim();
      const existingTenantRole = await this.db.role.findFirst({
        where: {
          tenantId,
          deletedAt: null,
          OR: [
            { name: { equals: roleSearch, mode: 'insensitive' } },
            { code: { equals: roleSearch, mode: 'insensitive' } },
          ],
        },
      });

      if (existingTenantRole) {
        await this.db.userRole
          .create({
            data: { userId: user.id, roleId: existingTenantRole.id },
          })
          .catch(() => { });
      } else {
        // Fallback preset role mapping if not yet created
        const presetKey = roleSearch.toLowerCase();
        let roleCode = `${tenantId.slice(0, 8)}_developer`;
        let roleName = 'Contributor / Developer';
        let presetPermCodes = [
          'issue.view',
          'issue.create',
          'issue.edit_own',
          'issue.assign',
          'subtask.manage',
          'comments.create',
          'sprint.view',
        ];

        if (presetKey.includes('admin')) {
          roleCode = `admin_${tenantId.replace(/-/g, '_')}`;
          roleName = 'Tenant Administrator';
          presetPermCodes = [
            'project.view',
            'project.create',
            'project.edit',
            'sprint.view',
            'sprint.manage',
            'board.reorder',
            'issue.view',
            'issue.create',
            'issue.edit_own',
            'issue.edit_all',
            'issue.assign',
            'issue.delete',
            'subtask.manage',
            'comments.create',
            'attachments.upload',
            'team.view',
            'role.manage',
            'user.manage',
            'settings.update',
          ];
        } else if (presetKey.includes('manager') || presetKey.includes('lead')) {
          roleCode = `${tenantId.slice(0, 8)}_manager`;
          roleName = 'Project Lead / Manager';
          presetPermCodes = [
            'project.view',
            'project.create',
            'project.edit',
            'sprint.view',
            'sprint.manage',
            'board.reorder',
            'issue.view',
            'issue.create',
            'issue.edit_own',
            'issue.edit_all',
            'issue.assign',
            'issue.delete',
            'subtask.manage',
            'comments.create',
            'team.view',
          ];
        } else if (presetKey.includes('devops') || presetKey.includes('release')) {
          roleCode = `${tenantId.slice(0, 8)}_devops`;
          roleName = 'DevOps / Release Engineer';
          presetPermCodes = [
            'project.view',
            'issue.view',
            'issue.create',
            'issue.edit_own',
            'issue.edit_all',
            'issue.assign',
            'subtask.manage',
            'comments.create',
            'sprint.view',
            'board.reorder',
            'attachments.upload',
          ];
        } else if (presetKey.includes('viewer') || presetKey.includes('stakeholder')) {
          roleCode = `${tenantId.slice(0, 8)}_viewer`;
          roleName = 'Viewer / Stakeholder';
          presetPermCodes = ['project.view', 'sprint.view', 'issue.view', 'team.view'];
        }

        const role = await this.db.role.upsert({
          where: { code: roleCode },
          update: { name: roleName },
          create: {
            tenantId,
            name: roleName,
            code: roleCode,
            description: `Preset role: ${roleName}`,
            isSystem: roleName === 'Tenant Administrator',
          },
        });

        const perms = await this.db.permission.findMany({
          where: { code: { in: presetPermCodes } },
        });

        for (const p of perms) {
          await this.db.rolePermission
            .upsert({
              where: { roleId_permissionId: { roleId: role.id, permissionId: p.id } },
              update: {},
              create: { roleId: role.id, permissionId: p.id },
            })
            .catch(() => { });
        }

        await this.db.userRole
          .create({
            data: { userId: user.id, roleId: role.id },
          })
          .catch(() => { });
      }
    }

    // 3. Link team if teamId is provided
    if (data.teamId) {
      await this.db.teamMember
        .create({
          data: { teamId: data.teamId, userId: user.id },
        })
        .catch(() => { });
    }

    await this.db.auditLog
      .create({
        data: {
          tenantId,
          userId: actorId || user.id,
          action: 'user.created',
          resource: 'User',
          resourceId: user.id,
          correlationId: crypto.randomUUID(),
          newValues: { name: user.name, email: user.email, jobTitle: user.jobTitle },
        },
      })
      .catch(() => { });

    return user;
  }

  async updateTenantUser(tenantId: string, userId: string, data: any, actorId?: string) {
    const user = await this.db.user.findFirst({
      where: { id: userId, tenantId },
    });
    if (!user) throw new NotFoundException('User not found in tenant');

    if (data.status === 'INACTIVE') {
      await this.ensureNotLastAdmin(tenantId, userId, 'deactivate');
    }

    const updateData: any = {
      ...(data.name ? { name: data.name } : {}),
      ...(data.title || data.jobTitle ? { jobTitle: data.title || data.jobTitle } : {}),
      ...(data.department !== undefined ? { department: data.department } : {}),
      ...(data.status ? { status: data.status } : {}),
    };

    if (data.password && data.password.trim()) {
      updateData.passwordHash = await bcrypt.hash(data.password.trim(), 10);
    }

    const updated = await this.db.user.update({
      where: { id: userId },
      data: updateData,
    });

    if (data.status === 'INACTIVE') {
      await this.cache.del(CacheKeys.userRoles(userId)).catch(() => { });
      await this.cache.invalidatePattern(`user:${userId}:*`).catch(() => { });
    }

    await this.db.auditLog
      .create({
        data: {
          tenantId,
          userId: actorId || userId,
          action: 'user.updated',
          resource: 'User',
          resourceId: userId,
          correlationId: crypto.randomUUID(),
          newValues: updateData,
        },
      })
      .catch(() => { });

    return updated;
  }

  async changeTenantUserPassword(tenantId: string, userId: string, newPassword?: string, actorId?: string) {
    const user = await this.db.user.findFirst({
      where: { id: userId, tenantId, deletedAt: null },
    });
    if (!user) throw new NotFoundException('User not found in this workspace');

    const passwordToSet =
      newPassword && newPassword.trim().length >= 6
        ? newPassword.trim()
        : `User@${Math.random().toString(36).slice(-8)}!1`;

    const passwordHash = await bcrypt.hash(passwordToSet, 10);

    await this.db.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    await this.db.auditLog
      .create({
        data: {
          tenantId,
          userId,
          action: 'user.password.updated',
          resource: 'User',
          resourceId: user.id,
          correlationId: crypto.randomUUID(),
        },
      })
      .catch(() => { });

    await this.cache.invalidatePattern(`user:${userId}:*`).catch(() => { });

    return {
      success: true,
      userId: user.id,
      email: user.email,
      temporaryPassword: passwordToSet,
      message: 'Password updated successfully',
    };
  }

  private async ensureNotLastAdmin(tenantId: string, userId: string, actionName: string) {
    const userRole = await this.db.userRole.findFirst({
      where: { userId },
      include: { role: true },
    });
    const isAdmin =
      userRole?.role?.isSystem ||
      userRole?.role?.code === 'super_admin' ||
      userRole?.role?.code?.startsWith('admin_') ||
      userRole?.role?.name?.toLowerCase().includes('tenant administrator');

    if (isAdmin) {
      const remainingAdmins = await this.db.userRole.count({
        where: {
          user: {
            tenantId,
            status: 'ACTIVE',
            deletedAt: null,
            id: { not: userId },
          },
          OR: [
            { role: { isSystem: true, tenantId } },
            { role: { code: { startsWith: 'admin_' } } },
            { role: { name: { contains: 'Tenant Administrator', mode: 'insensitive' } } },
          ],
        },
      });

      if (remainingAdmins === 0) {
        throw new BadRequestException(
          `Cannot ${actionName} the last active Tenant Administrator. Assign another active member as Tenant Administrator first.`
        );
      }
    }
  }

  async deleteTenantUser(tenantId: string, userId: string, actorId?: string) {
    const user = await this.db.user.findFirst({
      where: { id: userId, tenantId },
    });
    if (!user) throw new NotFoundException('User not found in tenant');

    await this.ensureNotLastAdmin(tenantId, userId, 'deactivate');

    const res = await this.db.user.update({
      where: { id: userId },
      data: { deletedAt: new Date(), isActive: false, status: 'INACTIVE' },
    });

    // Invalidate user roles and session cache
    await this.cache.del(CacheKeys.userRoles(userId)).catch(() => { });
    await this.cache.invalidatePattern(`user:${userId}:*`).catch(() => { });

    await this.db.auditLog
      .create({
        data: {
          tenantId,
          userId: actorId || userId,
          action: 'user.deactivated',
          resource: 'User',
          resourceId: userId,
          correlationId: crypto.randomUUID(),
          newValues: { status: 'INACTIVE', isActive: false },
        },
      })
      .catch(() => { });

    return res;
  }

  async changeUserRole(tenantId: string, userId: string, roleIdOrName: string, actorId?: string) {
    if (!roleIdOrName || !roleIdOrName.trim()) {
      throw new NotFoundException('Role identifier or name is required');
    }

    // 1. Verify user exists and belongs to this tenant
    const user = await this.db.user.findFirst({
      where: { id: userId, tenantId, deletedAt: null },
    });
    if (!user) {
      throw new NotFoundException('User not found in this workspace');
    }

    // 2. Ensure all 5 standard workspace roles are seeded for this tenant
    await this.getTenantRoles(tenantId);

    // 3. Resolve role by UUID, exact name, or code
    const trimmedInput = roleIdOrName.trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmedInput);

    let validRole = await this.db.role.findFirst({
      where: {
        tenantId,
        deletedAt: null,
        OR: [
          ...(isUuid ? [{ id: trimmedInput }] : []),
          { name: { equals: trimmedInput, mode: 'insensitive' } },
          { code: { equals: trimmedInput, mode: 'insensitive' } },
        ],
      },
    });

    // 4. Fallback search by partial name or keyword (e.g. "Developer" -> "Contributor / Developer")
    if (!validRole) {
      const allRoles = await this.db.role.findMany({
        where: { tenantId, deletedAt: null },
      });
      const search = trimmedInput.toLowerCase();
      validRole =
        allRoles.find(
          (r) =>
            r.name.toLowerCase() === search ||
            r.name.toLowerCase().includes(search) ||
            search.includes(r.name.toLowerCase()) ||
            r.code.toLowerCase().includes(search)
        ) || null;
    }

    if (!validRole) {
      throw new NotFoundException(`Role '${roleIdOrName}' not found for this workspace`);
    }

    // Prevent demoting last active Tenant Administrator
    if (!validRole.isSystem && !validRole.code.startsWith('admin_')) {
      await this.ensureNotLastAdmin(tenantId, userId, 'demote');
    }

    // 5. Update user roles and job title
    await this.db.userRole.deleteMany({ where: { userId } });
    await this.db.userRole.create({
      data: { userId, roleId: validRole.id },
    });

    await this.db.user.update({
      where: { id: userId },
      data: { jobTitle: validRole.name },
    });

    // Invalidate user role cache in Redis
    await this.cache.del(CacheKeys.userRoles(userId)).catch(() => { });

    await this.db.auditLog
      .create({
        data: {
          tenantId,
          userId: actorId || userId,
          action: 'user.role_changed',
          resource: 'User',
          resourceId: userId,
          correlationId: crypto.randomUUID(),
          newValues: { roleId: validRole.id, roleName: validRole.name },
        },
      })
      .catch(() => { });

    return {
      success: true,
      userId,
      role: validRole.name,
      roleId: validRole.id,
      code: validRole.code,
    };
  }

  // Roles Management
  async getTenantRoles(tenantId: string) {
    // Ensure all standard system permissions exist in Permission table
    await this.getPermissions();

    const defaultRoles = [
      {
        name: 'Tenant Administrator',
        code: `admin_${tenantId.replace(/-/g, '_')}`,
        description: 'Full workspace administrator access and policy management',
        isSystem: true,
        perms: [
          'feature.view', 'feature.create', 'feature.update', 'feature.delete',
          'project.view', 'project.create', 'project.edit', 'project.update', 'project.delete',
          'sprint.view', 'sprint.manage', 'board.reorder',
          'issue.view', 'issue.create', 'issue.edit_own', 'issue.edit_all', 'issue.assign', 'issue.delete',
          'subtask.manage', 'comments.create', 'attachments.upload', 'team.view',
          'role.view', 'role.manage', 'user.view', 'user.manage', 'settings.update',
          'tenant.update', 'tenant.billing', 'audit.view', 'audit.export',
        ],
      },
      {
        name: 'Project Lead / Manager',
        code: `${tenantId.slice(0, 8)}_manager`,
        description: 'Manage sprints, backlogs, team workloads, and project roadmaps',
        isSystem: false,
        perms: [
          'feature.view', 'feature.create', 'feature.update', 'feature.delete',
          'project.view', 'project.create', 'project.update', 'project.manage', 'project.delete', 'project.edit',
          'sprint.view', 'sprint.manage', 'board.reorder',
          'issue.view', 'issue.create', 'issue.update', 'issue.edit_own', 'issue.edit_all', 'issue.assign', 'issue.delete',
          'subtask.manage', 'comments.create', 'attachments.upload', 'team.view', 'user.view', 'role.view', 'audit.view',
        ],
      },
      {
        name: 'Contributor / Developer',
        code: `${tenantId.slice(0, 8)}_developer`,
        description: 'Create and update assigned work items, decompose sub-tasks, and log work',
        isSystem: false,
        perms: [
          'feature.view',
          'project.view', 'sprint.view',
          'issue.view', 'issue.create', 'issue.edit_own', 'issue.assign',
          'subtask.manage', 'comments.create', 'attachments.upload', 'team.view',
          'user.view', 'role.view',
        ],
      },
      {
        name: 'DevOps / Release Engineer',
        code: `${tenantId.slice(0, 8)}_devops`,
        description: 'Manage deployments, infrastructure sub-tasks, build tags, and release pipelines',
        isSystem: false,
        perms: [
          'feature.view',
          'project.view', 'sprint.view', 'board.reorder',
          'issue.view', 'issue.create', 'issue.edit_own', 'issue.edit_all', 'issue.assign',
          'subtask.manage', 'comments.create', 'attachments.upload',
          'user.view', 'role.view',
        ],
      },
      {
        name: 'Viewer / Stakeholder',
        code: `${tenantId.slice(0, 8)}_viewer`,
        description: 'Read-only access to boards, roadmaps, sprint burndowns, and progress metrics',
        isSystem: false,
        perms: ['feature.view', 'project.view', 'sprint.view', 'issue.view', 'team.view', 'user.view', 'role.view'],
      },
    ];

    // Ensure all standard workspace roles exist for this tenant
    for (const dr of defaultRoles) {
      let role = await this.db.role.findFirst({
        where: {
          tenantId,
          deletedAt: null,
          OR: [{ code: dr.code }, { name: dr.name }],
        },
      });

      if (!role) {
        role = await this.db.role
          .create({
            data: {
              tenantId,
              name: dr.name,
              code: dr.code,
              description: dr.description,
              isSystem: dr.isSystem,
            },
          })
          .catch(async () => {
            return this.db.role.findFirst({
              where: { tenantId, OR: [{ code: dr.code }, { name: dr.name }] },
            });
          });
      }

      if (role && dr.perms && dr.perms.length > 0) {
        const perms = await this.db.permission.findMany({
          where: { code: { in: dr.perms } },
        });
        for (const p of perms) {
          await this.db.rolePermission
            .upsert({
              where: { roleId_permissionId: { roleId: role.id, permissionId: p.id } },
              update: {},
              create: { roleId: role.id, permissionId: p.id },
            })
            .catch(() => { });
        }
      }
    }

    const roles = await this.db.role.findMany({
      where: {
        tenantId,
        deletedAt: null,
      },
      include: {
        userRoles: true,
        rolePermissions: { include: { permission: true } },
      },
      orderBy: [
        { isSystem: 'desc' },
        { createdAt: 'asc' },
      ],
    });

    return roles.map((r) => {
      const permCodes = r.rolePermissions.map((rp: any) => rp.permission.code);
      return {
        id: r.id,
        name: r.name,
        code: r.code,
        description: r.description || '',
        isSystem: r.isSystem,
        userCount: r.userRoles.length,
        permissions: [
          {
            module: 'Features',
            read: permCodes.some((c: string) => c.startsWith('feature.view') || c.startsWith('issue.view')),
            create: permCodes.some((c: string) => c === 'feature.create'),
            update: permCodes.some((c: string) => c === 'feature.update'),
            delete: permCodes.some((c: string) => c === 'feature.delete'),
          },
          {
            module: 'Issues',
            read: permCodes.some((c: string) => c.startsWith('issue.view')),
            create: permCodes.some((c: string) => c === 'issue.create'),
            update: permCodes.some((c: string) => c === 'issue.update' || c === 'issue.edit_own' || c === 'issue.edit_all'),
            delete: permCodes.some((c: string) => c === 'issue.delete'),
          },
          {
            module: 'Projects',
            read: permCodes.some((c: string) => c.startsWith('project.view')),
            create: permCodes.some((c: string) => c === 'project.create'),
            update: permCodes.some((c: string) => c.startsWith('project.update') || c.startsWith('project.edit')),
            delete: permCodes.some((c: string) => c === 'project.delete'),
          },
          {
            module: 'Sprints',
            read: permCodes.some((c: string) => c.startsWith('sprint.view')),
            create: permCodes.some((c: string) => c.startsWith('sprint.manage')),
            update: permCodes.some((c: string) => c.startsWith('sprint.manage') || c.startsWith('board.reorder')),
            delete: permCodes.some((c: string) => c.startsWith('sprint.manage')),
          },
          {
            module: 'Teams',
            read: permCodes.some((c: string) => c.startsWith('team.view')),
            create: permCodes.some((c: string) => c === 'user.manage'),
            update: permCodes.some((c: string) => c === 'user.manage'),
            delete: permCodes.some((c: string) => c === 'user.manage'),
          },
          {
            module: 'Settings',
            read: permCodes.some((c: string) => c.startsWith('settings.') || c.startsWith('tenant.')),
            create: permCodes.some((c: string) => c.startsWith('settings.')),
            update: permCodes.some((c: string) => c.startsWith('settings.') || c.startsWith('tenant.')),
            delete: permCodes.some((c: string) => c === 'tenant.delete'),
          },
        ],
      };
    });
  }

  private convertMatrixToPermissionCodes(permissions: any[]): string[] {
    if (!Array.isArray(permissions)) return [];
    if (permissions.length > 0 && typeof permissions[0] === 'string') {
      return permissions;
    }

    const codes = new Set<string>();
    for (const p of permissions) {
      if (!p || typeof p !== 'object') continue;
      const mod = (p.module || '').toLowerCase();

      if (mod === 'features' || mod === 'feature') {
        if (p.read) codes.add('feature.view');
        if (p.create) codes.add('feature.create');
        if (p.update) codes.add('feature.update');
        if (p.delete) codes.add('feature.delete');
      } else if (mod === 'issues' || mod === 'issue' || mod === 'tasks') {
        if (p.read) codes.add('issue.view');
        if (p.create) codes.add('issue.create');
        if (p.update) {
          codes.add('issue.update');
          codes.add('issue.edit_own');
          codes.add('issue.edit_all');
          codes.add('subtask.manage');
        }
        if (p.delete) codes.add('issue.delete');
      } else if (mod === 'projects' || mod === 'project') {
        if (p.read) codes.add('project.view');
        if (p.create) codes.add('project.create');
        if (p.update) {
          codes.add('project.update');
          codes.add('project.edit');
        }
        if (p.delete) codes.add('project.delete');
      } else if (mod === 'sprints' || mod === 'sprint') {
        if (p.read) codes.add('sprint.view');
        if (p.create) codes.add('sprint.manage');
        if (p.update) {
          codes.add('sprint.manage');
          codes.add('board.reorder');
        }
        if (p.delete) codes.add('sprint.manage');
      } else if (mod === 'teams' || mod === 'team' || mod === 'users' || mod === 'user') {
        if (p.read) {
          codes.add('team.view');
          codes.add('user.view');
        }
        if (p.create || p.update || p.delete) {
          codes.add('user.manage');
        }
      } else if (mod === 'settings' || mod === 'tenant') {
        if (p.read) {
          codes.add('audit.view');
          codes.add('role.view');
        }
        if (p.create || p.update) {
          codes.add('settings.update');
          codes.add('tenant.update');
          codes.add('role.manage');
        }
        if (p.delete) codes.add('tenant.billing');
      }
    }
    return Array.from(codes);
  }

  async createTenantRole(tenantId: string, data: any, actorId?: string) {
    const code = `${tenantId.substring(0, 8)}_${data.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
    const role = await this.db.role.create({
      data: {
        tenantId,
        name: data.name,
        code,
        description: data.description || '',
        isSystem: false,
      },
    });

    if (data.permissions && Array.isArray(data.permissions)) {
      const permCodes = this.convertMatrixToPermissionCodes(data.permissions);
      await this.getPermissions();

      const perms = await this.db.permission.findMany({
        where: { code: { in: permCodes } },
      });

      for (const p of perms) {
        await this.db.rolePermission
          .create({
            data: { roleId: role.id, permissionId: p.id },
          })
          .catch(() => { });
      }
    }

    await this.db.auditLog
      .create({
        data: {
          tenantId,
          userId: actorId || null,
          action: 'role.created',
          resource: 'Role',
          resourceId: role.id,
          correlationId: crypto.randomUUID(),
          newValues: { name: role.name, code: role.code },
        },
      })
      .catch(() => { });

    return role;
  }

  async updateTenantRole(tenantId: string, roleId: string, data: any, actorId?: string) {
    const role = await this.db.role.findFirst({
      where: { id: roleId, tenantId },
    });
    if (!role) throw new NotFoundException('Role not found or invalid workspace');

    const updatedRole = await this.db.role.update({
      where: { id: roleId },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
      },
    });

    if (data.permissions && Array.isArray(data.permissions)) {
      const permCodes = this.convertMatrixToPermissionCodes(data.permissions);
      await this.getPermissions();

      const perms = await this.db.permission.findMany({
        where: { code: { in: permCodes } },
      });

      await this.db.rolePermission.deleteMany({
        where: { roleId },
      });

      for (const p of perms) {
        await this.db.rolePermission
          .create({
            data: { roleId, permissionId: p.id },
          })
          .catch(() => { });
      }
    }

    // Invalidate role permissions cache
    await this.cache.del(CacheKeys.rolePermissions(roleId)).catch(() => { });

    // Invalidate user roles cache for all members currently holding this role
    const assignedUsers = await this.db.userRole.findMany({
      where: { roleId },
      select: { userId: true },
    });
    for (const u of assignedUsers) {
      await this.cache.del(CacheKeys.userRoles(u.userId)).catch(() => { });
    }

    await this.db.auditLog
      .create({
        data: {
          tenantId,
          userId: actorId || null,
          action: 'role.updated',
          resource: 'Role',
          resourceId: roleId,
          correlationId: crypto.randomUUID(),
          newValues: { name: updatedRole.name },
        },
      })
      .catch(() => { });

    return updatedRole;
  }

  async deleteTenantRole(tenantId: string, roleId: string, actorId?: string) {
    const role = await this.db.role.findFirst({
      where: { id: roleId, tenantId },
    });
    if (!role || role.isSystem)
      throw new ForbiddenException('Cannot delete system or unowned role');

    const assignedCount = await this.db.userRole.count({
      where: {
        roleId,
        user: { deletedAt: null, status: 'ACTIVE' },
      },
    });

    if (assignedCount > 0) {
      throw new BadRequestException(
        `Cannot delete role "${role.name}" because ${assignedCount} active member(s) are currently assigned to it. Please reassign them to another role first.`
      );
    }

    const res = await this.db.role.update({
      where: { id: roleId },
      data: { deletedAt: new Date(), isActive: false },
    });

    // Invalidate role cache
    await this.cache.del(CacheKeys.rolePermissions(roleId)).catch(() => { });

    await this.db.auditLog
      .create({
        data: {
          tenantId,
          userId: actorId || null,
          action: 'role.deleted',
          resource: 'Role',
          resourceId: roleId,
          correlationId: crypto.randomUUID(),
          oldValues: { name: role.name, code: role.code },
        },
      })
      .catch(() => { });

    return res;
  }

  // Invitations
  async getInvitations(tenantId: string) {
    return this.db.tenantInvitation.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      include: { role: true },
    });
  }

  async createInvitation(tenantId: string, data: any, actorId?: string) {
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    let roleId = data.roleId || null;
    if (roleId) {
      const foundRole = await this.db.role.findFirst({
        where: {
          tenantId,
          OR: [{ id: roleId }, { name: roleId }, { code: roleId }],
        },
      });
      roleId = foundRole ? foundRole.id : null;
    }

    let teamId = data.teamId || null;
    if (teamId) {
      const foundTeam = await this.db.team.findFirst({
        where: { id: teamId, tenantId },
      });
      teamId = foundTeam ? foundTeam.id : null;
    }

    return this.db.tenantInvitation.create({
      data: {
        tenantId,
        email: data.email.trim().toLowerCase(),
        roleId,
        teamId,
        token,
        expiresAt,
      },
      include: {
        role: true,
      },
    });
  }

  async cancelInvitation(tenantId: string, invitationId: string, actorId?: string) {
    const res = await this.db.tenantInvitation.deleteMany({
      where: { id: invitationId, tenantId },
    });

    await this.db.auditLog
      .create({
        data: {
          tenantId,
          userId: actorId || null,
          action: 'invitation.cancelled',
          resource: 'TenantInvitation',
          resourceId: invitationId,
          correlationId: crypto.randomUUID(),
        },
      })
      .catch(() => { });

    return res;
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

  async updateTenantSettings(tenantId: string, data: any, actorId?: string) {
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
