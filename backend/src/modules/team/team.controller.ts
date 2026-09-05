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
import { TeamService } from './team.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller('teams')
@UseGuards(JwtAuthGuard)
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get()
  async findAll(@CurrentUser() user: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.teamService.findAll(tenantId);
  }

  @Get(':id')
  async findOne(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.teamService.findOne(tenantId, id);
  }

  @Post()
  async create(@CurrentUser() user: any, @Body() body: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.teamService.create(tenantId, body);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.teamService.update(tenantId, id, body);
  }

  @Delete(':id')
  async delete(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.teamService.delete(tenantId, id);
  }

  @Post(':teamId/members')
  async addMember(
    @CurrentUser() user: any,
    @Param('teamId') teamId: string,
    @Body('userId') userId: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.teamService.addMember(tenantId, teamId, userId);
  }

  @Delete(':teamId/members/:userId')
  async removeMember(
    @CurrentUser() user: any,
    @Param('teamId') teamId: string,
    @Param('userId') userId: string,
  ) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.teamService.removeMember(tenantId, teamId, userId);
  }
}
