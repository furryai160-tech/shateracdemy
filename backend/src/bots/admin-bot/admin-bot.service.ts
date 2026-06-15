import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import TelegramBot = require('node-telegram-bot-api');
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminBotService implements OnModuleInit {
  private bot: TelegramBot;
  private readonly logger = new Logger(AdminBotService.name);

  // ✅ الأرقام المسموح لها - نكتب كل رقم بالصيغة المصرية المحلية فقط (11 رقم)
  private readonly ALLOWED_PHONES = [
    '01228495250',
    '01154626427',
    '01550613063',
  ];

  // 🔐 Map لحفظ chat IDs المتحقق منها بعد التحقق بالرقم
  private readonly verifiedAdmins = new Set<number>();

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  onModuleInit() {
    const token = '8336537007:AAErEr5-xTV19HNfmnBW7KUkIPGo30Z4qzw';
    try {
      const pollingEnabled = process.env.DISABLE_TELEGRAM_POLLING !== 'true';
      this.bot = new TelegramBot(token, { polling: pollingEnabled });
      this.bot.onText(/\/start/, (msg: TelegramBot.Message) => this.handleStart(msg));
      this.bot.on('contact', (msg: TelegramBot.Message) => this.handleContact(msg));
      this.bot.on('message', (msg: TelegramBot.Message) => this.handleMessage(msg));
      this.logger.log('✅ Admin Bot is running with phone verification');
    } catch (e) {
      this.logger.error('Failed to start Admin Bot', e);
    }
  }

  // ─────────────────────────────────────────────
  // /start → اطلب رقم الهاتف
  // ─────────────────────────────────────────────
  private async handleStart(msg: TelegramBot.Message) {
    const chatId = msg.chat.id;

    // لو بالفعل متحقق منه، ادخله مباشرة
    if (this.verifiedAdmins.has(chatId)) {
      return this.sendMainMenu(chatId);
    }

    // اطلب مشاركة الرقم
    const opts: TelegramBot.SendMessageOptions = {
      reply_markup: {
        keyboard: [
          [{ text: '📱 شارك رقم هاتفك للتحقق', request_contact: true }],
        ],
        resize_keyboard: true,
        one_time_keyboard: true,
      },
    };

    await this.bot.sendMessage(
      chatId,
      '🔐 مرحباً!\n\nهذا البوت مخصص لإدارة الشاطر أكاديمي.\n\n' +
      'للتحقق من هويتك، يرجى الضغط على الزر أدناه ومشاركة رقم هاتفك:',
      opts,
    );
  }

  // ─────────────────────────────────────────────
  // استقبال الكونتاكت والتحقق من الرقم
  // ─────────────────────────────────────────────
  private async handleContact(msg: TelegramBot.Message) {
    const chatId = msg.chat.id;
    const contact = msg.contact;

    if (!contact) {
      return this.bot.sendMessage(chatId, '⚠️ لم نتلقَ رقم هاتفك. اضغط /start وحاول مجدداً.');
    }

    // نرفض لو الكونتاكت مش بتاع نفس الشخص
    if (contact.user_id && contact.user_id !== chatId) {
      return this.bot.sendMessage(
        chatId,
        '⛔ يجب أن تشارك رقمك الخاص فقط، وليس رقم شخص آخر.\n\nاكتب /start وحاول مرة أخرى.',
      );
    }

    const rawPhone = contact.phone_number;
    const phone = this.normalizePhone(rawPhone);
    // 🔍 Log للتشخيص - اشيله بعد ما المشكلة تتحل
    this.logger.log(`[Auth] Incoming raw: ${rawPhone} | normalized: ${phone}`);
    this.logger.log(`[Auth] Allowed (normalized): ${this.ALLOWED_PHONES.map(p => this.normalizePhone(p)).join(', ')}`);

    const isAllowed = this.ALLOWED_PHONES.some(
      (allowed) => this.normalizePhone(allowed) === phone,
    );

    if (!isAllowed) {
      this.logger.warn(`Unauthorized access attempt from chatId=${chatId}, phone=${contact.phone_number}`);
      return this.bot.sendMessage(
        chatId,
        '⛔ عذراً، رقمك غير مصرّح له بالوصول لهذا البوت.\n\nإذا كنت تعتقد أن هناك خطأ، تواصل مع المطوّر.',
      );
    }

    // ✅ رقم صح → احفظه وافتحله القائمة
    this.verifiedAdmins.add(chatId);
    this.logger.log(`✅ Admin verified: chatId=${chatId}, phone=${contact.phone_number}`);

    await this.bot.sendMessage(
      chatId,
      `✅ تم التحقق بنجاح!\nأهلاً بك في لوحة تحكم الشاطر أكاديمي 🎉`,
    );

    return this.sendMainMenu(chatId);
  }

  // ─────────────────────────────────────────────
  // القائمة الرئيسية
  // ─────────────────────────────────────────────
  private async sendMainMenu(chatId: number) {
    const opts: TelegramBot.SendMessageOptions = {
      reply_markup: {
        keyboard: [
          [{ text: 'إحصائيات المنصة 📊' }, { text: 'الطلاب 👨‍🎓' }],
          [{ text: 'الكورسات 📚' }, { text: 'المعلمين 👨‍🏫' }],
          [{ text: 'طلبات المعلمين ⏳' }, { text: 'آخر عمليات الدفع 💰' }],
        ],
        resize_keyboard: true,
      },
    };
    await this.bot.sendMessage(
      chatId,
      '👋 أهلاً بك في لوحة التحكم!\nاختر من القائمة أدناه:',
      opts,
    );
  }

  // ─────────────────────────────────────────────
  // معالجة رسائل القائمة
  // ─────────────────────────────────────────────
  private async handleMessage(msg: TelegramBot.Message) {
    const chatId = msg.chat.id;

    // تجاهل رسائل الكونتاكت (بتتعالج في handleContact)
    if (msg.contact) return;
    if (!msg.text || msg.text === '/start') return;

    // لو مش متحقق منه → اطلب تحقق
    if (!this.verifiedAdmins.has(chatId)) {
      return this.handleStart(msg);
    }

    try {
      if (msg.text === 'إحصائيات المنصة 📊') {
        const [usersCount, studentsCount, teachersCount, coursesCount, lessonsCount, activeEnrollments] =
          await Promise.all([
            this.prisma.user.count(),
            this.prisma.user.count({ where: { role: 'STUDENT' } }),
            this.prisma.user.count({ where: { role: 'TEACHER' } }),
            this.prisma.course.count(),
            this.prisma.lesson.count(),
            this.prisma.enrollment.count(),
          ]);

        const stats =
          `📊 إحصائيات المنصة الحالية:\n` +
          `👥 إجمالي المستخدمين: ${usersCount}\n` +
          `👨‍🎓 الطلاب: ${studentsCount}\n` +
          `👨‍🏫 المعلمين: ${teachersCount}\n\n` +
          `📚 إجمالي الكورسات: ${coursesCount}\n` +
          `📖 إجمالي الدروس: ${lessonsCount}\n` +
          `✅ الاشتراكات النشطة: ${activeEnrollments}`;

        await this.bot.sendMessage(chatId, stats);

      } else if (msg.text === 'الطلاب 👨‍🎓') {
        const recentStudents = await this.prisma.user.findMany({
          where: { role: 'STUDENT' },
          orderBy: { createdAt: 'desc' },
          take: 10,
        });
        let text = `👨‍🎓 آخر ${recentStudents.length} طلاب مسجلين:\n\n`;
        if (!recentStudents.length) {
          text = '⚠️ لا يوجد طلاب حتى الآن.';
        } else {
          recentStudents.forEach((st, i) => {
            text += `${i + 1}. ${st.name || 'بدون اسم'} | 📱 ${st.phone || 'لا يوجد رقم'}\n`;
          });
        }
        await this.bot.sendMessage(chatId, text);

      } else if (msg.text === 'الكورسات 📚') {
        const courses = await this.prisma.course.findMany({
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { tenant: true },
        });
        let text = `📚 أحدث ${courses.length} كورسات:\n\n`;
        courses.forEach((c, i) => {
          text += `${i + 1}. ${c.title}\n  بواسطة: ${c.tenant?.name || 'غير محدد'} | السعر: ${c.price}\n\n`;
        });
        await this.bot.sendMessage(chatId, text);

      } else if (msg.text === 'المعلمين 👨‍🏫') {
        const teachers = await this.prisma.user.findMany({
          where: { role: 'TEACHER' },
          include: { tenant: true },
          orderBy: { createdAt: 'desc' },
          take: 10,
        });
        let text = '👨‍🏫 قائمة المعلمين المفعّلين:\n\n';
        if (!teachers.length) {
          text = '⚠️ لا يوجد معلمون مفعّلون حتى الآن.';
        } else {
          teachers.forEach((t, i) => {
            text += `${i + 1}. ${t.name || 'بدون اسم'}\n`;
            text += `   📧 ${t.email}\n`;
            text += `   📱 ${t.phone || 'لا يوجد'}\n`;
            text += `   🏫 ${t.tenant?.name || 'غير مرتبط بأكاديمية'}\n\n`;
          });
        }
        await this.bot.sendMessage(chatId, text);

      } else if (msg.text === 'طلبات المعلمين ⏳') {
        const pendingRequests = await this.prisma.teacherRequest.findMany({
          where: { status: 'PENDING' },
          orderBy: { createdAt: 'desc' },
        });
        if (!pendingRequests.length) {
          return this.bot.sendMessage(chatId, '✅ لا توجد طلبات معلمين قيد الانتظار حالياً.');
        }
        let text = `⏳ طلبات المعلمين الجديدة المنتظرة (${pendingRequests.length}):\n`;
        text += '━━━━━━━━━━━━━━━━━━━━━━\n\n';
        pendingRequests.forEach((r, i) => {
          const grades = Array.isArray(r.grades) ? (r.grades as string[]).join(', ') : String(r.grades);
          const date = new Date(r.createdAt).toLocaleDateString('ar-EG');
          text += `${i + 1}. 👤 ${r.name}\n`;
          text += `   📧 ${r.email}\n`;
          text += `   📱 ${r.phone}\n`;
          text += `   📖 المادة: ${r.subject}\n`;
          text += `   🎓 المراحل: ${grades}\n`;
          text += `   🌐 الدومين: ${r.domain}\n`;
          text += `   📦 الخدمة: ${r.serviceType === 'PLATFORM_WITH_STUDIO' ? 'منصة + استوديو' : 'منصة فقط'}\n`;
          text += `   📅 تاريخ التسجيل: ${date}\n\n`;
        });
        text += '━━━━━━━━━━━━━━━━━━━━━━\n';
        text += '⚠️ لمراجعة وقبول الطلبات، اذهب للوحة التحكم.';
        await this.bot.sendMessage(chatId, text);

      } else if (msg.text === 'آخر عمليات الدفع 💰') {
        const transactions = await this.prisma.walletTransaction.findMany({
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: { user: true },
        });
        if (!transactions.length) {
          return this.bot.sendMessage(chatId, '💰 لا توجد عمليات دفع حتى الآن.');
        }
        let text = `💰 آخر ${transactions.length} عمليات دفع:\n\n`;
        transactions.forEach((t, i) => {
          text += `${i + 1}. ${t.user?.name || '?'} | ${t.amount} جنيه | ${t.status}\n`;
        });
        await this.bot.sendMessage(chatId, text);

      } else {
        await this.bot.sendMessage(chatId, 'يرجى اختيار أمر من القائمة. 👆');
      }

    } catch (e) {
      this.logger.error('Error in Admin Bot handleMessage', e);
      try {
        await this.bot.sendMessage(
          chatId,
          '⚠️ حدث خطأ أثناء جلب البيانات. الرجاء المحاولة مرة أخرى.',
        );
      } catch (err) {}
    }
  }

  // ─────────────────────────────────────────────
  // تطبيع رقم الهاتف للمقارنة
  // ─────────────────────────────────────────────
  private normalizePhone(phone: string): string {
    // 1. شيل كل حاجة غير أرقام
    const digits = phone.replace(/\D/g, '');
    // 2. خد آخر 9 أرقام فقط (الجزء المشترك بين كل الصيغ)
    //    مثلاً: +201228495250 أو 01228495250 أو 201228495250 → كلها ينتهوا بـ 228495250
    return digits.slice(-9);
  }
}
