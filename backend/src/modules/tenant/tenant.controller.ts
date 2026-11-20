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
import { TenantService } from './tenant.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller('tenant')
@UseGuards(JwtAuthGuard)
export class TenantController {
  constructor(private readonly tenantService: TenantService) { }

  @Get('dashboard')
  async getDashboard(@CurrentUser() user: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.getDashboardMetrics(tenantId);
  }

  @Get('permissions')
  async getPermissions() {
    return this.tenantService.getPermissions();
  }

  // Users
  @Get('users')
  async getUsers(@CurrentUser() user: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.getTenantUsers(tenantId);
  }

  @Post('users')
  async createUser(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.createTenantUser(tenantId, body);
  }

  @Patch('users/:userId')
  async updateUser(
    @CurrentUser() user: any,
    @Param('userId') userId: string,
    @Body() body: any,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.updateTenantUser(tenantId, userId, body);
  }

  @Delete('users/:userId')
  async deleteUser(@CurrentUser() user: any, @Param('userId') userId: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.deleteTenantUser(tenantId, userId);
  }

  @Patch('users/:userId/role')
  async changeUserRole(
    @CurrentUser() user: any,
    @Param('userId') userId: string,
    @Body('roleId') roleId: string,
    @Body('roleId') roleId?: string,
    @Body('role') role?: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.changeUserRole(tenantId, userId, roleId);
    return this.tenantService.changeUserRole(tenantId, userId, roleId || role || '');
  }

  // Roles
  @Get('roles')
  async getRoles(@CurrentUser() user: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.getTenantRoles(tenantId);
  }

  @Post('roles')
  async createRole(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.createTenantRole(tenantId, body);
  }

  @Patch('roles/:roleId')
  async updateRole(
    @CurrentUser() user: any,
    @Param('roleId') roleId: string,
    @Body() body: any,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.updateTenantRole(tenantId, roleId, body);
  }

  @Delete('roles/:roleId')
  async deleteRole(@CurrentUser() user: any, @Param('roleId') roleId: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.deleteTenantRole(tenantId, roleId);
  }

  // Invitations
  @Get('invitations')
  async getInvitations(@CurrentUser() user: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.getInvitations(tenantId);
  }

  @Post('invitations')
  async createInvitation(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.createInvitation(tenantId, body);
  }

  @Delete('invitations/:invitationId')
  async cancelInvitation(
    @CurrentUser() user: any,
    @Param('invitationId') invitationId: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.cancelInvitation(tenantId, invitationId);
  }

  // Settings
  @Get('settings')
  async getSettings(@CurrentUser() user: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.getTenantSettings(tenantId);
  }

  @Patch('settings')
  async updateSettings(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.tenantService.updateTenantSettings(tenantId, body);
  }
}
