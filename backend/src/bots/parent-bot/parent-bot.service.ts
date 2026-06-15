import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import TelegramBot = require('node-telegram-bot-api');
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ParentBotService implements OnModuleInit {
  private bot: TelegramBot;
  private readonly ADMIN_ID = 6540890061;
  private readonly logger = new Logger(ParentBotService.name);
  private userStates = new Map<number, { step: string, studentName?: string }>();
  
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  onModuleInit() {
    const token = '8649420357:AAEhJ-2NlMxH1Q2irYYluRc5j9zwdFSl9eQ';
    try {
      const pollingEnabled = process.env.NODE_ENV !== 'development' || process.env.DISABLE_TELEGRAM_POLLING !== 'true';
      this.bot = new TelegramBot(token, { polling: pollingEnabled });
      this.bot.onText(/\/start/, (msg: TelegramBot.Message) => this.handleStart(msg));
      this.bot.on('message', (msg: TelegramBot.Message) => this.handleMessage(msg));
      this.logger.log('Parent Bot is running');
    } catch (e) {
      this.logger.error('Failed to start Parent Bot', e);
    }
  }

  private async handleStart(msg: TelegramBot.Message) {
    try {
      const chatId = msg.chat.id;
      await this.bot.sendMessage(chatId, 'أهلاً بك في بوت متابعة الطالب.\nلمتابعة نشاط الطالب يرجى إدخال اسم الطالب ثنائي (مثال: أحمد محمد):');
      this.userStates.set(chatId, { step: 'WAITING_NAME' });
    } catch (e) {
      this.logger.error('Error in Parent Bot handleStart', e);
    }
  }

  private async handleMessage(msg: TelegramBot.Message) {
    try {
      const chatId = msg.chat.id;
      if (msg.text === '/start') return;

      const state = this.userStates.get(chatId);
      if (!state) return;

      if (state.step === 'WAITING_NAME') {
        const name = msg.text?.trim() || '';
        if (!name) return;
        
        this.userStates.set(chatId, { step: 'WAITING_PHONE', studentName: name });
        await this.bot.sendMessage(chatId, 'ممتاز، الآن يرجى إدخال رقم هاتف الطالب:');
        
      } else if (state.step === 'WAITING_PHONE') {
        const phone = msg.text?.trim() || '';
        if (!phone) return;
        const name = state.studentName;
        
        this.userStates.delete(chatId); // Clear state
        await this.bot.sendMessage(chatId, 'جاري البحث وإحضار التقرير...');

        // Search student by name & phone
        let students = await this.prisma.user.findMany({
          where: {
            role: 'STUDENT',
            name: { contains: name, mode: 'insensitive' },
            phone: { contains: phone }
          },
          include: {
            enrollments: {
              include: {
                course: {
                  include: { tenant: true }
                }
              }
            },
            lessonProgress: true,
            quizResults: true
          }
        });
        
        if (!students || students.length === 0) {
          // Fallback: search by exact phone
          students = await this.prisma.user.findMany({
            where: { role: 'STUDENT', phone: { contains: phone } },
            include: {
               enrollments: { include: { course: { include: { tenant: true } } } },
               lessonProgress: true,
               quizResults: true
            }
          });
          
          if (!students || students.length === 0) {
             await this.bot.sendMessage(chatId, 'عذراً لا يمكنني العثور على طالب بهذا الاسم ورقم الهاتف.\nيمكنك كتابة /start للمحاولة من جديد.');
             return;
          }
        }

        for (const st of students) {
          const report = this.generateReport(st);
          await this.bot.sendMessage(chatId, report);
        }
      }
    } catch (e) {
      this.logger.error('Error in Parent Bot handleMessage', e);
      try { await this.bot.sendMessage(msg.chat.id, 'عذراً، حدث خطأ أثناء البحث. الرجاء المحاولة مرة أخرى لاحقاً.'); } catch(err) {}
    }
  }

  private generateReport(student: any): string {
    let rep = `👤 تقرير الطالب: ${student.name || 'غير معروف'}\n`;
    rep += `📱 هاتف: ${student.phone || 'غير مدون'}\n`;
    
    if (!student.enrollments || student.enrollments.length === 0) {
      rep += `\n⛔ الطالب غير مسجل في أي دورات حالياً.`;
      return rep;
    }
    
    rep += `\n📚 نشاط الطالب وكورساته:\n`;
    
    student.enrollments.forEach((enr: any) => {
      const c = enr.course;
      const t = c.tenant?.name || 'مدرس المنصة';
      
      rep += `\n-----------------------\n`;
      rep += `📖 الكورس: ${c.title || 'بدون اسم'}\n`;
      rep += `👨‍🏫 المدرس: ${t}\n`;
      
      rep += `✅ التقدم الإجمالي: ${enr.progress || 0}%\n`;
    });

    if (student.lessonProgress && student.lessonProgress.length > 0) {
         rep += `\n-----------------------\n`;
         rep += `تاريخ مشاهدات الدروس (${student.lessonProgress.length} دروس مكتملة):\n`;
         rep += `لقد شاهد الطالب عدداً من الدروس حتى النهاية.\n`;
    }

    if (student.quizResults && student.quizResults.length > 0) {
         rep += `\n-----------------------\n`;
         rep += `📝 نتائج الامتحانات والواجبات:\n`;
         student.quizResults.forEach((qz: any) => {
             rep += `- الدرجة: ${qz.score} | ${qz.passed ? '✅ ناجح' : '❌ راسب'}\n`;
         });
    } else {
         rep += `\n-----------------------\n📝 الواجبات/الامتحانات: لم يقم الطالب بأداء امتحانات مسجلة.\n`;
    }
    
    rep += `\n-----------------------\nنهاية التقرير من منصة الشاطر أكاديمي.`;
    return rep;
  }
}
