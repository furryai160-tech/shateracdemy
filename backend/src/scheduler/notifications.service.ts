import { Injectable, Logger } from '@nestjs/common';
import TelegramBot = require('node-telegram-bot-api');
import { WhatsappService } from '../whatsapp/whatsapp.service';

const ALERT_BOT_TOKEN = '8721151718:AAHb8hSdWaK-2umBzEKRPRppFIdqOJVs8SA';
const CHANNEL_ID = '@elshateracademy';

// جمل تشجيعية عشوائية بتتبعت مع كل محاضرة جديدة
const ENCOURAGING_MESSAGES = [
  '🔥 الفرصة دي مش هتيجي تاني! افتحوا المحاضرة دلوقتي وابدأوا ذاكروا! 💪',
  '🚀 يلا بيها! كل خطوة صغيرة بتقربكم من النجاح الكبير! ✨',
  '⚡ من يتأخر عن العلم يحرم من التقدم! افتحوا المحاضرة دلوقتي! 📖',
  '🎯 المتفوقون بيبدأوا دلوقتي والكسالى بيندموا بعداً! اختاروا صح! 💡',
  '🌟 فرصة ذهبية! المذاكرة دلوقتي أحسن من السهر قبل الامتحان! 😄',
  '💎 العلم نور! والمحاضرة دي هتنوّر طريقكم! ابدأوا دلوقتي 🎓',
  '🏆 المتميزون بيذاكروا من أول ما المحاضرة تنزل! هتكونوا فين؟! 🌠',
  '⭐ يلا نشطوا يا أبطال! مستر بعت معرفة وانتم هتبعتوا مجهود! 💪🔥',
];

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly bot: TelegramBot;

  constructor(private whatsappService: WhatsappService) {
    try {
      this.bot = new TelegramBot(ALERT_BOT_TOKEN, { polling: false });
      this.logger.log('✅ Notifications Bot initialized');
    } catch (e) {
      this.logger.error('❌ Failed to initialize Notifications Bot', e);
    }
  }

  // ══════════════════════════════════════════════════════════
  // إرسال تنبيه "محاضرة جديدة" للقناة
  // ══════════════════════════════════════════════════════════
  async notifyNewLesson(params: {
    lessonTitle: string;
    teacherName: string;   // اسم المدرس / الأكاديمية
    subject: string | null; // المادة
    gradeLevel: string | null; // الصف
    courseTitle: string;
  }) {
    if (!this.bot) return;

    const { lessonTitle, teacherName, subject, gradeLevel, courseTitle } = params;

    // صيغة الصف بالعربي
    const gradeText = this.formatGrade(gradeLevel);

    // اختار جملة تشجيعية عشوائية
    const encouraging = ENCOURAGING_MESSAGES[Math.floor(Math.random() * ENCOURAGING_MESSAGES.length)];

    const message =
      `📚 *محاضرة جديدة نزلت دلوقتي!*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `👨‍🏫 *المدرس:* ${this.escape(teacherName)}\n` +
      `📖 *المادة:* ${this.escape(subject || 'غير محدد')}\n` +
      `🎓 *الصف:* ${this.escape(gradeText)}\n` +
      `📝 *المحاضرة:* ${this.escape(lessonTitle)}\n` +
      (courseTitle !== lessonTitle ? `📚 *الكورس:* ${this.escape(courseTitle)}\n` : '') +
      `\n${encouraging}\n\n` +
      `⚠️ *تنبيه هام جداً:*\n` +
      `إذا لم يتم سماع المحاضرة خلال 72 ساعة، سوف يتم التواصل مباشرة مع ولي الأمر! 📞`;

    try {
      await this.bot.sendMessage(CHANNEL_ID, message, { parse_mode: 'Markdown' });
      this.logger.log(`✅ New lesson notification sent: "${lessonTitle}" by ${teacherName}`);
    } catch (err) {
      this.logger.error(`❌ Failed to send lesson notification: ${err.message}`);
    }
  }

  // ══════════════════════════════════════════════════════════
  // تحويل gradeLevel لنص عربي مفهوم
  // ══════════════════════════════════════════════════════════
  private formatGrade(gradeLevel: string | null): string {
    if (!gradeLevel) return 'جميع الصفوف';
    const map: Record<string, string> = {
      PREPARATORY_1: 'الصف الأول الإعدادي',
      PREPARATORY_2: 'الصف الثاني الإعدادي',
      PREPARATORY_3: 'الصف الثالث الإعدادي',
      SECONDARY_1: 'الصف الأول الثانوي',
      SECONDARY_2: 'الصف الثاني الثانوي',
      SECONDARY_3: 'الصف الثالث الثانوي',
      PRIMARY_1: 'الصف الأول الابتدائي',
      PRIMARY_2: 'الصف الثاني الابتدائي',
      PRIMARY_3: 'الصف الثالث الابتدائي',
      PRIMARY_4: 'الصف الرابع الابتدائي',
      PRIMARY_5: 'الصف الخامس الابتدائي',
      PRIMARY_6: 'الصف السادس الابتدائي',
    };
    return map[gradeLevel] || gradeLevel;
  }

  // ══════════════════════════════════════════════════════════
  // تنظيف الأسماء من الأقواس والرموز اللي بتبوظ الماركدوان بدلاً من حمايتها بالـ \
  // ══════════════════════════════════════════════════════════
  private escape(text: string): string {
    if (!text) return '';
    return text.toString().replace(/[_*[\]`]/g, ' ');
  }

  // ══════════════════════════════════════════════════════════
  // إرسال نتيجة الامتحان لولي الأمر عبر واتساب
  // ══════════════════════════════════════════════════════════
  async notifyParentExamResult(params: {
    parentPhone: string;
    studentName: string;
    courseName: string;
    examName: string;
    score: number;
    totalScore: number;
  }) {
    if (!params.parentPhone) return;

    const percentage = Math.round((params.score / params.totalScore) * 100);
    let statusText = percentage >= 50 ? '✅ ناجح' : '❌ راسب';

    const message = 
      `🎓 *أكاديمية الشاطر - إشعار بنتيجة امتحان*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `ولي الأمر الكريم،\n` +
      `نود إعلامكم بنتيجة الطالب/ة: *${params.studentName}*\n\n` +
      `📚 *المادة/الكورس:* ${params.courseName}\n` +
      `📝 *الامتحان:* ${params.examName}\n` +
      `📊 *الدرجة:* ${params.score} من ${params.totalScore} (${percentage}%)\n` +
      `وضع الطالب في هذا الامتحان: ${statusText}\n\n` +
      `نسعد دائماً بمتابعتكم لمستوى أبنائكم!`;

    await this.whatsappService.sendMessageToParent(params.parentPhone, message);
  }

  // ══════════════════════════════════════════════════════════
  // إرسال إشعار غياب أو تأخير لولي الأمر عبر واتساب
  // ══════════════════════════════════════════════════════════
  async notifyParentLateOrAbsent(params: {
    parentPhone: string;
    studentName: string;
    courseName: string;
    lessonName: string;
    status: 'LATE' | 'ABSENT';
  }) {
    if (!params.parentPhone) return;

    const actionText = params.status === 'LATE' ? 'تأخر عن سماع' : 'تغيب عن';

    const message = 
      `⚠️ *أكاديمية الشاطر - إشعار متابعة*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `ولي الأمر الكريم،\n` +
      `نود إعلامكم بأن الطالب/ة: *${params.studentName}*\n` +
      `قد *${actionText}* المحاضرة التالية:\n\n` +
      `📚 *المادة/الكورس:* ${params.courseName}\n` +
      `📝 *المحاضرة:* ${params.lessonName}\n\n` +
      `برجاء متابعة الطالب والتأكد من إتمام المحاضرة في أقرب وقت حرصاً على مستواه الأكاديمي.\n` +
      `شكراً لتعاونكم!`;

    await this.whatsappService.sendMessageToParent(params.parentPhone, message);
  }
}
