import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { NotificationsService } from './scheduler/notifications.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly notificationsService: NotificationsService
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('test-whatsapp')
  async testWhatsapp() {
    await this.notificationsService.notifyParentExamResult({
      parentPhone: '01228495250',
      studentName: 'محمود المكسيكي',
      courseName: 'اللغة العربية - الصف الثالث الثانوي',
      examName: 'امتحان النحو الشامل',
      score: 12,
      totalScore: 50,
    });
    return 'WhatsApp message sent to 01228495250!';
  }
}
