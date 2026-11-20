import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { TenantService } from './tenant.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { PermissionGuard } from '../../shared/guards/permission.guard';
import { Permissions } from '../../shared/decorators/permissions.decorator';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller('tenant')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class TenantController {
  constructor(private readonly tenantService: TenantService) { }

  private getTenantId(user: any): string {
    const tenantId = user?.tenantId;
    if (!tenantId) {
      throw new ForbiddenException('Tenant context is required for this operation');
    }
    return tenantId;
  }

  @Get('dashboard')
  async getDashboard(@CurrentUser() user: any) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.getDashboardMetrics(tenantId);
  }

  @Get('permissions')
  async getPermissions() {
    return this.tenantService.getPermissions();
  }

  // Users
  @Get('users')
  @Permissions('user.view')
  async getUsers(@CurrentUser() user: any) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.getTenantUsers(tenantId);
  }

  @Post('users')
  @Permissions('user.manage')
  async createUser(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.createTenantUser(tenantId, body, user.id);
  }

  @Patch('users/:userId')
  @Permissions('user.manage')
  async updateUser(
    @CurrentUser() user: any,
    @Param('userId') userId: string,
    @Body() body: any,
  ) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.updateTenantUser(tenantId, userId, body, user.id);
  }

  @Delete('users/:userId')
  @Permissions('user.manage')
  async deleteUser(@CurrentUser() user: any, @Param('userId') userId: string) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.deleteTenantUser(tenantId, userId, user.id);
  }

  @Patch('users/:userId/role')
  @Permissions('user.manage')
  async changeUserRole(
    @CurrentUser() user: any,
    @Param('userId') userId: string,
    @Body('roleId') roleId?: string,
    @Body('role') role?: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.changeUserRole(tenantId, userId, roleId || role || '', user.id);
  }

  @Patch('users/:userId/password')
  @Permissions('user.manage')
  async changeUserPassword(
    @CurrentUser() user: any,
    @Param('userId') userId: string,
    @Body('password') password?: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.changeTenantUserPassword(tenantId, userId, password, user.id);
  }

  @Post('users/:userId/reset-password')
  @Permissions('user.manage')
  async resetUserPassword(
    @CurrentUser() user: any,
    @Param('userId') userId: string,
    @Body('password') password?: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.changeTenantUserPassword(tenantId, userId, password, user.id);
  }

  // Roles
  @Get('roles')
  @Permissions('role.view')
  async getRoles(@CurrentUser() user: any) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.getTenantRoles(tenantId);
  }

  @Post('roles')
  @Permissions('role.manage')
  async createRole(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.createTenantRole(tenantId, body, user.id);
  }

  @Patch('roles/:roleId')
  @Permissions('role.manage')
  async updateRole(
    @CurrentUser() user: any,
    @Param('roleId') roleId: string,
    @Body() body: any,
  ) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.updateTenantRole(tenantId, roleId, body, user.id);
  }

  @Delete('roles/:roleId')
  @Permissions('role.manage')
  async deleteRole(@CurrentUser() user: any, @Param('roleId') roleId: string) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.deleteTenantRole(tenantId, roleId, user.id);
  }

  // Invitations
  @Get('invitations')
  @Permissions('user.manage')
  async getInvitations(@CurrentUser() user: any) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.getInvitations(tenantId);
  }

  @Post('invitations')
  @Permissions('user.manage')
  async createInvitation(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.createInvitation(tenantId, body, user.id);
  }

  @Delete('invitations/:invitationId')
  @Permissions('user.manage')
  async cancelInvitation(
    @CurrentUser() user: any,
    @Param('invitationId') invitationId: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.cancelInvitation(tenantId, invitationId, user.id);
  }

  // Settings
  @Get('settings')
  @Permissions('settings.update')
  async getSettings(@CurrentUser() user: any) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.getTenantSettings(tenantId);
  }

  @Patch('settings')
  @Permissions('settings.update')
  async updateSettings(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = this.getTenantId(user);
    return this.tenantService.updateTenantSettings(tenantId, body, user.id);
  }
}
