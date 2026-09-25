import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  WASocket,
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import pino from 'pino';
import * as QRCode from 'qrcode';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class WhatsappService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WhatsappService.name);
  private sock: WASocket | null = null;
  private isReady = false;
  private lastQR: string | null = null;
  private retryCount = 0;
  private isDestroyed = false;
  private reconnectTimer: NodeJS.Timeout | null = null;

  // مسار حفظ جلسة الواتساب - متوافق مع Docker Volume للحفاظ على الجلسة دائماً
  private readonly AUTH_DATA_PATH =
    process.env.WHATSAPP_AUTH_PATH ||
    (process.platform === 'win32' ? './.wwebjs_auth' : '/app/.wwebjs_auth');

  async onModuleInit() {
    this.logger.log('🔄 Initializing WhatsApp Baileys service (permanent session mode)...');
    this.initClient().catch((err) => {
      this.logger.error(`❌ WhatsApp Baileys init error: ${err?.message ?? err}`);
    });
  }

  async onModuleDestroy() {
    this.isDestroyed = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.sock) {
      try {
        this.sock.end(undefined);
      } catch {}
    }
  }

  // ─────────────────────────────────────────────────────────
  // إعادة الاتصال التلقائي بذكاء للحفاظ على الجلسة للأبد
  // ─────────────────────────────────────────────────────────
  private scheduleReconnect() {
    if (this.isDestroyed) return;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);

    const delay = Math.min(3000 * Math.pow(1.5, this.retryCount), 60_000);
    this.retryCount++;
    this.logger.warn(`🔁 Reconnecting WhatsApp in ${Math.round(delay / 1000)}s (attempt ${this.retryCount})...`);

    this.reconnectTimer = setTimeout(async () => {
      await this.initClient();
    }, delay);
  }

  // ─────────────────────────────────────────────────────────
  // تشغيل وتهيئة عميل Baileys (بدون متصفح وبدون استهلاك موارد)
  // ─────────────────────────────────────────────────────────
  private async initClient() {
    if (this.isDestroyed) return;

    try {
      const sessionDir = path.resolve(this.AUTH_DATA_PATH);
      if (!fs.existsSync(sessionDir)) {
        fs.mkdirSync(sessionDir, { recursive: true });
      }

      const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

      let version: [number, number, number] = [2, 3000, 1015901307];
      try {
        const vResult = await fetchLatestBaileysVersion();
        if (vResult?.version) version = vResult.version as [number, number, number];
      } catch (vErr) {
        this.logger.debug(`Could not fetch latest Baileys version, using default: ${vErr?.message}`);
      }

      this.sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        browser: ['Ubuntu', 'Chrome', '22.0.0.0'],
        syncFullHistory: false,
        connectTimeoutMs: 90_000,
        defaultQueryTimeoutMs: 90_000,
        keepAliveIntervalMs: 10_000,
        emitOwnEvents: false,
        markOnlineOnConnect: false,
        retryRequestDelayMs: 2000,
        qrTimeout: 60_000,
      });

      // حفظ الرموز والتوكنات تلقائياً عند أي تحديث لتبقى الجلسة للأبد
      this.sock.ev.on('creds.update', saveCreds);

      // مراقبة حالة الاتصال
      this.sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
          this.lastQR = qr;
          this.isReady = false;
          this.logger.log('📱 WhatsApp QR Code ready for scan at /whatsapp/qr');
        }

        if (connection === 'open') {
          this.isReady = true;
          this.lastQR = null;
          this.retryCount = 0;
          this.logger.log('✅ WhatsApp (Baileys) connected and permanently authenticated! 🚀');
        } else if (connection === 'close') {
          this.isReady = false;
          const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode;
          const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

          this.logger.warn(`⚠️ WhatsApp disconnected (status ${statusCode}). Should reconnect: ${shouldReconnect}`);

          if (shouldReconnect) {
            this.scheduleReconnect();
          } else {
            this.logger.warn('❌ WhatsApp logged out from phone. Cleaning session for new scan...');
            await this.resetSession();
          }
        }
      });
    } catch (err: any) {
      this.logger.error(`❌ Failed to initialize Baileys client: ${err?.message || err}`);
      this.scheduleReconnect();
    }
  }

  // ─────────────────────────────────────────────────────────
  // إعادة تهيئة الجلسة ومسحها لتوليد QR جديد عند الحاجة
  // ─────────────────────────────────────────────────────────
  async resetSession(): Promise<{ success: boolean; message: string }> {
    try {
      this.logger.warn('🔄 Resetting WhatsApp session...');
      this.isReady = false;
      this.lastQR = null;
      this.retryCount = 0;
      if (this.reconnectTimer) clearTimeout(this.reconnectTimer);

      if (this.sock) {
        try {
          this.sock.end(undefined);
          this.sock = null;
        } catch {}
      }

      const sessionDir = path.resolve(this.AUTH_DATA_PATH);
      if (fs.existsSync(sessionDir)) {
        fs.rmSync(sessionDir, { recursive: true, force: true });
        this.logger.log(`🗑️ Deleted session folder: ${sessionDir}`);
      }

      await this.initClient();
      return { success: true, message: '✅ تم مسح الجلسة القديمة - انتظر ظهور QR جديد خلال ثوانٍ' };
    } catch (err: any) {
      this.logger.error(`❌ Reset failed: ${err.message}`);
      return { success: false, message: `❌ فشل الـ reset: ${err.message}` };
    }
  }

  // ─────────────────────────────────────────────────────────
  // عرض الـ QR كصورة PNG لعمل Scan
  // ─────────────────────────────────────────────────────────
  async getQRCodeImage(): Promise<{ status: string; qrImage?: string; message: string }> {
    if (this.isReady) {
      return { status: 'connected', message: '✅ WhatsApp is already connected and ready!' };
    }

    if (this.lastQR) {
      const qrImage = await QRCode.toDataURL(this.lastQR, { 
        width: 400,
        margin: 2,
        errorCorrectionLevel: 'M',
      });
      return {
        status: 'qr_available',
        qrImage,
        message: 'Scan this QR with WhatsApp on your phone',
      };
    }

    return {
      status: 'initializing',
      message: '⏳ WhatsApp is generating QR Code... refresh in 3 seconds',
    };
  }

  // ─────────────────────────────────────────────────────────
  // تنسيق رقم الهاتف للواتساب
  // ─────────────────────────────────────────────────────────
  formatPhoneNumber(phoneNumber: string): string {
    let clean = (phoneNumber || '').replace(/\D/g, '');
    if (!clean) return '';

    // أرقام مصرية تبدأ بـ 01 (11 رقم) -> 201xxxxxxxxx
    if (clean.length === 11 && clean.startsWith('01')) {
      return '2' + clean;
    }
    // أرقام مصرية بدون الصفر (10 أرقام) -> 201xxxxxxxxx
    if (clean.length === 10 && (clean.startsWith('10') || clean.startsWith('11') || clean.startsWith('12') || clean.startsWith('15'))) {
      return '20' + clean;
    }
    // أرقام مصرية بكود الدولة مسبقاً (12 رقم)
    if (clean.length === 12 && clean.startsWith('201')) {
      return clean;
    }
    // أرقام سودانية (10 أرقام تبدأ بـ 09 أو 01) -> 249xxxxxxxxx
    if (clean.length === 10 && (clean.startsWith('09') || clean.startsWith('01'))) {
      return '249' + clean.slice(1);
    }
    if (clean.startsWith('00')) {
      clean = clean.slice(2);
    }
    return clean;
  }

  // ─────────────────────────────────────────────────────────
  // إرسال رسالة واتساب
  // ─────────────────────────────────────────────────────────
  async sendMessage(phoneNumber: string, message: string): Promise<boolean> {
    if (!this.isReady || !this.sock) {
      this.logger.warn(`⚠️ WhatsApp not ready, cannot send to ${phoneNumber}`);
      return false;
    }

    const formattedNumber = this.formatPhoneNumber(phoneNumber);
    if (!formattedNumber) {
      this.logger.warn(`⚠️ Invalid phone number format: ${phoneNumber}`);
      return false;
    }

    const jid = `${formattedNumber}@s.whatsapp.net`;

    try {
      await this.sock.sendMessage(jid, { text: message });
      this.logger.log(`✅ WhatsApp message sent to ${formattedNumber}`);
      return true;
    } catch (error: any) {
      this.logger.error(`❌ Failed to send WhatsApp to ${formattedNumber}: ${error?.message || error}`);
      return false;
    }
  }

  async sendMessageToParent(phoneNumber: string, message: string): Promise<boolean> {
    return this.sendMessage(phoneNumber, message);
  }

  // ─────────────────────────────────────────────────────────
  // إشعار نتيجة الامتحان
  // ─────────────────────────────────────────────────────────
  async notifyExamResult(params: {
    parentPhone: string;
    studentName: string;
    teacherName: string;
    courseName: string;
    examName: string;
    score: number;
    totalScore: number;
  }): Promise<void> {
    const { parentPhone, studentName, teacherName, courseName, examName, score, totalScore } = params;
    const percentage = Math.round((score / totalScore) * 100);
    const status = percentage >= 50 ? '✅ ناجح' : '❌ راسب';

    const message =
      `🎓 *أكاديمية الشاطر - نتيجة امتحان*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `ولي الأمر الكريم،\n` +
      `نود إعلامكم بنتيجة الطالب/ة: *${studentName}*\n\n` +
      `👨‍🏫 *المدرس:* ${teacherName}\n` +
      `📚 *الكورس:* ${courseName}\n` +
      `📝 *الامتحان:* ${examName}\n` +
      `📊 *الدرجة:* ${score} من ${totalScore} (${percentage}%)\n` +
      `النتيجة: ${status}\n\n` +
      `نسعد دائماً بمتابعتكم لمستوى أبنائكم! 🌟`;

    await this.sendMessage(parentPhone, message);
  }

  // ─────────────────────────────────────────────────────────
  // إشعار تأخر عن محاضرة
  // ─────────────────────────────────────────────────────────
  async notifyLateLesson(params: {
    parentPhone: string;
    studentName: string;
    teacherName: string;
    courseName: string;
    pendingLessons: number;
  }): Promise<void> {
    const { parentPhone, studentName, teacherName, courseName, pendingLessons } = params;

    const message =
      `⚠️ *أكاديمية الشاطر - إشعار متابعة*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `ولي الأمر الكريم،\n` +
      `نود إعلامكم بأن الطالب/ة: *${studentName}*\n` +
      `متأخر/ة عن سماع المحاضرات:\n\n` +
      `👨‍🏫 *المدرس:* ${teacherName}\n` +
      `📚 *الكورس:* ${courseName}\n` +
      `📋 *عدد المحاضرات المتأخرة:* ${pendingLessons} محاضرة\n\n` +
      `برجاء متابعة الطالب والتأكد من إتمام المحاضرات.\n` +
      `شكراً لتعاونكم! 🙏`;

    await this.sendMessage(parentPhone, message);
  }

  // ─────────────────────────────────────────────────────────
  // إرسال رسالة ترحيب (طلاب / معلمين) - بدون روابط منصة
  // ─────────────────────────────────────────────────────────
  async sendWelcomeMessage(params: {
    phone: string;
    name: string;
    role: 'STUDENT' | 'TEACHER' | string;
    subdomain?: string;
    platformUrl?: string;
  }): Promise<boolean> {
    const { phone, name, role } = params;

    let message = '';
    if (role === 'TEACHER') {
      message =
        `🎉 *أهلاً بك في أكاديمية الشاطر!*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `أهلاً وسهلاً بك أستاذ/ة *${name}* ضمن نخبة معلمي المنصة 🌟\n\n` +
        `تم قبول طلبك وتفعيل حسابك التعليمي بنجاح! 🎓✨\n\n` +
        `✅ *حسابك مفعل وجاهز الآن:*\n` +
        `• تم تفعيل حسابك كمعلم ويمكنك الآن تسجيل الدخول مباشرة.\n` +
        `• يمكنك إضافة دوراتك ومحاضراتك وإدارة طلابك بكل سهولة.\n` +
        `• الاستفادة من نظام الحضور بالباركود (QR Code) وكافة ميزات المنصة.\n\n` +
        `📞 لأي استفسار أو دعم فني، نحن دائماً في خدمتك.\n` +
        `نتمنى لك تجربة تعليمية متميزة ومليئة بالنجاح والتألق! 🚀`;
    } else {
      message =
        `🎉 *أهلاً بك في أكاديمية الشاطر!*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `مرحباً بك *${name}* في منصتنا التعليمية 🌟\n\n` +
        `نحن سعداء جداً بانضمامك إلينا، ونتمنى لك رحلة تعليمية ممتعة ومليئة بالنجاح والتفوق.\n` +
        `تم تفعيل حسابك بنجاح، ويمكنك الآن الدخول واستكشاف الكورسات والمحاضرات.\n\n` +
        `لا تتردد في التواصل معنا إذا احتجت لأي مساعدة. بالتوفيق! 📚✨`;
    }

    return this.sendMessage(phone, message);
  }
}
