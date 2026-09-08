import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { SuperAdminService } from './super-admin.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { Roles } from '../../shared/decorators/roles.decorator';
import { RoleGuard } from '../../shared/guards/role.guard';

@Controller('super-admin')
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles('super_admin')
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Get('dashboard')
  async getDashboard() {
    return this.superAdminService.getDashboardMetrics();
  }

  @Get('tenants')
  async getTenants() {
    return this.superAdminService.getTenants();
  }

  @Post('tenants')
  async createTenant(@Body() body: any) {
    return this.superAdminService.createTenant(body);
  }

  @Patch('tenants/:tenantId')
  async updateTenant(@Param('tenantId') tenantId: string, @Body() body: any) {
    return this.superAdminService.updateTenant(tenantId, body);
  }

  @Post('tenants/:tenantId/suspend')
  async suspendTenant(@Param('tenantId') tenantId: string) {
    return this.superAdminService.suspendTenant(tenantId);
  }

  @Post('tenants/:tenantId/activate')
  async activateTenant(@Param('tenantId') tenantId: string) {
    return this.superAdminService.activateTenant(tenantId);
  }

  @Post('tenants/:tenantId/provision-admin')
  async provisionTenantAdmin(
    @Param('tenantId') tenantId: string,
    @Body() body: any,
  ) {
    return this.superAdminService.provisionTenantAdmin(tenantId, body);
  }

  @Post('tenants/:tenantId/impersonate')
  async impersonateTenant(@Param('tenantId') tenantId: string) {
    return this.superAdminService.impersonateTenant(tenantId);
  }

  @Delete('tenants/:tenantId')
  async deleteTenant(@Param('tenantId') tenantId: string) {
    return this.superAdminService.deleteTenant(tenantId);
  }

  @Get('users')
  async getPlatformUsers() {
    return this.superAdminService.getPlatformUsers();
  }

  @Get('audit-logs')
  async getAuditLogs() {
    return this.superAdminService.getAuditLogs();
  }

  @Get('settings')
  async getSettings() {
    return this.superAdminService.getSettings();
  }

  @Patch('settings')
  async updateSettings(@Body() body: any) {
    return this.superAdminService.updateSettings(body);
  }

  // --- Tenant Admin Users Management ---
  @Get('admin-users')
  async getTenantAdminUsers() {
    return this.superAdminService.getTenantAdminUsers();
  }

  @Patch('admin-users/:userId/status')
  async updateTenantAdminStatus(
    @Param('userId') userId: string,
    @Body() body: { status: 'ACTIVE' | 'INACTIVE' },
  ) {
    return this.superAdminService.updateTenantAdminStatus(userId, body.status);
  }

  @Patch('admin-users/:userId/permissions')
  async updateTenantAdminPermissions(
    @Param('userId') userId: string,
    @Body() body: { permissions: string[] },
  ) {
    return this.superAdminService.updateTenantAdminPermissions(userId, body.permissions);
  }

  @Post('admin-users')
  async createTenantAdmin(
    @Body() body: { tenantId: string; email: string; name: string; jobTitle?: string; password?: string; permissions?: string[] },
  ) {
    return this.superAdminService.createTenantAdmin(body.tenantId, body);
  }

  @Post('admin-users/:userId/reset-password')
  async resetTenantAdminPassword(
    @Param('userId') userId: string,
    @Body() body: { password?: string },
  ) {
    return this.superAdminService.resetTenantAdminPassword(userId, body.password);
  }

  // --- Seed Roles & Platform Permissions ---
  @Get('seed-roles')
  async getSeedRolesAndPermissions() {
    return this.superAdminService.getSeedRolesAndPermissions();
  }

  @Patch('seed-roles/:roleId')
  async updateSeedRole(
    @Param('roleId') roleId: string,
    @Body() body: { name?: string; description?: string; permissions?: string[]; permissionCodes?: string[] },
  ) {
    return this.superAdminService.updateSeedRole(roleId, {
      name: body.name,
      description: body.description,
      permissionCodes: body.permissionCodes || body.permissions || [],
    });
  }

  @Post('seed-roles')
  async createSeedRole(
    @Body() body: { name: string; description: string; permissions?: string[]; permissionCodes?: string[]; code?: string },
  ) {
    const code = body.code || body.name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    return this.superAdminService.createSeedRole({
      name: body.name,
      code,
      description: body.description,
      permissionCodes: body.permissionCodes || body.permissions || [],
    });
  }

  @Post('seed-roles/sync/:tenantId')
  async syncSeedRolesToTenant(@Param('tenantId') tenantId: string) {
    return this.superAdminService.syncSeedRolesToTenant(tenantId);
  }
}
