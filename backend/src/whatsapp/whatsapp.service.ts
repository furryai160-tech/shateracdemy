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
      webVersionCache: {
        type: 'remote',
        remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2412.54.html',
      },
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
          '--window-size=1280,800',
          '--ignore-certificate-errors',
          '--ignore-ssl-errors',
        ],
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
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
  // ─────────────────────────────────────────────────────────
  // تنسيق رقم الهاتف للواتساب
  // ─────────────────────────────────────────────────────────
  formatPhoneNumber(phoneNumber: string): string {
    let clean = (phoneNumber || '').replace(/\D/g, '');
    if (!clean) return '';

    // أرقام مصرية تبدأ بـ 01 (11 رقم)
    if (clean.length === 11 && clean.startsWith('01')) {
      return '2' + clean;
    }
    // أرقام مصرية بدون الصفر (10 أرقام)
    if (clean.length === 10 && (clean.startsWith('10') || clean.startsWith('11') || clean.startsWith('12') || clean.startsWith('15'))) {
      return '20' + clean;
    }
    // أرقام مصرية بكود الدولة مسبقاً (12 رقم)
    if (clean.length === 12 && clean.startsWith('201')) {
      return clean;
    }
    // أرقام سودانية (10 أرقام تبدأ بـ 09 أو 01)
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
    if (!this.isReady) {
      this.logger.warn(`⚠️ WhatsApp not ready, cannot send to ${phoneNumber}`);
      return false;
    }

    const formattedNumber = this.formatPhoneNumber(phoneNumber);
    if (!formattedNumber) {
      this.logger.warn(`⚠️ Invalid phone number format: ${phoneNumber}`);
      return false;
    }

    const chatId = `${formattedNumber}@c.us`;

    try {
      await this.client.sendMessage(chatId, message);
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
  // إرسال رسالة ترحيب (طلاب / معلمين)
  // ─────────────────────────────────────────────────────────
  async sendWelcomeMessage(params: {
    phone: string;
    name: string;
    role: 'STUDENT' | 'TEACHER' | string;
    subdomain?: string;
    platformUrl?: string;
  }): Promise<boolean> {
    const { phone, name, role, subdomain, platformUrl } = params;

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
