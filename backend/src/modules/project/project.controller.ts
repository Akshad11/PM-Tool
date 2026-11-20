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
import { ProjectService } from './project.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { PermissionGuard } from '../../shared/guards/permission.guard';
import { Permissions } from '../../shared/decorators/permissions.decorator';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller('projects')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  private getTenantId(user: any): string {
    const tenantId = user?.tenantId;
    if (!tenantId) {
      throw new ForbiddenException('Tenant context is required');
    }
    return tenantId;
  }

  @Get()
  @Permissions('project.view')
  async findAll(@CurrentUser() user: any) {
    const tenantId = this.getTenantId(user);
    return this.projectService.findAll(tenantId, user);
  }

  @Get(':id')
  @Permissions('project.view')
  async findOne(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = this.getTenantId(user);
    return this.projectService.findOne(tenantId, id, user);
  }

  @Get(':id/overview')
  @Permissions('project.view')
  async getOverview(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = this.getTenantId(user);
    return this.projectService.getOverview(tenantId, id, user);
  }

  @Post()
  @Permissions('project.create')
  async create(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = this.getTenantId(user);
    return this.projectService.create(tenantId, body, user);
  }

  @Patch(':id')
  @Permissions('project.update')
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    const tenantId = this.getTenantId(user);
    return this.projectService.update(tenantId, id, body, user);
  }

  @Delete(':id')
  @Permissions('project.delete')
  async delete(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = this.getTenantId(user);
    return this.projectService.delete(tenantId, id);
  }

  @Post(':id/members')
  @Permissions('project.update')
  async addMember(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('userId') userId: string,
    @Body('role') role?: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.projectService.addMember(tenantId, id, userId, role);
  }

  @Delete(':id/members/:userId')
  @Permissions('project.update')
  async removeMember(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Param('userId') userId: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.projectService.removeMember(tenantId, id, userId);
  }
}
