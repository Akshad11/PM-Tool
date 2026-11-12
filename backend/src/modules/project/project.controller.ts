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
import { ProjectService } from './project.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get()
  async findAll(@CurrentUser() user: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.projectService.findAll(tenantId, user);
  }

  @Get(':id')
  async findOne(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.projectService.findOne(tenantId, id, user);
  }

  @Get(':id/overview')
  async getOverview(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.projectService.getOverview(tenantId, id, user);
  }

  @Post()
  async create(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.projectService.create(tenantId, body, user);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.projectService.update(tenantId, id, body, user);
  }

  @Delete(':id')
  async delete(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.projectService.delete(tenantId, id);
  }

  @Post(':id/members')
  async addMember(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body('userId') userId: string,
    @Body('role') role?: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.projectService.addMember(tenantId, id, userId, role);
  }

  @Delete(':id/members/:userId')
  async removeMember(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Param('userId') userId: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.projectService.removeMember(tenantId, id, userId);
  }
}
