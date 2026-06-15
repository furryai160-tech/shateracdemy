import { Controller, Post } from '@nestjs/common';
import { SchedulerService } from './scheduler.service';

@Controller('scheduler')
export class SchedulerController {
  constructor(private readonly schedulerService: SchedulerService) {}

  // نقطة وصول عشان نقدر نجرب رسالة المتأخرين في أي وقت بدون ما نستنى لـ 8 الصبح
  @Post('trigger-late-students')
  async triggerLateStudents() {
    await this.schedulerService.runManualCheck();
    return { success: true, message: 'تم فحص الطلاب المتأخرين وإرسال الرسائل بنجاح' };
  }
}
