import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { SchedulerService } from './scheduler.service';
import { NotificationsService } from './notifications.service';
import { SmsService } from './sms.service';
import { PrismaModule } from '../prisma/prisma.module';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { SchedulerController } from './scheduler.controller';

@Module({
  imports: [ScheduleModule.forRoot(), PrismaModule, WhatsappModule],
  controllers: [SchedulerController],
  providers: [SchedulerService, NotificationsService, SmsService, WhatsappService],
  exports: [NotificationsService, SmsService, WhatsappService],
})
export class SchedulerModule {}
