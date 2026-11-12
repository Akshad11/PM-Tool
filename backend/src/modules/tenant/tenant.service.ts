import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class TenantService {
  constructor(private readonly db: DatabaseService) { }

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
    } else if (data.presetRole || data.role) {
      // 2. Preset role mapping
      const presetKey = (data.presetRole || data.role).toLowerCase();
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
    } else if (data.roleId) {
      // Validate roleId belongs strictly to this tenant, not global system role
      const validRole = await this.db.role.findFirst({
        where: { id: data.roleId, tenantId },
      });
      if (validRole) {
        await this.db.userRole
          .create({
            data: { userId: user.id, roleId: validRole.id },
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
    // Validate role belongs strictly to this tenant
    const validRole = await this.db.role.findFirst({
      where: { id: roleId, tenantId },
    });
    if (!validRole) {
      throw new NotFoundException('Invalid role for this workspace');
    }
    await this.db.userRole.deleteMany({ where: { userId } });
    await this.db.userRole.create({
      data: { userId, roleId: validRole.id },
    });
    return { success: true };
  }

  // Roles Management
  async getTenantRoles(tenantId: string) {
    let roles = await this.db.role.findMany({
      where: {
        tenantId,
        deletedAt: null,
      },
      include: {
        userRoles: true,
        rolePermissions: { include: { permission: true } },
      },
    });

    if (roles.length === 0) {
      const defaultRoles = [
        {
          name: 'Tenant Administrator',
          code: `admin_${tenantId.replace(/-/g, '_')}`,
          description: 'Full workspace administrator access',
          isSystem: true,
        },
        {
          name: 'Project Lead / Manager',
          code: `${tenantId.slice(0, 8)}_manager`,
          description: 'Manage sprints, backlogs, and roadmaps',
          isSystem: false,
        },
        {
          name: 'Contributor / Developer',
          code: `${tenantId.slice(0, 8)}_developer`,
          description: 'Create and update assigned work items',
          isSystem: false,
        },
        {
          name: 'DevOps / Release Engineer',
          code: `${tenantId.slice(0, 8)}_devops`,
          description: 'Manage deployments and technical sub-tasks',
          isSystem: false,
        },
        {
          name: 'Viewer / Stakeholder',
          code: `${tenantId.slice(0, 8)}_viewer`,
          description: 'Read-only access to boards and charts',
          isSystem: false,
        },
      ];

      for (const dr of defaultRoles) {
        await this.db.role
          .upsert({
            where: { code: dr.code },
            create: {
              tenantId,
              name: dr.name,
              code: dr.code,
              description: dr.description,
              isSystem: dr.isSystem,
            },
            update: { tenantId },
          })
          .catch(() => { });
      }

      roles = await this.db.role.findMany({
        where: { tenantId, deletedAt: null },
        include: {
          userRoles: true,
          rolePermissions: { include: { permission: true } },
        },
      });
    }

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
