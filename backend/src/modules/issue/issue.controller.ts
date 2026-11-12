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
} from '@nestjs/common';
import { IssueService } from './issue.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller('issues')
@UseGuards(JwtAuthGuard)
export class IssueController {
  constructor(private readonly issueService: IssueService) {}

  @Get()
  async findAll(@CurrentUser() user: any, @Query() query: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.findAll(tenantId, query, user);
  }

  @Get(':id')
  async findOne(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.findOne(tenantId, id, user);
  }

  @Post()
  async create(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.create(tenantId, user.id, body);
  }

  @Patch('bulk-estimate')
  async bulkEstimate(
    @CurrentUser() user: any,
    @Body() body: { estimates: Array<{ issueId: string; storyPoints: number }> },
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.bulkEstimate(tenantId, user.id, body.estimates || []);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.update(tenantId, user.id, id, body);
  }

  @Patch(':id/position')
  async updatePosition(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: { sprintId?: string | null; position: number },
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.updatePosition(tenantId, id, body);
  }

  @Patch(':id/status')
  async updateStatus(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.update(tenantId, user.id, id, { status });
  }

  @Patch(':id/priority')
  async updatePriority(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('priority') priority: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.update(tenantId, user.id, id, { priority });
  }

  @Patch(':id/assignee')
  async updateAssignee(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('assigneeId') assigneeId: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.update(tenantId, user.id, id, { assigneeId });
  }

  @Patch(':id/sprint')
  async updateSprint(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('sprintId') sprintId: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.update(tenantId, user.id, id, { sprintId });
  }

  @Delete(':id')
  async delete(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.delete(tenantId, id);
  }

  @Post(':id/subtasks')
  async addSubtask(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.addSubtask(tenantId, id, body);
  }

  @Patch(':id/subtasks/:subtaskId')
  async updateSubtask(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Param('subtaskId') subtaskId: string,
    @Body() body: any,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.updateSubtask(tenantId, id, subtaskId, body);
  }

  @Delete(':id/subtasks/:subtaskId')
  async deleteSubtask(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Param('subtaskId') subtaskId: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.issueService.deleteSubtask(tenantId, id, subtaskId);
  }
}
