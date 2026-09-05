import { Test, TestingModule } from '@nestjs/testing';
import { SuperAdminController } from './super-admin.controller';
import { SuperAdminService } from './super-admin.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { RoleGuard } from '../../shared/guards/role.guard';
import { DatabaseService } from '../../database/database.service';
import { CacheService } from '../../infrastructure/cache/cache.service';
import { Reflector } from '@nestjs/core';

describe('SuperAdminController', () => {
  let controller: SuperAdminController;
  let service: SuperAdminService;

  const mockSuperAdminService = {
    getDashboardMetrics: jest.fn().mockResolvedValue({
      totalTenants: 3,
      activeTenants: 3,
      totalUsers: 1,
      auditLogsCount: 5,
      tenants: [],
    }),
    getTenants: jest.fn().mockResolvedValue([
      {
        id: 't-1',
        name: 'Acme',
        slug: 'acme',
        plan: 'Enterprise',
        status: 'ACTIVE',
      },
    ]),
    createTenant: jest
      .fn()
      .mockImplementation((dto) =>
        Promise.resolve({ id: 't-new', ...dto, createdAt: new Date() }),
      ),
    updateTenant: jest
      .fn()
      .mockImplementation((id, dto) =>
        Promise.resolve({ id, ...dto, updatedAt: new Date() }),
      ),
    suspendTenant: jest
      .fn()
      .mockImplementation((id) => Promise.resolve({ id, status: 'SUSPENDED' })),
    activateTenant: jest
      .fn()
      .mockImplementation((id) => Promise.resolve({ id, status: 'ACTIVE' })),
    deleteTenant: jest
      .fn()
      .mockImplementation((id) =>
        Promise.resolve({ id, isActive: false, deletedAt: new Date() }),
      ),
    getPlatformUsers: jest
      .fn()
      .mockResolvedValue([
        { id: 'u-1', email: 'superadmin@system.com', role: 'Super Admin' },
      ]),
    getAuditLogs: jest
      .fn()
      .mockResolvedValue([
        { id: 'log-1', action: 'Created tenant', resource: 'Tenant / Acme' },
      ]),
    getSettings: jest.fn().mockResolvedValue({
      maintenanceMode: false,
      allowRegistration: true,
      defaultMaxUsers: 100,
      securityAuditInterval: '7d',
    }),
    updateSettings: jest.fn().mockImplementation((dto) => Promise.resolve(dto)),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SuperAdminController],
      providers: [
        {
          provide: SuperAdminService,
          useValue: mockSuperAdminService,
        },
        {
          provide: DatabaseService,
          useValue: {},
        },
        {
          provide: CacheService,
          useValue: {},
        },
        Reflector,
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RoleGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<SuperAdminController>(SuperAdminController);
    service = module.get<SuperAdminService>(SuperAdminService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getDashboard', () => {
    it('should return dashboard metrics', async () => {
      const result = await controller.getDashboard();
      expect(result).toHaveProperty('totalTenants', 3);
      expect(result).toHaveProperty('activeTenants', 3);
      expect(service.getDashboardMetrics).toHaveBeenCalled();
    });
  });

  describe('getTenants', () => {
    it('should return all tenants', async () => {
      const result = await controller.getTenants();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(1);
      expect(result[0].name).toBe('Acme');
      expect(service.getTenants).toHaveBeenCalled();
    });
  });

  describe('createTenant', () => {
    it('should create and return a new tenant', async () => {
      const dto = {
        name: 'Nova Corp',
        slug: 'nova-corp',
        plan: 'Professional',
      };
      const result = await controller.createTenant(dto);
      expect(result).toHaveProperty('id', 't-new');
      expect(result.name).toBe('Nova Corp');
      expect(service.createTenant).toHaveBeenCalledWith(dto);
    });
  });

  describe('updateTenant', () => {
    it('should update tenant details', async () => {
      const dto = { plan: 'Enterprise', maxUsers: 500 };
      const result = await controller.updateTenant('t-1', dto);
      expect(result).toHaveProperty('id', 't-1');
      expect(result.plan).toBe('Enterprise');
      expect(service.updateTenant).toHaveBeenCalledWith('t-1', dto);
    });
  });

  describe('suspendTenant and activateTenant', () => {
    it('should suspend tenant', async () => {
      const result = await controller.suspendTenant('t-1');
      expect(result.status).toBe('SUSPENDED');
      expect(service.suspendTenant).toHaveBeenCalledWith('t-1');
    });

    it('should activate tenant', async () => {
      const result = await controller.activateTenant('t-1');
      expect(result.status).toBe('ACTIVE');
      expect(service.activateTenant).toHaveBeenCalledWith('t-1');
    });
  });

  describe('deleteTenant', () => {
    it('should delete tenant', async () => {
      const result = await controller.deleteTenant('t-1');
      expect(result.isActive).toBe(false);
      expect(service.deleteTenant).toHaveBeenCalledWith('t-1');
    });
  });

  describe('getPlatformUsers and getAuditLogs', () => {
    it('should return platform users', async () => {
      const result = await controller.getPlatformUsers();
      expect(result[0].email).toBe('superadmin@system.com');
    });

    it('should return platform audit logs', async () => {
      const result = await controller.getAuditLogs();
      expect(result[0].action).toBe('Created tenant');
    });
  });

  describe('settings', () => {
    it('should fetch and update platform settings', async () => {
      const settings = await controller.getSettings();
      expect(settings.maintenanceMode).toBe(false);

      const updated = await controller.updateSettings({
        maintenanceMode: true,
      });
      expect(updated.maintenanceMode).toBe(true);
    });
  });
});
