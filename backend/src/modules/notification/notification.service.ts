import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class NotificationService {
  constructor(private readonly db: DatabaseService) {}

  async findByUser(tenantId: string, userId: string) {
    const notifs = await this.db.notification.findMany({
      where: { tenantId, userId },
      orderBy: { createdAt: 'desc' },
    });

    return notifs.map((n) => ({
      id: n.id,
      title: n.title,
      description: n.description,
      timestamp: n.createdAt.toLocaleString(),
      read: n.read,
      type: n.type,
      issueKey: n.issueKey || undefined,
      actorId: n.actorId || undefined,
    }));
  }

  async markAsRead(tenantId: string, userId: string, notificationId: string) {
    const notif = await this.db.notification.findFirst({
      where: { id: notificationId, tenantId, userId },
    });
    if (!notif) throw new NotFoundException('Notification not found');

    return this.db.notification.update({
      where: { id: notificationId },
      data: { read: true },
    });
  }

  async markAllAsRead(tenantId: string, userId: string) {
    return this.db.notification.updateMany({
      where: { tenantId, userId, read: false },
      data: { read: true },
    });
  }
}
