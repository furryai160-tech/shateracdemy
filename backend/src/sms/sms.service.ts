import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  // TextBee Config (Android Gateway - Primary)
  private readonly textBeeApiKey = process.env.TEXTBEE_API_KEY || '';
  private readonly textBeeDeviceId = process.env.TEXTBEE_DEVICE_ID || '';

  // SMS Misr Config (Fallback 1)
  private readonly smsMisrUsername = process.env.SMSMISR_USERNAME || 'furryai160@gmail.com';
  private readonly smsMisrPassword = process.env.SMSMISR_PASSWORD || '4843d25970f924a7587606a55973681196fe7e330d521832e9e315d1ffeb588e';
  private readonly smsMisrApiKey = process.env.SMSMISR_API_KEY || '7cb04e0f-2768-49a9-9bac-be9a7d1c820c';
  private readonly smsMisrSender = process.env.SMSMISR_SENDER || 'SMS Misr';
  private readonly smsMisrEnv = process.env.SMSMISR_ENVIRONMENT || '1'; // 1 = Live, 2 = Test

  // Twilio Config (Fallback 2)
  private twilioClient: any = null;
  private twilioFrom: string = '';

  constructor() {
    this.initTwilio();
    if (this.textBeeApiKey) {
      this.logger.log('✅ SmsService initialized with TextBee Android Gateway (Primary)');
    } else {
      this.logger.log('✅ SmsService initialized with SMS Misr credentials');
    }
  }

  private initTwilio() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const apiKeySid = process.env.TWILIO_API_KEY_SID || process.env.TWILIO_AUTH_TOKEN;
    const apiKeySecret = process.env.TWILIO_API_KEY_SECRET;
    this.twilioFrom = process.env.TWILIO_PHONE_NUMBER || '';

    if (accountSid && apiKeySid) {
      try {
        if (apiKeySecret) {
          this.twilioClient = require('twilio')(apiKeySid, apiKeySecret, { accountSid });
        } else {
          this.twilioClient = require('twilio')(accountSid, apiKeySid);
        }
        this.logger.log('✅ Twilio backup client initialized');
      } catch (e) {
        this.logger.warn('Twilio initialization skipped: ' + e.message);
      }
    }
  }

  /**
   * إرسال رسالة SMS لأي رقم هاتف
   */
  async sendSms(to: string, message: string): Promise<boolean> {
    if (!to || !message) {
      this.logger.warn('sendSms called without recipient or message');
      return false;
    }

    const cleanPhone = this.formatEgyptianPhone(to);

    // 1. تجربة الإرسال عبر TextBee (موبايل الأندرويد والشريحة المجانية) كخيار أساسي
    if (this.textBeeApiKey) {
      const success = await this.sendViaTextBee(cleanPhone, message);
      if (success) return true;
      this.logger.warn(`⚠️ TextBee gateway failed, attempting fallbacks for ${cleanPhone}...`);
    }

    // 2. تجربة الإرسال عبر SMS Misr كبديل أول
    if (this.smsMisrUsername && (this.smsMisrPassword || this.smsMisrApiKey)) {
      const success = await this.sendViaSmsMisr(cleanPhone, message);
      if (success) return true;
    }

    // 3. تجربة Twilio كبديل ثانٍ
    if (this.twilioClient && this.twilioFrom) {
      const success = await this.sendViaTwilio(cleanPhone, message);
      if (success) return true;
    }

    // 4. وضع التطوير / السجل
    this.logger.log(`📱 [SMS LOG - DEV MODE] To: ${cleanPhone} | Message: ${message}`);
    return true;
  }

  /**
   * إرسال عبر بوابة TextBee (موبايل الأندرويد)
   */
  private async sendViaTextBee(phone: string, message: string): Promise<boolean> {
    try {
      this.logger.log(`📱 Sending SMS via TextBee Android Gateway to: +${phone}`);

      const url = 'https://api.textbee.dev/api/v1/gateway/send-sms';
      const payload: any = {
        recipients: [`+${phone}`],
        message: message,
      };

      if (this.textBeeDeviceId) {
        payload.deviceId = this.textBeeDeviceId;
      }

      const response = await axios.post(url, payload, {
        headers: {
          'x-api-key': this.textBeeApiKey,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      });

      if (response.status >= 200 && response.status < 300) {
        this.logger.log(`✅ SMS queued/sent successfully via TextBee to +${phone}`);
        return true;
      }

      this.logger.warn(`⚠️ TextBee responded with status: ${response.status}`);
      return false;
    } catch (error: any) {
      this.logger.error(`❌ TextBee error: ${error?.response?.data?.message || error?.response?.data || error?.message}`);
      return false;
    }
  }

  /**
   * إرسال عبر بوابة SMS Misr الرسمية
   */
  private async sendViaSmsMisr(phone: string, message: string): Promise<boolean> {
    try {
      this.logger.log(`🚀 Sending SMS via SMS Misr to: ${phone}`);

      // SMS Misr API endpoint
      const url = 'https://smsmisr.com/api/SMS/';
      const querystring = require('querystring');
      
      const payload = {
        environment: this.smsMisrEnv || '2',
        username: this.smsMisrUsername,
        password: this.smsMisrPassword,
        sender: this.smsMisrSender,
        mobile: phone,
        message: message,
        language: '2', // 2 = Arabic
      };

      const response = await axios.post(url, querystring.stringify(payload), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        timeout: 10000,
      });

      const data = response.data;
      this.logger.log(`📡 SMS Misr Response: ${JSON.stringify(data)}`);

      // SMS Misr Response Code Check:
      // 1901 = Success Message Submitted
      const code = String(data?.code || data?.status || data);
      if (code === '1901' || data?.code === 1901 || code.includes('1901')) {
        this.logger.log(`✅ SMS successfully delivered to ${phone} via SMS Misr | SMSID: ${data?.SMSID || 'N/A'}`);
        return true;
      }

      this.logger.warn(`⚠️ SMS Misr returned status code: ${code}`);
      return false;
    } catch (error: any) {
      this.logger.error(`❌ SMS Misr error: ${error?.response?.data || error?.message}`);
      return false;
    }
  }

  /**
   * إرسال عبر Twilio كخيار بديل
   */
  private async sendViaTwilio(phone: string, message: string): Promise<boolean> {
    try {
      const internationalPhone = `+${phone}`;
      const result = await this.twilioClient.messages.create({
        from: this.twilioFrom,
        to: internationalPhone,
        body: message,
      });
      this.logger.log(`✅ Twilio SMS sent: ${result.sid}`);
      return true;
    } catch (err: any) {
      this.logger.error(`❌ Twilio SMS failed: ${err.message}`);
      return false;
    }
  }

  // ══════════════════════════════════════════════════════════
  // رسائل المعلمين الخاصة بالأكاديمية
  // ══════════════════════════════════════════════════════════

  /**
   * عند تقديم المعلم طلب تسجيل جديد
   */
  async sendTeacherRegistrationReceived(phone: string, teacherName: string): Promise<boolean> {
    const name = teacherName || 'المعلم الفاضل';
    const message = `أهلاً بك أ/ ${name}، تم استلام طلب إنشاء منصتك على أكاديمية الشاطر بنجاح وجاري مراجعته من الإدارة.`;
    return this.sendSms(phone, message);
  }

  /**
   * عند موافقة الإدارة وتفعيل منصة المعلم
   */
  async sendTeacherApproved(phone: string, teacherName: string, domain: string): Promise<boolean> {
    const name = teacherName || 'المعلم الفاضل';
    const cleanDomain = domain.toLowerCase().replace(/[^a-z0-9-]/g, '');
    const platformUrl = `https://${cleanDomain}.alshateracademy.com`;
    const message = `ألف مبروك أ/ ${name}! تمت الموافقة على طلبك وتفعيل منصتك التعليمية بنجاح 🎓. رابط منصتك: ${platformUrl}`;
    return this.sendSms(phone, message);
  }

  /**
   * عند رفض الطلب أو طلب تعديل بيانات
   */
  async sendTeacherRejected(phone: string, teacherName: string, reason?: string): Promise<boolean> {
    const name = teacherName || 'المعلم الفاضل';
    const reasonText = reason ? `السبب: ${reason}` : 'يرجى مراجعة الإدارة واستكمال البيانات المطلوبة';
    const message = `أ/ ${name}، بخصوص طلب انضمامك لأكاديمية الشاطر: ${reasonText}.`;
    return this.sendSms(phone, message);
  }

  /**
   * إرسال تنبيه تأخر لولي أمر الطالب
   */
  async sendParentLateAlert(parentPhone: string, studentName: string, courseTitle: string): Promise<boolean> {
    const msg = `تنبيه من منصة الشاطر: الطالب ${studentName} متأخر عن متابعة كورس ${courseTitle}. يرجى المتابعة لضمان تفوقه 📚.`;
    return this.sendSms(parentPhone, msg);
  }

  /**
   * تنسيق الرقم المصري بصيغة 201xxxxxxxxx المطلوبة لبوابات الرسائل
   */
  private formatEgyptianPhone(phone: string): string {
    let digits = phone.replace(/\D/g, '');
    if (digits.startsWith('0020')) digits = digits.slice(2);
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.startsWith('+20')) digits = digits.slice(1);
    if (digits.startsWith('01')) digits = `20${digits.slice(1)}`;
    if (!digits.startsWith('20') && digits.startsWith('1')) digits = `20${digits}`;
    if (!digits.startsWith('20')) digits = `20${digits}`;
    return digits;
  }
}
