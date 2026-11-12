import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UserRepository } from '../user/user.repository';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { EncryptionService } from '../../infrastructure/encryption/encryption.service';
import { CacheService } from '../../infrastructure/cache/cache.service';
import { DatabaseService } from '../../database/database.service';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthService - Multi-Tenant Portal Access Control', () => {
  let service: AuthService;

  const mockDb = {
    tenant: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    userRole: {
      findMany: jest.fn().mockResolvedValue([]),
    },
    rolePermission: {
      findMany: jest.fn().mockResolvedValue([]),
    },
  };

  const mockUserRepo = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock-jwt-token'),
  };

  const mockEncryptionService = {
    verifyPassword: jest.fn().mockResolvedValue(true),
    sha256: jest.fn().mockReturnValue('mock-sha256'),
  };

  const mockCacheService = {
    set: jest.fn().mockResolvedValue(true),
    get: jest.fn().mockResolvedValue(null),
    del: jest.fn().mockResolvedValue(true),
  };

  const mockConfig = {
    get: jest.fn().mockImplementation((key: string) => {
      if (key === 'jwt.secret') return 'secret';
      if (key === 'jwt.expiresIn') return '1h';
      if (key === 'jwt.refreshSecret') return 'refresh-secret';
      if (key === 'jwt.refreshExpiresIn') return '7d';
      return null;
    }),
  };

  const superAdminUser = {
    id: 'usr-super-1',
    email: 'superadmin@system.com',
    tenantId: null,
    roles: ['super_admin'],
    isMfaEnabled: false,
    isActive: true,
  };

  const tenantAdminUser = {
    id: 'usr-tenant-admin-1',
    email: 'admin@acme.internal',
    tenantId: 'tenant-acme-1111',
    roles: ['admin_acme'],
    isMfaEnabled: false,
    isActive: true,
  };

  const employeeUser = {
    id: 'usr-employee-1',
    email: 'alex.rivera@acme.internal',
    tenantId: 'tenant-acme-1111',
    roles: ['developer'],
    isMfaEnabled: false,
    isActive: true,
  };

  const acmeTenant = {
    id: 'tenant-acme-1111',
    name: 'Acme Technologies',
    slug: 'acme-technologies',
    status: 'ACTIVE',
    isActive: true,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    mockUserRepo.findById.mockImplementation((id: string) => {
      if (id === superAdminUser.id) return Promise.resolve(superAdminUser);
      if (id === tenantAdminUser.id) return Promise.resolve(tenantAdminUser);
      if (id === employeeUser.id) return Promise.resolve(employeeUser);
      return Promise.resolve(null);
    });

    mockDb.tenant.findUnique.mockImplementation(({ where }: any) => {
      if (where.id === 'tenant-acme-1111' || where.slug === 'acme-technologies') {
        return Promise.resolve(acmeTenant);
      }
      return Promise.resolve(null);
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserRepository, useValue: mockUserRepo },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfig },
        { provide: EncryptionService, useValue: mockEncryptionService },
        { provide: CacheService, useValue: mockCacheService },
        { provide: DatabaseService, useValue: mockDb },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('Super Admin Portal Access Rules', () => {
    it('allows Super Admin to login through SUPER_ADMIN portal', async () => {
      const res = await service.login(superAdminUser, { portal: 'SUPER_ADMIN' });
      expect(res).toHaveProperty('accessToken');
    });

    it('allows Super Admin to login through USER portal with full Tenant Admin access', async () => {
      const res = await service.login(superAdminUser, { portal: 'USER' });
      expect(res).toHaveProperty('accessToken');
      expect(res.user.authRole).toBe('TENANT_ADMIN');
    });

    it('allows Super Admin to login through TENANT_ADMIN portal with full Tenant Admin access', async () => {
      const res = await service.login(superAdminUser, { portal: 'TENANT_ADMIN' });
      expect(res).toHaveProperty('accessToken');
      expect(res.user.authRole).toBe('TENANT_ADMIN');
    });

    it('rejects Tenant Admin from logging in through SUPER_ADMIN portal', async () => {
      await expect(
        service.login(tenantAdminUser, { portal: 'SUPER_ADMIN' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('rejects Employee from logging in through SUPER_ADMIN portal', async () => {
      await expect(
        service.login(employeeUser, { portal: 'SUPER_ADMIN' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('Tenant Admin Access Rules', () => {
    it('allows Tenant Admin to login through TENANT_ADMIN portal with matching slug', async () => {
      const res = await service.login(tenantAdminUser, {
        portal: 'TENANT_ADMIN',
        tenantSlug: 'acme-technologies',
      });
      expect(res).toHaveProperty('accessToken');
    });

    it('rejects Tenant Admin attempting to login with another tenant slug', async () => {
      await expect(
        service.login(tenantAdminUser, {
          portal: 'TENANT_ADMIN',
          tenantSlug: 'globex-corp',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('rejects regular Employee from logging in through TENANT_ADMIN portal', async () => {
      await expect(
        service.login(employeeUser, {
          portal: 'TENANT_ADMIN',
          tenantSlug: 'acme-technologies',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('Employee Access Rules', () => {
    it('allows Employee to login to their assigned tenant', async () => {
      const res = await service.login(employeeUser, {
        portal: 'USER',
        tenantId: 'tenant-acme-1111',
      });
      expect(res).toHaveProperty('accessToken');
    });

    it('rejects Employee attempting to login to a different tenant', async () => {
      await expect(
        service.login(employeeUser, {
          portal: 'USER',
          tenantId: 'different-tenant-9999',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('rejects Employee if their tenant workspace is suspended', async () => {
      mockDb.tenant.findUnique.mockResolvedValueOnce({
        ...acmeTenant,
        status: 'SUSPENDED',
      });

      await expect(
        service.login(employeeUser, {
          portal: 'USER',
          tenantId: 'tenant-acme-1111',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('Public Workspaces Discovery', () => {
    it('returns active workspaces list', async () => {
      mockDb.tenant.findMany.mockResolvedValueOnce([
        { id: '1', name: 'Acme', slug: 'acme', plan: 'Enterprise', status: 'ACTIVE' },
      ]);
      const workspaces = await service.getPublicWorkspaces();
      expect(workspaces).toHaveLength(1);
      expect(workspaces[0].name).toBe('Acme');
    });
  });

  describe('Profile and Role Isolation', () => {
    it('grants SUPER_ADMIN authRole ONLY when tenantId is null and role is super_admin', async () => {
      mockUserRepo.findById.mockResolvedValueOnce(superAdminUser);
      mockDb.userRole.findMany.mockResolvedValueOnce([
        { userId: superAdminUser.id, role: { code: 'super_admin', tenantId: null } },
      ]);
      mockDb.rolePermission.findMany.mockResolvedValueOnce([]);

      const profile = await service.getProfile(superAdminUser.id);
      expect(profile.authRole).toBe('SUPER_ADMIN');
      expect(profile.tenantId).toBeNull();
    });

    it('ensures Tenant Admin has TENANT_ADMIN authRole and cannot be escalated to SUPER_ADMIN', async () => {
      mockUserRepo.findById.mockResolvedValueOnce(tenantAdminUser);
      // Even if userRole somehow contained super_admin, tenant scoping must filter it out
      mockDb.userRole.findMany.mockResolvedValueOnce([
        { userId: tenantAdminUser.id, role: { code: 'admin_acme', tenantId: 'tenant-acme-1111' } },
        { userId: tenantAdminUser.id, role: { code: 'super_admin', tenantId: null } },
      ]);
      mockDb.rolePermission.findMany.mockResolvedValueOnce([]);

      const profile = await service.getProfile(tenantAdminUser.id);
      expect(profile.authRole).toBe('TENANT_ADMIN');
      expect(profile.authRole).not.toBe('SUPER_ADMIN');
      expect(profile.tenantId).toBe('tenant-acme-1111');
    });

    it('ensures regular Employee has USER authRole', async () => {
      mockUserRepo.findById.mockResolvedValueOnce(employeeUser);
      mockDb.userRole.findMany.mockResolvedValueOnce([
        { userId: employeeUser.id, role: { code: 'acme_developer', tenantId: 'tenant-acme-1111' } },
      ]);
      mockDb.rolePermission.findMany.mockResolvedValueOnce([]);

      const profile = await service.getProfile(employeeUser.id);
      expect(profile.authRole).toBe('USER');
    });
  });

  describe('Refresh Token Rotation & Session Management', () => {
    it('rotates tokens and invalidates old session when valid refresh token session exists', async () => {
      mockCacheService.get.mockResolvedValueOnce({ active: true });
      mockJwtService.sign
        .mockReturnValueOnce('new-mock-access-token')
        .mockReturnValueOnce('new-mock-refresh-token');

      const result = await service.refresh(employeeUser, 'valid-old-refresh-token');

      expect(mockCacheService.get).toHaveBeenCalledWith(
        expect.stringContaining('mock-sha256'),
      );
      expect(mockCacheService.del).toHaveBeenCalledWith(
        expect.stringContaining('mock-sha256'),
      );
      expect(mockCacheService.set).toHaveBeenCalledWith(
        expect.stringContaining('mock-sha256'),
        { active: true },
        604800,
      );
      expect(result).toEqual({
        accessToken: 'new-mock-access-token',
        refreshToken: 'new-mock-refresh-token',
      });
    });

    it('rejects refresh when session in cache is expired or missing', async () => {
      mockCacheService.get.mockResolvedValueOnce(null);

      await expect(
        service.refresh(employeeUser, 'expired-or-revoked-token'),
      ).rejects.toThrow(UnauthorizedException);
      expect(mockCacheService.del).not.toHaveBeenCalled();
    });

    it('clears session from cache during logout', async () => {
      await service.logout(employeeUser.id, 'user-refresh-token');

      expect(mockCacheService.del).toHaveBeenCalledWith(
        expect.stringContaining('mock-sha256'),
      );
    });
  });
});

