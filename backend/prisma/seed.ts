import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding production database with clean Super Admin and Tenant details...');

  // ─── 0. Cleanup Old Mock / Dummy Data ──────────────────────────────────────
  console.log('🧹 Clearing existing database tables...');
  await prisma.issueSubtask.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.issue.deleteMany();
  await prisma.sprint.deleteMany();
  await prisma.epic.deleteMany();
  await prisma.project.deleteMany();
  await prisma.team.deleteMany();
  await prisma.userRole.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.tenantInvitation.deleteMany();
  await prisma.tenantSetting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.tenant.deleteMany();

  // ─── 1. Platform & Tenant Permissions ─────────────────────────────────────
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
    { name: 'Platform/Tenant Settings', code: 'settings.update', description: 'Can update workspace integrations and default settings' },
  ];

  const permissionsList = [];
  for (const perm of permissionsData) {
    const p = await prisma.permission.create({
      data: perm,
    });
    permissionsList.push(p);
  }

  // ─── 2. Super Admin System Role ──────────────────────────────────────────
  const superAdminRole = await prisma.role.create({
    data: {
      tenantId: null,
      name: 'Super Administrator',
      code: 'super_admin',
      description: 'Unrestricted platform-wide access',
      isSystem: true,
    },
  });

  // Map all platform permissions to Super Admin role
  for (const perm of permissionsList) {
    await prisma.rolePermission.create({
      data: { roleId: superAdminRole.id, permissionId: perm.id },
    });
  }

  // ─── 3. Global Platform Super Admin User Only ─────────────────────────────
  const superAdminHash = await bcrypt.hash('Admin@123', 10);
  const superAdminUser = await prisma.user.create({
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

  // ─── 4. Default Seed Tenant (Only 1 Initial Primary Tenant) ────────────────
  const primaryTenant = await prisma.tenant.create({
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

  // ─── 5. Seed Tenant Administrator User (with tenantId set) ────────────────
  const acmeAdminRole = await prisma.role.create({
    data: {
      tenantId: primaryTenant.id,
      name: 'Tenant Administrator',
      code: `admin_${primaryTenant.id.replace(/-/g, '_')}`,
      description: 'Full administrative access for Acme Technologies',
      isSystem: true,
    },
  });

  for (const perm of permissionsList) {
    await prisma.rolePermission.create({
      data: { roleId: acmeAdminRole.id, permissionId: perm.id },
    });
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

  // ─── 6. Initial Super Admin Audit Entry ────────────────────────────────────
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

  console.log('\n✅ Clean database seeding completed successfully.');
  console.log('─────────────────────────────────────────────────────────────');
  console.log('  Seeded Credentials & Tenant Details:');
  console.log('  Super Admin   → superadmin@system.com  /  Admin@123');
  console.log('  Tenant Admin  → sarah.chen@acme.internal / Admin@123 (Tenant ID: ' + primaryTenant.id + ')');
  console.log('  Primary Tenant → Acme Technologies (acme-technologies)');
  console.log('─────────────────────────────────────────────────────────────\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
