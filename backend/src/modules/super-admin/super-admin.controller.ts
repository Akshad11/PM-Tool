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
}
