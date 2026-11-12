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
import { SprintService } from './sprint.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller('sprints')
@UseGuards(JwtAuthGuard)
export class SprintController {
  constructor(private readonly sprintService: SprintService) {}

  @Get()
  async findAll(
    @CurrentUser() user: any,
    @Query('projectId') projectId?: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.sprintService.findAll(tenantId, projectId, user);
  }

  @Get(':id')
  async findOne(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.sprintService.findOne(tenantId, id, user);
  }

  @Get(':id/issues')
  async getIssues(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.sprintService.getSprintIssues(tenantId, id, user);
  }

  @Post()
  async create(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.sprintService.create(tenantId, body);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.sprintService.update(tenantId, id, body);
  }

  @Post(':id/start')
  async startSprint(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.sprintService.startSprint(tenantId, id);
  }

  @Post(':id/complete')
  async completeSprint(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.sprintService.completeSprint(tenantId, id);
  }

  @Delete(':id')
  async delete(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.sprintService.delete(tenantId, id);
  }
}
