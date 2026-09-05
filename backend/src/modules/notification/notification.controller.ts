import { Controller, Get, Post, Patch, Param, UseGuards } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  async findByUser(@CurrentUser() user: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.notificationService.findByUser(tenantId, user.id);
  }

  @Patch(':id/read')
  async markAsRead(@CurrentUser() user: any, @Param('id') id: string) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.notificationService.markAsRead(tenantId, user.id, id);
  }

  @Post('read-all')
  async markAllAsRead(@CurrentUser() user: any) {
    const tenantId = user.tenantId || '00000000-0000-0000-0000-000000000001';
    return this.notificationService.markAllAsRead(tenantId, user.id);
  }
}
