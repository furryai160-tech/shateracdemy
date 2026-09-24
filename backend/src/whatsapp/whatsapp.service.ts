import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Client, LocalAuth } from 'whatsapp-web.js';
import * as qrcode from 'qrcode-terminal';
import * as fs from 'fs';
import * as path from 'path';
import * as QRCode from 'qrcode';

@Injectable()
export class WhatsappService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WhatsappService.name);
  private client: Client;
  private isReady = false;
  private lastQR: string | null = null;
  private retryCount = 0;
  private readonly MAX_RETRIES = 15;
  private isDestroyed = false;
  private reconnectTimer: NodeJS.Timeout | null = null;

  // ─── مسار الجلسة: يُقرأ من env أو يُستخدم الـ Docker Volume path ───
  private readonly AUTH_DATA_PATH =
    process.env.WHATSAPP_AUTH_PATH ||
    (process.platform === 'win32' ? './.wwebjs_auth' : '/app/.wwebjs_auth');

  // ─────────────────────────────────────────────────────────
  // Lifecycle Hooks
  // ─────────────────────────────────────────────────────────
  async onModuleInit() {
    this.logger.log('🔄 Initializing WhatsApp client (non-blocking)...');
    // Fire-and-forget: WhatsApp failures must NOT crash the entire server
    this.initClient().catch((err) => {
      this.logger.error(`❌ WhatsApp init failed silently: ${err?.message ?? err}`);
    });
  }

  async onModuleDestroy() {
    this.isDestroyed = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.client) {
      await this.client.destroy().catch(() => {});
    }
  }

  // ─────────────────────────────────────────────────────────
  // Chrome Path Detection
  // ─────────────────────────────────────────────────────────
  private getChromePath(): string {
    const candidates = [
      process.env.PUPPETEER_EXECUTABLE_PATH,
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/google-chrome',
    ].filter(Boolean) as string[];

    for (const p of candidates) {
      try { require('fs').accessSync(p); return p; } catch {}
    }

    if (process.platform === 'win32') {
      return 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
    }
    return '/usr/bin/chromium';
  }

  // ─────────────────────────────────────────────────────────
  // Reconnect with Exponential Backoff
  // ─────────────────────────────────────────────────────────
  private scheduleReconnect() {
    if (this.isDestroyed) return;
    if (this.retryCount >= this.MAX_RETRIES) {
      this.logger.error(`❌ Max retries (${this.MAX_RETRIES}) reached. Will retry in 5 minutes.`);
      this.retryCount = 0;
      this.reconnectTimer = setTimeout(() => this.initClient(), 5 * 60 * 1000);
      return;
    }

    // Exponential backoff: 5s, 10s, 20s, 40s... max 120s
    const delay = Math.min(5000 * Math.pow(2, this.retryCount), 120_000);
    this.retryCount++;
    this.logger.warn(`🔁 Reconnecting in ${delay / 1000}s (attempt ${this.retryCount}/${this.MAX_RETRIES})...`);

    this.reconnectTimer = setTimeout(async () => {
      try {
        if (this.client) {
          await this.client.destroy().catch(() => {});
        }
      } finally {
        await this.initClient();
      }
    }, delay);
  }

  // ─────────────────────────────────────────────────────────
  // Clean Stale Chromium Locks
  // ─────────────────────────────────────────────────────────
  private cleanChromiumLocks(dir: string) {
    try {
      if (!fs.existsSync(dir)) return;
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          this.cleanChromiumLocks(fullPath);
        } else if (entry.name.startsWith('Singleton') || entry.name.includes('lockfile') || entry.name === 'SingletonLock') {
          try {
            fs.unlinkSync(fullPath);
            this.logger.log(`🧹 Removed stale Chromium lock: ${entry.name}`);
          } catch {}
        }
      }
    } catch (e) {
      this.logger.debug(`Could not clean locks: ${e.message}`);
    }
  }

  // ─────────────────────────────────────────────────────────
  // Initialize WhatsApp Client
  // ─────────────────────────────────────────────────────────
  private async initClient() {
    if (this.isDestroyed) return;

    // Clean stale singleton locks from previous container runs
    this.cleanChromiumLocks(this.AUTH_DATA_PATH);

    this.client = new Client({
      authStrategy: new LocalAuth({
        dataPath: this.AUTH_DATA_PATH,  // ← الجلسة محفوظة في Docker Volume
      }),
      puppeteer: {
        executablePath: this.getChromePath(),
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
          '--disable-extensions',
          '--disable-background-networking',
          '--disable-default-apps',
          '--disable-sync',
          '--no-first-run',
          '--no-zygote',
          '--window-size=1280,800',
          '--ignore-certificate-errors',
          '--ignore-ssl-errors',
        ],
      },
    });

    this.client.on('qr', (qr) => {
      this.lastQR = qr;
      this.retryCount = 0;
      this.logger.log('📱 QR Code generated - visit /whatsapp/qr to scan');
      qrcode.generate(qr, { small: true });
    });

    this.client.on('authenticated', () => {
      this.lastQR = null;
      this.retryCount = 0;
      this.logger.log('✅ WhatsApp authenticated!');
    });

    this.client.on('ready', () => {
      this.isReady = true;
      this.lastQR = null;
      this.retryCount = 0;
      this.logger.log('✅ WhatsApp ready to send messages!');
    });

    this.client.on('auth_failure', (msg) => {
      this.isReady = false;
      this.logger.error(`❌ WhatsApp auth failed: ${msg} - need new QR scan`);
      this.scheduleReconnect();
    });

    this.client.on('disconnected', (reason) => {
      this.isReady = false;
      this.logger.warn(`⚠️ WhatsApp disconnected (${reason}) - reconnecting...`);
      this.scheduleReconnect();
    });

    try {
      await this.client.initialize();
    } catch (e) {
      this.logger.error(`❌ Failed to init WhatsApp: ${e?.message ?? e}`);
      // Don't crash — schedule reconnect silently
      this.scheduleReconnect();
    }
  }

  // ─────────────────────────────────────────────────────────
  // إعادة تهيئة الجلسة (مسح الـ session القديمة وتوليد QR جديد)
  // ─────────────────────────────────────────────────────────
  async resetSession(): Promise<{ success: boolean; message: string }> {
    try {
      this.logger.warn('🔄 Resetting WhatsApp session...');
      this.isReady = false;
      this.lastQR = null;
      this.retryCount = 0;
      if (this.reconnectTimer) clearTimeout(this.reconnectTimer);

      // Destroy current client
      if (this.client) {
        await this.client.destroy().catch(() => {});
      }

      // Delete auth folder to force fresh QR
      const sessionPath = path.resolve(this.AUTH_DATA_PATH);
      if (fs.existsSync(sessionPath)) {
        fs.rmSync(sessionPath, { recursive: true, force: true });
        this.logger.log(`🗑️ Deleted session folder: ${sessionPath}`);
      }

      // Reinitialize (will generate new QR)
      await this.initClient();

      return { success: true, message: '✅ تم مسح الجلسة القديمة - انتظر ظهور QR جديد خلال 15 ثانية' };
    } catch (err) {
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
      const qrImage = await QRCode.toDataURL(this.lastQR, { width: 300 });
      return {
        status: 'qr_available',
        qrImage,
        message: 'Scan this QR with WhatsApp on your phone',
      };
    }

    return {
      status: 'initializing',
      message: `⏳ WhatsApp is initializing... (attempt ${this.retryCount}/${this.MAX_RETRIES}) - refresh in 10 seconds`,
    };
  }

  // ─────────────────────────────────────────────────────────
  // إرسال رسالة
  // ─────────────────────────────────────────────────────────
  async sendMessageToParent(phoneNumber: string, message: string): Promise<boolean> {
    if (!this.isReady) {
      this.logger.warn(`⚠️ WhatsApp not ready, cannot send to ${phoneNumber}`);
      return false;
    }

    const cleanNumber = phoneNumber.replace(/\D/g, '');
    let formattedNumber = cleanNumber;
    if (cleanNumber.length === 11 && cleanNumber.startsWith('01')) {
      formattedNumber = '2' + cleanNumber;
    } else if (cleanNumber.length === 10 && (cleanNumber.startsWith('09') || cleanNumber.startsWith('01'))) {
      formattedNumber = '249' + cleanNumber.substring(1);
    } else if (cleanNumber.length === 9 && (cleanNumber.startsWith('9') || cleanNumber.startsWith('1'))) {
      formattedNumber = '249' + cleanNumber;
    }

    const chatId = `${formattedNumber}@c.us`;

    try {
      await this.client.sendMessage(chatId, message);
      this.logger.log(`✅ Message sent to ${formattedNumber}`);
      return true;
    } catch (error) {
      this.logger.error(`❌ Failed to send to ${formattedNumber}: ${error.message}`);
      return false;
    }
  }

  // ─────────────────────────────────────────────────────────
  // إرسال رسالة ترحيب وقبول للمعلم وتفعيل منصته التعليمية
  // ─────────────────────────────────────────────────────────
  async sendTeacherWelcomeMessage(params: {
    phone: string;
    name: string;
    subdomain: string;
    governorate?: string;
    email?: string;
    subject?: string;
  }): Promise<boolean> {
    const { phone, name, subdomain, governorate, email, subject } = params;
    const cleanDomain = (subdomain || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
    const platformUrl = `https://${cleanDomain}.alshateracademy.com`;

    const message =
      `🎉 *أهلاً بك في أكاديمية الشاطر!*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `أهلاً وسهلاً بك أستاذ/ة *${name}* 🌟\n` +
      `يسعدنا إبلاغك بأنه تم قبولك وتفعيل منصتك التعليمية بنجاح! 🚀\n\n` +
      (governorate ? `📍 *المحافظة:* ${governorate}\n` : '') +
      (subject ? `📚 *المادة:* ${subject}\n` : '') +
      `🔗 *رابط منصتك التعليمية:* \n${platformUrl}\n\n` +
      `👤 *بيانات الدخول:* \n` +
      (email ? `• البريد الإلكتروني: ${email}\n` : '') +
      `• كلمة المرور: (التي قمت بتعيينها أثناء التسجيل)\n\n` +
      `تم إطلاق منصتك وهي جاهزة تماماً للعمل الآن، يمكنك تسجيل الدخول والبدء في رفع الكورسات والمحاضرات.\n\n` +
      `نتمنى لك مسيرة تعليمية ملهمة وموفقة مع طلابك! ✨\n` +
      `لأي استفسارات أو دعم فني، نحن دائماً هنا في خدمتك. 👨‍💻`;

    return this.sendMessageToParent(phone, message);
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

    await this.sendMessageToParent(parentPhone, message);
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

    await this.sendMessageToParent(parentPhone, message);
  }

  // ─────────────────────────────────────────────────────────
  // إرسال رسالة ترحيب (طلاب / معلمين)
  // ─────────────────────────────────────────────────────────
  async sendWelcomeMessage(params: {
    phone: string;
    name: string;
    role: 'STUDENT' | 'TEACHER' | string;
  }): Promise<boolean> {
    const { phone, name, role } = params;

    let message = '';
    if (role === 'TEACHER') {
      message =
        `🎉 *أهلاً بك في أكاديمية الشاطر!*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `أهلاً بك أستاذ/ة *${name}* ضمن فريق عمل الأكاديمية 🌟\n\n` +
        `نحن سعداء جداً بانضمامك إلينا، ونتمنى لك مسيرة مهنية موفقة ومثمرة.\n` +
        `تم إنشاء حسابك بنجاح، ويمكنك الآن الدخول لمنصتك التعليمية والبدء في إضافة الكورسات والتواصل مع طلابك.\n\n` +
        `لأي استفسارات أو دعم فني، نحن دائماً هنا في خدمتك. 👨‍💻👩‍💻`;
    } else {
      message =
        `🎉 *أهلاً بك في أكاديمية الشاطر!*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `مرحباً بك *${name}* في منصتنا التعليمية 🌟\n\n` +
        `نحن سعداء جداً بانضمامك إلينا، ونتمنى لك رحلة تعليمية ممتعة ومليئة بالنجاح والتفوق.\n` +
        `تم تفعيل حسابك بنجاح، ويمكنك الآن الدخول واستكشاف الكورسات والمحاضرات.\n\n` +
        `لا تتردد في التواصل معنا إذا احتجت لأي مساعدة. بالتوفيق! 📚✨`;
    }

    return this.sendMessageToParent(phone, message);
  }
}
