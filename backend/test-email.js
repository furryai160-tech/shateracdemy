// test-email.js - سكريبت تيست إرسال إيميل
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'furryai160@gmail.com',
    pass: 'qivq lzjo bbyx sfao', // Gmail App Password
  },
});

async function sendTest() {
  console.log('📧 جاري إرسال إيميل تيست...');

  try {
    const info = await transporter.sendMail({
      from: '"أكاديمية الشاطر" <furryai160@gmail.com>',
      to: 'furryai160@gmail.com',
      subject: '✅ تيست - نظام إرسال OTP يعمل بنجاح!',
      html: `
        <div dir="rtl" style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:30px;background:#f8fafc;border-radius:12px;">
          <h2 style="color:#6366f1;">🎓 أكاديمية الشاطر</h2>
          <p style="color:#1e293b;font-size:16px;">مرحباً! هذا إيميل تيست للتأكد من أن نظام إرسال OTP يعمل بشكل صحيح.</p>
          <div style="background:#fff;border:2px dashed #6366f1;border-radius:10px;padding:20px;text-align:center;margin:20px 0;">
            <p style="color:#64748b;margin:0 0 8px;">كود تيست وهمي</p>
            <span style="font-size:36px;font-weight:bold;color:#6366f1;letter-spacing:10px;font-family:monospace;">123456</span>
          </div>
          <p style="color:#64748b;font-size:13px;">✅ النظام يعمل بشكل ممتاز! يمكن للمدرسين الآن استعادة كلمة المرور عبر الإيميل.</p>
        </div>
      `,
    });

    console.log('✅ تم الإرسال بنجاح!');
    console.log('📬 Message ID:', info.messageId);
    console.log('📧 راجع البريد الإلكتروني: furryai160@gmail.com');
  } catch (error) {
    console.error('❌ فشل الإرسال:', error.message);
    if (error.message.includes('Invalid login')) {
      console.log('\n💡 تأكد من:');
      console.log('   1. تفعيل 2-Step Verification على Gmail');
      console.log('   2. الـ App Password صحيح');
      console.log('   3. myaccount.google.com/apppasswords');
    }
  }
}

sendTest();
