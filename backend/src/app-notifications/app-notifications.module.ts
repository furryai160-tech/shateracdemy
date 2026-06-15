import { Module } from '@nestjs/common';
import { AppNotificationsService } from './app-notifications.service';
import { AppNotificationsController } from './app-notifications.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AppNotificationsController],
  providers: [AppNotificationsService],
  exports: [AppNotificationsService]
})
export class AppNotificationsModule {}
