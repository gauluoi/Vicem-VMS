import { Controller, Get, Patch, Param } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get(':userId')
  findByUser(@Param('userId') userId: string) {
    return this.notificationsService.findByUser(+userId);
  }

  @Get(':userId/unread-count')
  countUnread(@Param('userId') userId: string) {
    return this.notificationsService.countUnread(+userId);
  }

  @Patch(':id/read')
  markAsRead(@Param('id') id: string) {
    return this.notificationsService.markAsRead(+id);
  }

  @Patch(':userId/read-all')
  markAllRead(@Param('userId') userId: string) {
    return this.notificationsService.markAllRead(+userId);
  }
}
