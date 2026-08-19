import { Module } from '@nestjs/common';
import { ExemptionsService } from './exemptions.service';
import { ExemptionsController } from './exemptions.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AppNotificationsModule } from '../app-notifications/app-notifications.module';

@Module({
  imports: [PrismaModule, AppNotificationsModule],
  controllers: [ExemptionsController],
  providers: [ExemptionsService],
  exports: [ExemptionsService],
})
export class ExemptionsModule {}
