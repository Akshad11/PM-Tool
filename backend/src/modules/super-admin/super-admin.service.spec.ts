import { Test, TestingModule } from '@nestjs/testing';
import { SuperAdminService } from './super-admin.service';
import { DatabaseService } from '../../database/database.service';
import { AuthService } from '../auth/auth.service';
import { NotFoundException } from '@nestjs/common';

describe('SuperAdminService', () => {
  let service: SuperAdminService;
  let db: DatabaseService;

  const mockAuthService = {
    generateTokens: jest.fn().mockResolvedValue({
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
    }),
    getProfile: jest.fn().mockResolvedValue({
      id: 'u-admin-1',
      name: 'Sarah Chen',
      email: 'admin@acme.internal',
      role: 'Tenant Administrator',
      authRole: 'TENANT_ADMIN',
    }),
  };

  const mockDb = {
    tenant: {
      count: jest.fn().mockImplementation(({ where }) => {
        if (where?.status === 'ACTIVE') return Promise.resolve(2);
        return Promise.resolve(3);
      }),
      findMany: jest.fn().mockResolvedValue([
        {
          id: 't-1',
          name: 'Acme Technologies',
          slug: 'acme-technologies',
          domain: 'acme.internal',
          plan: 'Enterprise',
          status: 'ACTIVE',
          ownerName: 'Sarah Chen',
          ownerEmail: 'sarah.chen@acme.internal',
          timezone: 'America/Los_Angeles',
          maxUsers: 250,
          maxStorageGb: 500,
          billingCycle: 'Annual',
          mfaEnforced: true,
          ssoEnabled: true,
          createdAt: new Date('2026-01-01'),
          _count: { users: 10, projects: 2, teams: 1 },
        },
      ]),
      findUnique: jest.fn().mockImplementation(({ where }) => {
        if (where.id === 't-1' || where.slug === 'acme-technologies') {
          return Promise.resolve({
            id: 't-1',
            name: 'Acme Technologies',
            status: 'ACTIVE',
          });
        }
        return Promise.resolve(null);
      }),
      findFirst: jest.fn().mockImplementation(({ where }) => {
        if (where?.id === 't-1' || where?.slug === 'acme-technologies' || where?.slug === 't-1') {
          return Promise.resolve({
            id: 't-1',
            name: 'Acme Technologies',
            status: 'ACTIVE',
          });
        }
        return Promise.resolve(null);
      }),
      create: jest.fn().mockImplementation(({ data }) => {
        return Promise.resolve({
          id: 't-created',
          ...data,
          createdAt: new Date(),
        });
      }),
      update: jest.fn().mockImplementation(({ where, data }) => {
        return Promise.resolve({ id: where.id, ...data });
      }),
    },
    user: {
      count: jest.fn().mockResolvedValue(12),
      findMany: jest.fn().mockResolvedValue([
        {
          id: 'u-1',
          name: 'Root Super Admin',
          email: 'superadmin@system.com',
          status: 'ACTIVE',
          createdAt: new Date(),
          initials: 'SA',
        },
      ]),
      findUnique: jest.fn().mockImplementation(({ where }) => {
        if (where.email === 'admin@acme.internal' || where.id === 'u-admin-1') {
          return Promise.resolve({
            id: 'u-admin-1',
            email: 'admin@acme.internal',
            name: 'Sarah Chen',
            status: 'ACTIVE',
            userRoles: [{ role: { name: 'Tenant Administrator' } }],
          });
        }
        return Promise.resolve(null);
      }),
      findFirst: jest.fn().mockResolvedValue({
        id: 'u-admin-1',
        email: 'admin@acme.internal',
        name: 'Sarah Chen',
        status: 'ACTIVE',
        userRoles: [{ role: { name: 'Tenant Administrator' } }],
      }),
      create: jest
        .fn()
        .mockImplementation(({ data }) =>
          Promise.resolve({ id: 'u-new', ...data }),
        ),
      update: jest
        .fn()
        .mockImplementation(({ where, data }) =>
          Promise.resolve({ id: where.id, ...data }),
        ),
    },
    role: {
      findFirst: jest.fn().mockResolvedValue({
        id: 'r-1',
        name: 'Tenant Administrator',
        code: 'admin',
      }),
      create: jest
        .fn()
        .mockImplementation(({ data }) =>
          Promise.resolve({ id: 'r-new', ...data }),
        ),
    },
    permission: {
      findMany: jest
        .fn()
        .mockResolvedValue([{ id: 'p-1', code: 'all:manage' }]),
    },
    rolePermission: {
      upsert: jest.fn().mockResolvedValue({}),
    },
    userRole: {
      upsert: jest.fn().mockResolvedValue({}),
    },
    auditLog: {
      count: jest.fn().mockResolvedValue(45),
      findMany: jest.fn().mockResolvedValue([
        {
          id: 'l-1',
          action: 'Created tenant',
          resource: 'Tenant / Acme',
          createdAt: new Date(),
          tenant: { name: 'Acme Technologies' },
        },
      ]),
      create: jest.fn().mockResolvedValue({ id: 'l-new' }),
    },
    systemSetting: {
      findMany: jest.fn().mockResolvedValue([
        { key: 'maintenanceMode', value: 'false' },
        { key: 'allowRegistration', value: 'true' },
      ]),
      upsert: jest.fn().mockResolvedValue({}),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SuperAdminService,
        {
          provide: DatabaseService,
          useValue: mockDb,
        },
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    service = module.get<SuperAdminService>(SuperAdminService);
    db = module.get<DatabaseService>(DatabaseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getDashboardMetrics', () => {
    it('should aggregate tenant, user, and audit metrics', async () => {
      const metrics = await service.getDashboardMetrics();
      expect(metrics.totalTenants).toBe(3);
      expect(metrics.activeTenants).toBe(2);
      expect(metrics.totalUsers).toBe(12);
      expect(metrics.auditLogsCount).toBe(45);
      expect(metrics.tenants.length).toBe(1);
    });
  });

  describe('getTenants', () => {
    it('should return mapped tenant list', async () => {
      const tenants = await service.getTenants();
      expect(Array.isArray(tenants)).toBe(true);
      expect(tenants[0].name).toBe('Acme Technologies');
      expect(tenants[0].userCount).toBe(10);
    });
  });

  describe('createTenant', () => {
    it('should create a tenant and generate an audit log', async () => {
      const dto = { name: 'Vertex Labs', plan: 'Professional' };
      const created = await service.createTenant(dto);
      expect(created.id).toBe('t-created');
      expect(created.slug).toBe('vertex-labs');
      expect(mockDb.auditLog.create).toHaveBeenCalled();
    });
  });

  describe('updateTenant', () => {
    it('should update an existing tenant', async () => {
      const updated = await service.updateTenant('t-1', { plan: 'Enterprise' });
      expect(updated.id).toBe('t-1');
      expect(updated.plan).toBe('Enterprise');
    });

    it('should throw NotFoundException for unknown tenant', async () => {
      await expect(
        service.updateTenant('unknown-id', { plan: 'Enterprise' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('suspendTenant & activateTenant', () => {
    it('should set status to SUSPENDED', async () => {
      const suspended = await service.suspendTenant('t-1');
      expect(suspended.status).toBe('SUSPENDED');
    });

    it('should set status to ACTIVE', async () => {
      const activated = await service.activateTenant('t-1');
      expect(activated.status).toBe('ACTIVE');
    });
  });

  describe('deleteTenant', () => {
    it('should soft delete tenant', async () => {
      const deleted = await service.deleteTenant('t-1');
      expect(deleted.isActive).toBe(false);
      expect(deleted.deletedAt).toBeDefined();
    });
  });

  describe('getPlatformUsers & getAuditLogs', () => {
    it('should return platform admin users', async () => {
      const users = await service.getPlatformUsers();
      expect(users.length).toBe(1);
      expect(users[0].email).toBe('superadmin@system.com');
    });

    it('should return audit logs with mapped severity', async () => {
      const logs = await service.getAuditLogs();
      expect(logs.length).toBe(1);
      expect(logs[0].action).toBe('Created tenant');
      expect(logs[0].severity).toBe('INFO');
    });
  });

  describe('provisionTenantAdmin', () => {
    it('should provision an administrator for the tenant', async () => {
      const res = await service.provisionTenantAdmin('t-1', {
        email: 'admin@acme.internal',
        name: 'Sarah Chen',
        jobTitle: 'Tenant Admin',
      });
      expect(res.user.email).toBe('admin@acme.internal');
      expect(res.user.role).toBe('Tenant Administrator');
      expect(mockDb.auditLog.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if tenant not found', async () => {
      await expect(
        service.provisionTenantAdmin('invalid-id', { email: 'test@test.com' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('impersonateTenant', () => {
    it('should generate tokens to log in as tenant admin', async () => {
      const res = await service.impersonateTenant('t-1');
      expect(res.accessToken).toBe('mock-access-token');
      expect(res.user.email).toBe('admin@acme.internal');
      expect(res.tenant.id).toBe('t-1');
      expect(mockDb.auditLog.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if tenant does not exist', async () => {
      await expect(service.impersonateTenant('invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
