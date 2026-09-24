import { Controller, Get, Post, Body, Res, UseGuards, Param } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { Response } from 'express';

@Controller('whatsapp')
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  // ─── GET /whatsapp/qr ───
  // افتح هذا الرابط في المتصفح لمسح الـ QR وربط الواتساب
  @Get('qr')
  async getQR(@Res() res: Response) {
    const result = await this.whatsappService.getQRCodeImage();

    if (result.status === 'connected') {
      return res.send(`
        <html>
          <body style="font-family:sans-serif;text-align:center;padding:50px;background:#f0fff4">
            <h1 style="color:#22c55e">✅ WhatsApp متصل وجاهز!</h1>
            <p style="font-size:18px">النظام يعمل بشكل طبيعي ويمكنه إرسال الرسائل.</p>
          </body>
        </html>
      `);
    }

    if (result.status === 'qr_available') {
      return res.send(`
        <html>
          <head><meta http-equiv="refresh" content="30"></head>
          <body style="font-family:sans-serif;text-align:center;padding:50px;background:#fff9f0">
            <h1 style="color:#f59e0b">📱 امسح الـ QR لربط الواتساب</h1>
            <p>افتح واتساب على موبايلك ← الأجهزة المرتبطة ← ربط جهاز</p>
            <img src="${result.qrImage}" style="border:3px solid #f59e0b;border-radius:12px;margin:20px"/>
            <p style="color:#666;font-size:14px">الصفحة بتتحدث تلقائياً كل 30 ثانية</p>
          </body>
        </html>
      `);
    }

    return res.send(`
      <html>
        <head><meta http-equiv="refresh" content="5"></head>
        <body style="font-family:sans-serif;text-align:center;padding:50px;background:#f0f4ff">
          <h1 style="color:#6366f1">⏳ جاري التهيئة...</h1>
          <p>انتظر 10 ثواني وستظهر صورة الـ QR</p>
          <p style="color:#666;font-size:14px">الصفحة بتتحدث تلقائياً كل 5 ثواني</p>
        </body>
      </html>
    `);
  }

  // ─── GET /whatsapp/status ───
  @Get('status')
  async getStatus() {
    const result = await this.whatsappService.getQRCodeImage();
    return { status: result.status, message: result.message };
  }

  // ─── POST /whatsapp/reset ───
  // مسح الجلسة القديمة وتوليد QR جديد (عند الانقطاع أو التعليق)
  @Post('reset')
  async resetSession() {
    return this.whatsappService.resetSession();
  }

  // ─── POST /whatsapp/send-report ───
  // إرسال تقرير شامل لولي أمر عن طالب
  @Post('send-report')
  async sendReport(
    @Body()
    body: {
      parentPhone: string;
      studentName: string;
      teacherName: string;
      attendanceCount: number;
      totalSessions: number;
      courses: string[];
      quizResults: { title: string; score: number; totalScore: number }[];
      lastAttendance: string | null;
    },
  ) {
    const { parentPhone, studentName, teacherName, attendanceCount, totalSessions, courses, quizResults, lastAttendance } = body;

    const attendanceRate = totalSessions > 0 ? Math.round((attendanceCount / totalSessions) * 100) : 0;
    const statusEmoji = attendanceRate >= 75 ? '✅' : attendanceRate >= 50 ? '⚠️' : '❌';

    const quizSummary =
      quizResults.length > 0
        ? quizResults
            .map(
              (q) =>
                `  📝 ${q.title}: ${q.score}/${q.totalScore} (${Math.round((q.score / q.totalScore) * 100)}%)`,
            )
            .join('\n')
        : '  لا توجد اختبارات حتى الآن';

    const courseList = courses.length > 0 ? courses.map((c) => `  📚 ${c}`).join('\n') : '  لا يوجد';

    const message =
      `🎓 *تقرير متابعة الطالب - أكاديمية الشاطر*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `ولي الأمر الكريم،\n` +
      `يسعدنا تقديم تقرير متابعة *${studentName}*\n\n` +
      `👨‍🏫 *المدرس:* ${teacherName}\n\n` +
      `📋 *الكورسات المسجلة:*\n${courseList}\n\n` +
      `📊 *سجل الحضور:*\n` +
      `  ${statusEmoji} الحضور: ${attendanceCount} من ${totalSessions} جلسة (${attendanceRate}%)\n` +
      (lastAttendance ? `  🕐 آخر حضور: ${new Date(lastAttendance).toLocaleDateString('ar-EG')}\n` : '') +
      `\n🏆 *نتائج الاختبارات:*\n${quizSummary}\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `شكراً لمتابعتكم المستمرة لمستوى أبنائكم! 🌟\n` +
      `📞 للاستفسار تواصل مع المدرس مباشرة`;

    const sent = await this.whatsappService.sendMessageToParent(parentPhone, message);

    return {
      success: sent,
      message: sent ? '✅ تم إرسال التقرير بنجاح' : '❌ تعذر إرسال التقرير - تأكد من اتصال الواتساب',
    };
  }
  // ─── POST /whatsapp/send-welcome ───
  // إرسال رسالة ترحيب عبر الواتساب لمستخدم جديد
  @Post('send-welcome')
  async sendWelcome(
    @Body()
    body: {
      phone: string;
      name: string;
      role: 'STUDENT' | 'TEACHER' | string;
    },
  ) {
    const { phone, name, role } = body;
    const sent = await this.whatsappService.sendWelcomeMessage({ phone, name, role });

    return {
      success: sent,
      message: sent ? '✅ تم إرسال رسالة الترحيب بنجاح' : '❌ تعذر إرسال الرسالة - تأكد من اتصال الواتساب ومسح الـ QR',
    };
  }

  // ─── POST /whatsapp/send-teacher-welcome ───
  // إرسال رسالة ترحيب وقبول لمعلم مع رابط منصته ومحافظته
  @Post('send-teacher-welcome')
  async sendTeacherWelcome(
    @Body()
    body: {
      phone: string;
      name: string;
      subdomain: string;
      governorate?: string;
      email?: string;
      subject?: string;
    },
  ) {
    const { phone, name, subdomain, governorate, email, subject } = body;
    const sent = await this.whatsappService.sendTeacherWelcomeMessage({
      phone,
      name,
      subdomain,
      governorate,
      email,
      subject,
    });

    return {
      success: sent,
      message: sent
        ? '✅ تم إرسال رسالة الترحيب والقبول عبر واتساب بنجاح'
        : '⚠️ تعذر إرسال الرسالة تلقائياً - يرجى التأكد من اتصال الواتساب أو استخدام الإرسال المباشر',
    };
  }
}

