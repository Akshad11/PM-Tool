import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Checking database initialization status...');

  const permissionsData = [
    // Tasks & Sub-tasks
    { name: 'View Issues & Sub-tasks', code: 'issue.view', description: 'Can view work items, tickets, and task hierarchy' },
    { name: 'Create Work Items', code: 'issue.create', description: 'Can create stories, bugs, epics, and tasks' },
    { name: 'Update Issues', code: 'issue.update', description: 'Can edit descriptions, story points, and transition issue states' },
    { name: 'Edit Assigned Tasks', code: 'issue.edit_own', description: 'Can update details of tasks assigned to self' },
    { name: 'Edit All Tasks', code: 'issue.edit_all', description: 'Can edit any task across the project' },
    { name: 'Assign & Reassign', code: 'issue.assign', description: 'Can assign tasks and sub-tasks to members' },
    { name: 'Delete Work Items', code: 'issue.delete', description: 'Can delete tasks, stories, and child work items' },
    { name: 'Manage Sub-tasks', code: 'subtask.manage', description: 'Can create, update, and decompose Azure DevOps sub-tasks' },
    
    // Sprints & Boards
    { name: 'View Sprints & Boards', code: 'sprint.view', description: 'Can view active sprint board, backlog, and velocity' },
    { name: 'Manage Sprints', code: 'sprint.manage', description: 'Can start, complete, and plan sprint iterations' },
    { name: 'Reorder Board Columns', code: 'board.reorder', description: 'Can move work items across board swimlanes and rank backlogs' },
    
    // Projects
    { name: 'View Projects', code: 'project.view', description: 'Can view project roadmap, boards, and overview' },
    { name: 'Create Projects', code: 'project.create', description: 'Can provision new team project workspaces and keys' },
    { name: 'Edit Project Settings', code: 'project.update', description: 'Can update project properties, leads, and configurations' },
    { name: 'Manage Projects', code: 'project.manage', description: 'Create, update, and administer projects' },
    { name: 'Delete & Archive Projects', code: 'project.delete', description: 'Can archive or remove project spaces' },
    
    // Teams & Collaboration
    { name: 'View Team Members', code: 'team.view', description: 'Can view team directory and member workload' },
    { name: 'Post Comments & Worklogs', code: 'comments.create', description: 'Can post comments and update discussion threads' },
    { name: 'Upload Attachments', code: 'attachments.upload', description: 'Can attach documents and artifacts to tasks' },
    
    // Identity & Access Management
    { name: 'View Members', code: 'user.view', description: 'Can view tenant members and profile listings' },
    { name: 'Manage Users & Invitations', code: 'user.manage', description: 'Can invite members, deactivate accounts, and manage users' },
    { name: 'View Tenant Roles', code: 'role.view', description: 'Can inspect role definitions and permission scopes' },
    { name: 'Manage Roles & Permissions', code: 'role.manage', description: 'Can create and configure custom tenant roles and permissions' },
    
    // Tenant & Platform Operations
    { name: 'View Tenants', code: 'tenant.view', description: 'View tenant workspace details' },
    { name: 'Create Tenant', code: 'tenant.create', description: 'Provision new tenant nodes' },
    { name: 'Tenant Settings', code: 'tenant.update', description: 'Can update organization timezone, vanity settings, and policies' },
    { name: 'Delete Tenant', code: 'tenant.delete', description: 'Delete tenant nodes' },
    { name: 'Manage Billing & Invoices', code: 'tenant.billing', description: 'Can manage subscriptions, payment methods, and invoices' },
    { name: 'View Audit Logs', code: 'audit.view', description: 'Can view workspace security audit history' },
    { name: 'Export Audit Logs', code: 'audit.export', description: 'Export workspace audit log ledgers to CSV/JSON' },
    { name: 'Manage Backups', code: 'tenant.backup', description: 'Can create and download tenant backups' },
    { name: 'Disaster Recovery & Restore', code: 'tenant.restore', description: 'Can execute full destructive tenant restore operations' },
    { name: 'Platform/Tenant Settings', code: 'settings.update', description: 'Can update workspace integrations and default settings' },
  ];

  // 1. Sync permissions safely (Upsert without deleting existing data)
  const permissionsList = [];
  for (const perm of permissionsData) {
    const p = await prisma.permission.upsert({
      where: { code: perm.code },
      update: { name: perm.name, description: perm.description },
      create: perm,
    });
    permissionsList.push(p);
  }

  // 2. Ensure Super Admin System Role exists
  const superAdminRole = await prisma.role.upsert({
    where: { code: 'super_admin' },
    update: { name: 'Super Administrator', isSystem: true },
    create: {
      tenantId: null,
      name: 'Super Administrator',
      code: 'super_admin',
      description: 'Unrestricted platform-wide access',
      isSystem: true,
    },
  });

  // Map all platform permissions to Super Admin role (if not already mapped)
  for (const perm of permissionsList) {
    const existing = await prisma.rolePermission.findFirst({
      where: { roleId: superAdminRole.id, permissionId: perm.id },
    });
    if (!existing) {
      await prisma.rolePermission.create({
        data: { roleId: superAdminRole.id, permissionId: perm.id },
      });
    }
  }

  // 3. Check if Super Admin user already exists
  let superAdminUser = await prisma.user.findFirst({
    where: { email: 'superadmin@system.com' },
  });

  if (!superAdminUser) {
    const superAdminHash = await bcrypt.hash('Admin@123', 10);
    superAdminUser = await prisma.user.create({
      data: {
        tenantId: null,
        email: 'superadmin@system.com',
        name: 'Root Super Admin',
        jobTitle: 'Super Admin',
        department: 'Platform Ops',
        initials: 'SA',
        passwordHash: superAdminHash,
        status: 'ACTIVE',
        isActive: true,
        lastActivity: 'Just now',
      },
    });

    await prisma.userRole.create({
      data: { userId: superAdminUser.id, roleId: superAdminRole.id },
    });
  }

  // 4. Check if Default Primary Tenant exists
  let primaryTenant = await prisma.tenant.findUnique({
    where: { id: '00000000-0000-0000-0000-000000000001' },
  });

  if (!primaryTenant) {
    primaryTenant = await prisma.tenant.create({
      data: {
        id: '00000000-0000-0000-0000-000000000001',
        name: 'Acme Technologies',
        slug: 'acme-technologies',
        domain: 'acme.internal',
        plan: 'Enterprise',
        status: 'ACTIVE',
        ownerName: 'Sarah Chen',
        ownerEmail: 'sarah.chen@acme.internal',
        timezone: 'America/Los_Angeles (UTC-7)',
        maxUsers: 250,
        maxStorageGb: 500,
        billingCycle: 'Annual',
        mfaEnforced: true,
        ssoEnabled: true,
      },
    });

    const acmeAdminRole = await prisma.role.upsert({
      where: { code: `admin_${primaryTenant.id.replace(/-/g, '_')}` },
      update: { isSystem: true },
      create: {
        tenantId: primaryTenant.id,
        name: 'Tenant Administrator',
        code: `admin_${primaryTenant.id.replace(/-/g, '_')}`,
        description: 'Full administrative access for Acme Technologies',
        isSystem: true,
      },
    });

    for (const perm of permissionsList) {
      const existing = await prisma.rolePermission.findFirst({
        where: { roleId: acmeAdminRole.id, permissionId: perm.id },
      });
      if (!existing) {
        await prisma.rolePermission.create({
          data: { roleId: acmeAdminRole.id, permissionId: perm.id },
        });
      }
    }

    const acmeAdminHash = await bcrypt.hash('Admin@123', 10);
    const acmeAdminUser = await prisma.user.create({
      data: {
        tenantId: primaryTenant.id,
        email: 'sarah.chen@acme.internal',
        name: 'Sarah Chen',
        jobTitle: 'Tenant Administrator',
        department: 'Executive Operations',
        initials: 'SC',
        passwordHash: acmeAdminHash,
        status: 'ACTIVE',
        isActive: true,
        lastActivity: 'Just now',
      },
    });

    await prisma.userRole.create({
      data: { userId: acmeAdminUser.id, roleId: acmeAdminRole.id },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: primaryTenant.id,
        userId: superAdminUser.id,
        action: 'Initialized Platform Seed',
        resource: 'Platform Engine',
        ipAddress: '127.0.0.1',
        correlationId: 'corr-init-001',
      },
    });
  }

  console.log('\n✅ Safe database verification completed. Existing data, tenants, and work items are preserved.');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
