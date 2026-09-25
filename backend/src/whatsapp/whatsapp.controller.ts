import { Controller, Get, Post, Body, Res } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { Response } from 'express';

@Controller('whatsapp')
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  // ─── GET /whatsapp/qr ───
  // صفحة QR ذكية - تحدّث الصورة كل 15 ثانية بدون reload كامل للصفحة
  @Get('qr')
  async getQR(@Res() res: Response) {
    return res.send(`<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WhatsApp QR - أكاديمية الشاطر</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Arial, sans-serif; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%); min-height: 100vh; display: flex; align-items: center; justify-content: center; }
    .card { background: rgba(255,255,255,0.05); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.15); border-radius: 24px; padding: 40px; text-align: center; max-width: 500px; width: 90%; box-shadow: 0 25px 50px rgba(0,0,0,0.5); }
    h1 { color: #fff; font-size: 22px; margin-bottom: 8px; }
    .subtitle { color: rgba(255,255,255,0.6); font-size: 14px; margin-bottom: 28px; line-height: 1.6; }
    #qr-container { background: #fff; border-radius: 16px; padding: 16px; display: inline-block; margin: 16px 0; min-width: 280px; min-height: 280px; display: flex; align-items: center; justify-content: center; }
    #qr-img { width: 320px; height: 320px; display: block; }
    #status-badge { display: inline-block; padding: 8px 20px; border-radius: 50px; font-size: 13px; font-weight: 600; margin-top: 16px; }
    .badge-qr { background: rgba(245,158,11,0.2); color: #f59e0b; border: 1px solid #f59e0b; }
    .badge-connected { background: rgba(34,197,94,0.2); color: #22c55e; border: 1px solid #22c55e; }
    .badge-init { background: rgba(99,102,241,0.2); color: #818cf8; border: 1px solid #6366f1; }
    #timer { color: rgba(255,255,255,0.4); font-size: 12px; margin-top: 12px; }
    .spinner { width: 48px; height: 48px; border: 4px solid rgba(255,255,255,0.1); border-top-color: #6366f1; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 30px auto; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .steps { text-align: right; margin-top: 20px; background: rgba(255,255,255,0.05); border-radius: 12px; padding: 16px; }
    .step { color: rgba(255,255,255,0.7); font-size: 13px; padding: 4px 0; }
  </style>
</head>
<body>
  <div class="card">
    <h1>📱 ربط واتساب - أكاديمية الشاطر</h1>
    <p class="subtitle">امسح الرمز من هاتفك لتفعيل الإشعارات الفورية</p>

    <div id="qr-container">
      <div class="spinner" id="spinner"></div>
      <img id="qr-img" src="" style="display:none" alt="QR Code" />
    </div>

    <div id="status-badge" class="badge-init">⏳ جاري التهيئة...</div>
    <div id="timer"></div>

    <div class="steps">
      <div class="step">1️⃣ افتح واتساب على هاتفك</div>
      <div class="step">2️⃣ اضغط النقاط الثلاث ← الأجهزة المرتبطة</div>
      <div class="step">3️⃣ اضغط "ربط جهاز" وامسح الكود</div>
    </div>
  </div>

  <script>
    let countdown = 15;
    let timerInterval;

    async function fetchQR() {
      try {
        const res = await fetch('/whatsapp/qr-data');
        const data = await res.json();

        const badge = document.getElementById('status-badge');
        const spinner = document.getElementById('spinner');
        const img = document.getElementById('qr-img');
        const timer = document.getElementById('timer');

        if (data.status === 'connected') {
          badge.className = 'badge-connected';
          badge.textContent = '✅ واتساب متصل وجاهز!';
          spinner.style.display = 'none';
          img.style.display = 'none';
          timer.textContent = 'الإشعارات تعمل بشكل طبيعي';
          clearInterval(timerInterval);
          return;
        }

        if (data.status === 'qr_available' && data.qrImage) {
          badge.className = 'badge-qr';
          badge.textContent = '📷 امسح الكود الآن!';
          spinner.style.display = 'none';
          img.src = data.qrImage;
          img.style.display = 'block';
          countdown = 15;
        } else {
          badge.className = 'badge-init';
          badge.textContent = '⏳ جاري التهيئة...';
          spinner.style.display = 'block';
          img.style.display = 'none';
        }
      } catch (e) {
        console.error('Fetch QR error:', e);
      }
    }

    function startCountdown() {
      clearInterval(timerInterval);
      countdown = 15;
      timerInterval = setInterval(() => {
        countdown--;
        document.getElementById('timer').textContent = 'تحديث الكود خلال ' + countdown + ' ثانية';
        if (countdown <= 0) {
          fetchQR();
          countdown = 15;
        }
      }, 1000);
    }

    // جلب فوري عند فتح الصفحة
    fetchQR();
    startCountdown();
    // إعادة التحقق من الحالة كل 5 ثواني للاكتشاف الفوري لحالة Connected
    setInterval(fetchQR, 5000);
  </script>
</body>
</html>`);
  }

  // ─── GET /whatsapp/qr-data ───
  // يرجع JSON بـ QR image لاستخدامه في الـ fetch من الصفحة
  @Get('qr-data')
  async getQRData() {
    return this.whatsappService.getQRCodeImage();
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
}

