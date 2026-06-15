import { Controller, Get, Patch, Param, UseGuards, Request, Post } from '@nestjs/common';
import { AppNotificationsService } from './app-notifications.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('notifications')
@UseGuards(AuthGuard('jwt'))
export class AppNotificationsController {
  constructor(private readonly appNotificationsService: AppNotificationsService) {}

  @Get()
  getMyNotifications(@Request() req: any) {
    return this.appNotificationsService.getMyNotifications(req.user.userId, req.user.tenantId);
  }

  @Get('unread-count')
  getUnreadCount(@Request() req: any) {
    return this.appNotificationsService.getUnreadCount(req.user.userId, req.user.tenantId);
  }

  @Patch(':id/read')
  markAsRead(@Param('id') id: string) {
    return this.appNotificationsService.markAsRead(id);
  }

  @Post('read-all')
  markAllAsRead(@Request() req: any) {
    return this.appNotificationsService.markAllAsRead(req.user.userId, req.user.tenantId);
  }
}
