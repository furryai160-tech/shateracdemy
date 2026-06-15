require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');

// إعدادات البوت والقناة
const ALERT_BOT_TOKEN = '8721151718:AAHb8hSdWaK-2umBzEKRPRppFIdqOJVs8SA';
const CHANNEL_ID = '@elshateracademy'; // القناة المطلوبة

const bot = new TelegramBot(ALERT_BOT_TOKEN, { polling: false });

// دالة لتنظيف الأسماء من الرموز اللي بتبوظ الماركدوان
function maskName(name) {
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`;
}

// إنشاء بيانات اختبار لـ 1 طالب علشان نأكد شكل الرسالة
const mockStudents = [];
for (let i = 1; i <= 1; i++) {
  mockStudents.push({
    userId: `user-${i}`,
    name: `ياسين محمد`, // اسم طبيعي بدون رموز
    phone: `01000000001`,
    parentPhone: null,
    courseName: 'دورة تجريبية',
    pendingLessons: 3,
    enrolledAt: new Date()
  });
}

async function sendChannelAlert(students) {
  if (students.length === 0) {
    console.log('✅ No late students to alert.');
    return;
  }

  const CHUNK_SIZE = 30; // إرسال 30 طالب كحد أقصى لكل رسالة
  for (let i = 0; i < students.length; i += CHUNK_SIZE) {
    const chunk = students.slice(i, i + CHUNK_SIZE);
    let message = `🚨 *رسالة اختبار: تنبيه هام من إدارة شاطر أكاديمي*\n\nقائمة الطلاب المتأخرين:\n\n`;
    
    for (const s of chunk) {
      const lastTwo = s.phone ? s.phone.slice(-2) : '??';
      const maskedName = maskName(s.name).replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&'); // حماية الماركدوان
      message += `📍 *${maskedName}* _(رقم آخره ${lastTwo})_ — متأخر بقيمة ${s.pendingLessons} درس\n`;
    }
    
    if (i + CHUNK_SIZE >= students.length) {
      message += `\n⚠️ *ملحوظة:* ستصل رسائل SMS لأولياء الأمور الليلة الساعة 9 مساءً إذا لم يتم الالتزام. 📚`;
    }

    console.log(`📤 جاري إرسال الدفعة رقم ${Math.floor(i / CHUNK_SIZE) + 1} (${chunk.length} طلاب)...`);

    try {
        await bot.sendMessage(CHANNEL_ID, message, { parse_mode: 'MarkdownV2' }); // استخدمنا MarkdownV2 عشان أفضل في الحماية
        console.log(`✅ تم إرسال الدفعة بنجاح!`);
        await new Promise((resolve) => setTimeout(resolve, 2000));
    } catch (err) {
      // لو الـ MarkdownV2 فشل بنجرب الـ Markdown القديم والي احنا عاملينه في الكود بتاعنا
      try {
        await bot.sendMessage(CHANNEL_ID, message.replace(/\\/g, ''), { parse_mode: 'Markdown' });
        console.log(`✅ تم إرسال الدفعة بنجاح بـ Markdown القديم!`);
        await new Promise((resolve) => setTimeout(resolve, 2000));
      } catch (err2) {
        console.error(`❌ فشل الإرسال تماماً: ${err2.message}`);
      }
    }
  }
}

sendChannelAlert(mockStudents).then(() => {
    console.log("انتهى الاختبار.");
});
