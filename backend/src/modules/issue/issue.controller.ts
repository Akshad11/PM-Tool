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
import { IssueService } from './issue.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { PermissionGuard } from '../../shared/guards/permission.guard';
import { Permissions } from '../../shared/decorators/permissions.decorator';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller('issues')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class IssueController {
  constructor(private readonly issueService: IssueService) { }

  private getTenantId(user: any): string {
    const tenantId = user?.tenantId;
    if (!tenantId) {
      throw new ForbiddenException('Tenant context is required');
    }
    return tenantId;
  }

  @Get()
  @Permissions('issue.view')
  async findAll(@CurrentUser() user: any, @Query() query: any) {
    const tenantId = this.getTenantId(user);
    return this.issueService.findAll(tenantId, query, user);
  }

  @Get(':id')
  @Permissions('issue.view')
  async findOne(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = this.getTenantId(user);
    return this.issueService.findOne(tenantId, id, user);
  }

  @Post()
  @Permissions('issue.create')
  async create(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = this.getTenantId(user);
    return this.issueService.create(tenantId, user.id, body);
  }

  @Patch('bulk-estimate')
  async bulkEstimate(
    @CurrentUser() user: any,
    @Body() body: { estimates: Array<{ issueId: string; storyPoints: number }> },
  ) {
    const tenantId = this.getTenantId(user);
    return this.issueService.bulkEstimate(tenantId, user.id, body.estimates || []);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    const tenantId = this.getTenantId(user);
    return this.issueService.update(tenantId, user.id, id, body);
  }

  @Patch(':id/position')
  async updatePosition(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: { sprintId?: string | null; position: number },
  ) {
    const tenantId = this.getTenantId(user);
    return this.issueService.updatePosition(tenantId, id, body);
  }

  @Patch(':id/status')
  async updateStatus(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.issueService.update(tenantId, user.id, id, { status });
  }

  @Patch(':id/priority')
  async updatePriority(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('priority') priority: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.issueService.update(tenantId, user.id, id, { priority });
  }

  @Patch(':id/assignee')
  async updateAssignee(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('assigneeId') assigneeId: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.issueService.update(tenantId, user.id, id, { assigneeId });
  }

  @Patch(':id/sprint')
  async updateSprint(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('sprintId') sprintId: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.issueService.update(tenantId, user.id, id, { sprintId });
  }

  @Delete(':id')
  @Permissions('issue.delete')
  async delete(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = this.getTenantId(user);
    return this.issueService.delete(tenantId, id);
  }

  @Post(':id/subtasks')
  @Permissions('subtask.manage')
  async addSubtask(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    const tenantId = this.getTenantId(user);
    return this.issueService.addSubtask(tenantId, id, body);
  }

  @Patch(':id/subtasks/:subtaskId')
  @Permissions('subtask.manage')
  async updateSubtask(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Param('subtaskId') subtaskId: string,
    @Body() body: any,
  ) {
    const tenantId = this.getTenantId(user);
    return this.issueService.updateSubtask(tenantId, id, subtaskId, body);
  }

  @Delete(':id/subtasks/:subtaskId')
  @Permissions('subtask.manage')
  async deleteSubtask(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Param('subtaskId') subtaskId: string,
  ) {
    const tenantId = this.getTenantId(user);
    return this.issueService.deleteSubtask(tenantId, id, subtaskId);
  }
}
