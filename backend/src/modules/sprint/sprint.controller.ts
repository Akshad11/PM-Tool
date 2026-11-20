import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { SprintService } from './sprint.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { PermissionGuard } from '../../shared/guards/permission.guard';
import { Permissions } from '../../shared/decorators/permissions.decorator';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller('sprints')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class SprintController {
  constructor(private readonly sprintService: SprintService) {}

  private getTenantId(user: any): string {
    const tenantId = user?.tenantId;
    if (!tenantId) {
      throw new ForbiddenException('Tenant context is required');
    }
    return tenantId;
  }

  @Get()
  @Permissions('sprint.view')
  async findAll(
    @CurrentUser() user: any,
    @Query('projectId') projectId?: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.sprintService.findAll(tenantId, projectId, user);
  }

  @Get(':id')
  @Permissions('sprint.view')
  async findOne(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = this.getTenantId(user);
    return this.sprintService.findOne(tenantId, id, user);
  }

  @Get(':id/issues')
  @Permissions('sprint.view')
  async getIssues(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = this.getTenantId(user);
    return this.sprintService.getSprintIssues(tenantId, id, user);
  }

  @Post()
  @Permissions('sprint.manage')
  async create(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = this.getTenantId(user);
    return this.sprintService.create(tenantId, body);
  }

  @Patch(':id')
  @Permissions('sprint.manage')
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    const tenantId = this.getTenantId(user);
    return this.sprintService.update(tenantId, id, body);
  }

  @Post(':id/start')
  @Permissions('sprint.manage')
  async startSprint(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = this.getTenantId(user);
    return this.sprintService.startSprint(tenantId, id);
  }

  @Post(':id/complete')
  @Permissions('sprint.manage')
  async completeSprint(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('targetSprintId') targetSprintId?: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.sprintService.completeSprint(tenantId, id, targetSprintId);
  }

  @Delete(':id')
  @Permissions('sprint.manage')
  async delete(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = this.getTenantId(user);
    return this.sprintService.delete(tenantId, id);
  }
}
