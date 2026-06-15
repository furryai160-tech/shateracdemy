import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AppNotificationsService {
  constructor(private prisma: PrismaService) {}

  async createNotification(data: {
    title: string;
    message: string;
    tenantId?: string;
    userId?: string;
    link?: string;
  }) {
    return this.prisma.appNotification.create({
      data
    });
  }

  async getMyNotifications(userId: string, tenantId?: string) {
    return this.prisma.appNotification.findMany({
      where: {
        OR: [
          { userId },
          tenantId ? { tenantId } : {}
        ]
      },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
  }

  async getUnreadCount(userId: string, tenantId?: string) {
    return this.prisma.appNotification.count({
      where: {
        isRead: false,
        OR: [
          { userId },
          tenantId ? { tenantId } : {}
        ]
      }
    });
  }

  async markAsRead(id: string) {
    return this.prisma.appNotification.update({
      where: { id },
      data: { isRead: true }
    });
  }

  async markAllAsRead(userId: string, tenantId?: string) {
    return this.prisma.appNotification.updateMany({
      where: {
        isRead: false,
        OR: [
          { userId },
          tenantId ? { tenantId } : {}
        ]
      },
      data: { isRead: true }
    });
  }
}
