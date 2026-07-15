import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false, // TLS
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS, // Gmail App Password
      },
    });
  }

  async sendOtpEmail(to: string, otp: string, name?: string): Promise<boolean> {
    const fromName = process.env.SMTP_FROM_NAME || 'أكاديمية الشاطر';
    const fromEmail = process.env.SMTP_USER;

    const html = `
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:0;font-family:'Segoe UI',Arial,sans-serif;background:#f0f4f8;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;padding:40px 20px;">
        <tr>
          <td align="center">
            <table width="520" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
              
              <!-- Header -->
              <tr>
                <td style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px 40px;text-align:center;">
                  <h1 style="margin:0;color:#fff;font-size:24px;font-weight:bold;">🎓 أكاديمية الشاطر</h1>
                  <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">منصة التعليم الإلكتروني</p>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:40px;">
                  <h2 style="margin:0 0 8px;color:#1e293b;font-size:20px;">استعادة كلمة المرور 🔐</h2>
                  <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">
                    ${name ? `مرحباً <strong>${name}</strong>،` : 'مرحباً،'}<br>
                    لقد طلبت إعادة تعيين كلمة المرور الخاصة بك. استخدم الكود التالي:
                  </p>

                  <!-- OTP Box -->
                  <div style="background:#f8faff;border:2px dashed #6366f1;border-radius:12px;padding:24px;text-align:center;margin:24px 0;">
                    <p style="margin:0 0 8px;color:#64748b;font-size:13px;">كود الاستعادة</p>
                    <span style="font-size:42px;font-weight:bold;color:#6366f1;letter-spacing:12px;font-family:monospace;">${otp}</span>
                    <p style="margin:12px 0 0;color:#f59e0b;font-size:13px;">⏰ صالح لمدة 15 دقيقة فقط</p>
                  </div>

                  <p style="margin:0 0 24px;color:#64748b;font-size:14px;line-height:1.6;">
                    لم تطلب هذا؟ تجاهل هذه الرسالة وكلمة مرورك ستبقى كما هي.
                  </p>

                  <div style="background:#fef3c7;border-radius:8px;padding:12px 16px;border-right:4px solid #f59e0b;">
                    <p style="margin:0;color:#92400e;font-size:13px;">⚠️ لا تشارك هذا الكود مع أي شخص آخر</p>
                  </div>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background:#f8fafc;padding:20px 40px;text-align:center;border-top:1px solid #e2e8f0;">
                  <p style="margin:0;color:#94a3b8;font-size:12px;">
                    © 2025 أكاديمية الشاطر | جميع الحقوق محفوظة
                  </p>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
    `;

    try {
      await this.transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to,
        subject: '🔐 كود استعادة كلمة المرور - أكاديمية الشاطر',
        html,
      });
      this.logger.log(`✅ OTP email sent to ${to}`);
      return true;
    } catch (error) {
      this.logger.error(`❌ Failed to send email to ${to}: ${error.message}`);
      return false;
    }
  }
}
