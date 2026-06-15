import { Injectable, Logger } from '@nestjs/common';
import { Twilio } from 'twilio';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private readonly client: Twilio | null = null;
  private readonly fromNumber: string;

  constructor() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const apiKeySid = process.env.TWILIO_API_KEY_SID;
    const apiKeySecret = process.env.TWILIO_API_KEY_SECRET;
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER || '';

    if (!accountSid || !apiKeySid || !apiKeySecret || !this.fromNumber) {
      this.logger.warn(
        '⚠️ Twilio credentials not configured. SMS will be logged only.\n' +
        '   Set: TWILIO_ACCOUNT_SID, TWILIO_API_KEY_SID, TWILIO_API_KEY_SECRET, TWILIO_PHONE_NUMBER',
      );
      return;
    }

    try {
      this.client = require('twilio')(apiKeySid, apiKeySecret, { accountSid });
      this.logger.log('✅ Twilio SMS Service initialized with API Key');
    } catch (e) {
      this.logger.error('❌ Failed to initialize Twilio client', e);
    }
  }

  // ══════════════════════════════════════════════════════════
  // إرسال SMS لرقم ولي الأمر
  // ══════════════════════════════════════════════════════════
  async sendSms(to: string, message: string): Promise<boolean> {
    // تطبيع الرقم للصيغة الدولية (+20...)
    const normalizedTo = this.normalizeEgyptianPhone(to);

    if (!this.client) {
      // وضع التطوير: طباعة بدلاً من الإرسال
      this.logger.log(`[SMS - DEV MODE] To: ${normalizedTo}\nMessage: ${message}`);
      return true;
    }

    try {
      const result = await this.client.messages.create({
        from: this.fromNumber,
        to: normalizedTo,
        body: message,
      });

      this.logger.log(`✅ SMS sent → ${normalizedTo} | SID: ${result.sid}`);
      return true;
    } catch (err) {
      this.logger.error(`❌ SMS failed to ${normalizedTo}: ${err.message}`);
      return false;
    }
  }

  // ══════════════════════════════════════════════════════════
  // تحويل الرقم المصري للصيغة الدولية
  // ══════════════════════════════════════════════════════════
  private normalizeEgyptianPhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (digits.startsWith('20')) return `+${digits}`;
    if (digits.startsWith('0')) return `+20${digits.slice(1)}`;
    return `+20${digits}`;
  }
}
