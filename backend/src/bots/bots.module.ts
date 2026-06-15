import { Module } from '@nestjs/common';
import { ParentBotService } from './parent-bot/parent-bot.service';
import { AdminBotService } from './admin-bot/admin-bot.service';

@Module({
  providers: [ParentBotService, AdminBotService]
})
export class BotsModule {}
