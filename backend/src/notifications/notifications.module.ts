import { Global, Module } from '@nestjs/common';
import { ZaloService } from './zalo.service';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Global()
@Module({
  imports: [PrismaModule],
  controllers: [NotificationsController],
  providers: [ZaloService, NotificationsService],
  exports: [ZaloService, NotificationsService],
})
export class NotificationsModule {}
