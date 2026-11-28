import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { RoleService } from './role.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { PermissionGuard } from '../../shared/guards/permission.guard';
import { Permissions } from '../../shared/decorators/permissions.decorator';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller('roles')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Get()
  async findAll(@CurrentUser() user: any, @Req() req: any) {
    const tenantId = user?.tenantId || req?.headers?.['x-tenant-id'] || req?.tenantId;
    return this.roleService.findAll(tenantId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.roleService.findOne(id);
  }

  @Post()
  @Permissions('role.manage')
  async create(@Body() body: any) {
    return this.roleService.create(body);
  }

  @Put(':id')
  @Permissions('role.manage')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.roleService.update(id, body);
  }

  @Post(':id/clone')
  @Permissions('role.manage')
  async clone(@Param('id') id: string, @Body() body: any) {
    return this.roleService.clone(id, body);
  }

  @Delete(':id')
  @Permissions('role.manage')
  async remove(@Param('id') id: string) {
    return this.roleService.remove(id);
  }
}
