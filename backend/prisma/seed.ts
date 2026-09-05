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

  // ─── 1. Platform Permissions ──────────────────────────────────────────────
  const permissionsData = [
    { name: 'View Tenants', code: 'tenant.view', description: 'View tenant workspace details' },
    { name: 'Create Tenant', code: 'tenant.create', description: 'Provision new tenant nodes' },
    { name: 'Update Tenant', code: 'tenant.update', description: 'Modify tenant parameters' },
    { name: 'Delete Tenant', code: 'tenant.delete', description: 'Delete tenant nodes' },
    { name: 'Manage Roles', code: 'role.manage', description: 'Manage roles and permission maps' },
    { name: 'Manage Users', code: 'user.manage', description: 'Manage user access and invitations' },
    { name: 'Manage Projects', code: 'project.manage', description: 'Create and update projects' },
    { name: 'Manage Issues', code: 'issue.manage', description: 'Create, update, and reorder issues' },
    { name: 'Manage Sprints', code: 'sprint.manage', description: 'Manage sprint lifecycle' },
    { name: 'Export Audit Logs', code: 'audit.export', description: 'Export audit logs' },
    { name: 'Update Settings', code: 'settings.update', description: 'Modify platform/tenant settings' },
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
      name: 'Rahul Mehta',
      jobTitle: 'Super Admin',
      department: 'Platform Ops',
      initials: 'RM',
      passwordHash: superAdminHash,
      status: 'ACTIVE',
      isActive: true,
      lastActivity: 'Just now',
    },
  });

  await prisma.userRole.create({
    data: { userId: superAdminUser.id, roleId: superAdminRole.id },
  });

  // ─── 4. Default Seed Tenants ──────────────────────────────────────────────
  const tenantsData = [
    {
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
    {
      id: '00000000-0000-0000-0000-000000000002',
      name: 'Globex Corporation',
      slug: 'globex-corp',
      domain: 'globex.io',
      plan: 'Professional',
      status: 'ACTIVE',
      ownerName: 'Hank Scorpio',
      ownerEmail: 'hank@globex.io',
      timezone: 'America/New_York (UTC-4)',
      maxUsers: 100,
      maxStorageGb: 200,
      billingCycle: 'Monthly',
      mfaEnforced: true,
      ssoEnabled: false,
    },
    {
      id: '00000000-0000-0000-0000-000000000003',
      name: 'Vertex Labs',
      slug: 'vertex-labs',
      domain: 'vertexlabs.co',
      plan: 'Professional',
      status: 'ACTIVE',
      ownerName: 'Liam Zhao',
      ownerEmail: 'liam@vertexlabs.co',
      timezone: 'Asia/Singapore (UTC+8)',
      maxUsers: 100,
      maxStorageGb: 200,
      billingCycle: 'Annual',
      mfaEnforced: true,
      ssoEnabled: true,
    },
  ];

  for (const tData of tenantsData) {
    await prisma.tenant.create({
      data: tData,
    });
  }

  // ─── 5. Initial Super Admin Audit Entry ────────────────────────────────────
  await prisma.auditLog.create({
    data: {
      tenantId: tenantsData[0].id,
      userId: superAdminUser.id,
      action: 'Initialized Platform Seed',
      resource: 'Platform Engine',
      ipAddress: '127.0.0.1',
      correlationId: 'corr-init-001',
    },
  });

  console.log('\n✅ Clean database seeding completed successfully.');
  console.log('─────────────────────────────────────────────────────────────');
  console.log('  Only Super Admin Account Seeded:');
  console.log('  Super Admin  →  superadmin@system.com  /  Admin@123');
  console.log('  No dummy/mock users, projects, issues, or teams seeded.');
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
