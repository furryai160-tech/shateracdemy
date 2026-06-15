/**
 * بوتات الشاطر أكاديمي - ملف تشغيل مستقل
 * يعمل مباشرة بدون الحاجة لبناء المشروع
 */
require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const ADMIN_CHAT_ID = 6540890061;
const ADMIN_BOT_TOKEN = '8336537007:AAErEr5-xTV19HNfmnBW7KUkIPGo30Z4qzw';
const PARENT_BOT_TOKEN = '8649420357:AAEhJ-2NlMxH1Q2irYYluRc5j9zwdFSl9eQ';

// =====================
// ADMIN BOT
// =====================
function startAdminBot() {
  const bot = new TelegramBot(ADMIN_BOT_TOKEN, { polling: true });
  console.log('✅ Admin Bot started: @elshateracademybot');

  bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    if (chatId !== ADMIN_CHAT_ID) {
      return bot.sendMessage(chatId, '⛔ عذراً، هذا البوت مخصص لإدارة المنصة فقط.');
    }
    const opts = {
      reply_markup: {
        keyboard: [
          [{ text: 'إحصائيات المنصة 📊' }, { text: 'الطلاب 👨‍🎓' }],
          [{ text: 'الكورسات 📚' }, { text: 'المعلمين 👨‍🏫' }],
          [{ text: 'آخر عمليات الدفع 💰' }, { text: 'طلبات المعلمين ⏳' }],
        ],
        resize_keyboard: true,
      },
    };
    await bot.sendMessage(
      chatId,
      '👋 أهلاً بك في لوحة تحكم الشاطر أكاديمي!\nاختر من القائمة أدناه:',
      opts
    );
  });

  bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    if (chatId !== ADMIN_CHAT_ID) return;
    if (!msg.text || msg.text === '/start') return;

    try {
      if (msg.text === 'إحصائيات المنصة 📊') {
        const [totalUsers, students, teachers, courses, lessons, enrollments] = await Promise.all([
          prisma.user.count(),
          prisma.user.count({ where: { role: 'STUDENT' } }),
          prisma.user.count({ where: { role: 'TEACHER' } }),
          prisma.course.count(),
          prisma.lesson.count(),
          prisma.enrollment.count(),
        ]);
        await bot.sendMessage(chatId,
          `📊 إحصائيات المنصة الحالية:\n\n` +
          `👥 إجمالي المستخدمين: ${totalUsers}\n` +
          `👨‍🎓 الطلاب: ${students}\n` +
          `👨‍🏫 المعلمين: ${teachers}\n\n` +
          `📚 إجمالي الكورسات: ${courses}\n` +
          `📖 إجمالي الدروس: ${lessons}\n` +
          `✅ إجمالي الاشتراكات: ${enrollments}`
        );

      } else if (msg.text === 'الطلاب 👨‍🎓') {
        const students = await prisma.user.findMany({
          where: { role: 'STUDENT' },
          orderBy: { createdAt: 'desc' },
          take: 10,
        });
        let text = `👨‍🎓 آخر ${students.length} طلاب مسجلين:\n\n`;
        students.forEach((s, i) => {
          text += `${i + 1}. ${s.name || 'بدون اسم'} | 📱 ${s.phone || 'لا يوجد'}\n`;
        });
        await bot.sendMessage(chatId, text);

      } else if (msg.text === 'الكورسات 📚') {
        const courses = await prisma.course.findMany({
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { tenant: true },
        });
        let text = `📚 آخر ${courses.length} كورسات:\n\n`;
        courses.forEach((c, i) => {
          text += `${i + 1}. ${c.title}\n   💰 السعر: ${c.price} | 🏫 ${c.tenant?.name || 'غير محدد'}\n\n`;
        });
        await bot.sendMessage(chatId, text);

      } else if (msg.text === 'المعلمين 👨‍🏫') {
        const teachers = await prisma.user.findMany({
          where: { role: 'TEACHER' },
          include: {
            tenant: true,
            _count: { select: { enrollments: true } },
          },
          take: 10,
        });
        let text = `👨‍🏫 قائمة المعلمين:\n\n`;
        teachers.forEach((t, i) => {
          text += `${i + 1}. ${t.name || 'بدون اسم'}\n   📧 ${t.email} | 📱 ${t.phone || 'لا يوجد'}\n\n`;
        });
        await bot.sendMessage(chatId, text || 'لا يوجد معلمون حتى الآن.');

      } else if (msg.text === 'آخر عمليات الدفع 💰') {
        const transactions = await prisma.walletTransaction.findMany({
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: { user: true },
        });
        if (!transactions.length) {
          return bot.sendMessage(chatId, '💰 لا توجد عمليات دفع حتى الآن.');
        }
        let text = `💰 آخر ${transactions.length} عمليات دفع:\n\n`;
        transactions.forEach((t, i) => {
          text += `${i + 1}. ${t.user?.name || '?'} | ${t.amount} جنيه | ${t.status}\n`;
        });
        await bot.sendMessage(chatId, text);

      } else if (msg.text === 'طلبات المعلمين ⏳') {
        const requests = await prisma.teacherRequest.findMany({
          where: { status: 'PENDING' },
          take: 5,
        });
        if (!requests.length) {
          return bot.sendMessage(chatId, '✅ لا توجد طلبات معلمين قيد الانتظار.');
        }
        let text = `⏳ طلبات معلمين منتظرة (${requests.length}):\n\n`;
        requests.forEach((r, i) => {
          text += `${i + 1}. ${r.name} | ${r.subject}\n   📧 ${r.email} | 📱 ${r.phone}\n\n`;
        });
        await bot.sendMessage(chatId, text);

      } else {
        await bot.sendMessage(chatId, 'يرجى الاختيار من القائمة 👆');
      }

    } catch (err) {
      console.error('[AdminBot Error]', err.message);
      await bot.sendMessage(chatId, `⚠️ حدث خطأ: ${err.message}`);
    }
  });

  bot.on('polling_error', (err) => console.error('[AdminBot polling_error]', err.message));
}

// =====================
// PARENT BOT
// =====================
function startParentBot() {
  const bot = new TelegramBot(PARENT_BOT_TOKEN, { polling: true });
  console.log('✅ Parent Bot started: @alshateracademybot');

  const userStates = new Map();

  bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    userStates.set(chatId, { step: 'WAITING_NAME' });
    await bot.sendMessage(chatId,
      '👋 أهلاً بك في بوت متابعة الطالب!\n\n' +
      'لمتابعة نشاط الطالب، يرجى إدخال اسم الطالب الثنائي:\n' +
      '(مثال: أحمد محمد)'
    );
  });

  bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    if (!msg.text || msg.text === '/start') return;

    const state = userStates.get(chatId);
    if (!state) {
      userStates.set(chatId, { step: 'WAITING_NAME' });
      return bot.sendMessage(chatId, 'اكتب /start للبدء');
    }

    try {
      if (state.step === 'WAITING_NAME') {
        const name = msg.text.trim();
        userStates.set(chatId, { step: 'WAITING_PHONE', studentName: name });
        await bot.sendMessage(chatId, `✅ تم تسجيل الاسم: ${name}\n\nالآن أدخل رقم هاتف الطالب:`);

      } else if (state.step === 'WAITING_PHONE') {
        const phone = msg.text.trim();
        const name = state.studentName;
        userStates.delete(chatId);

        await bot.sendMessage(chatId, '🔍 جاري البحث...');

        // البحث بالاسم والهاتف معاً
        let students = await prisma.user.findMany({
          where: {
            role: 'STUDENT',
            name: { contains: name, mode: 'insensitive' },
            phone: { contains: phone },
          },
          include: {
            enrollments: { include: { course: { include: { tenant: true } } } },
            lessonProgress: { include: { lesson: true } },
            quizResults: { include: { quiz: true } },
          },
        });

        // fallback: بالهاتف فقط
        if (!students.length) {
          students = await prisma.user.findMany({
            where: { role: 'STUDENT', phone: { contains: phone } },
            include: {
              enrollments: { include: { course: { include: { tenant: true } } } },
              lessonProgress: { include: { lesson: true } },
              quizResults: { include: { quiz: true } },
            },
          });
        }

        if (!students.length) {
          userStates.set(chatId, { step: 'WAITING_NAME' });
          return bot.sendMessage(chatId,
            '❌ لم يتم العثور على طالب بهذه البيانات.\n\nأدخل اسم الطالب مرة أخرى:'
          );
        }

        for (const student of students) {
          const report = generateStudentReport(student);
          await bot.sendMessage(chatId, report);
        }

        // إعادة تعيين للبحث التالي
        userStates.set(chatId, { step: 'WAITING_NAME' });
        await bot.sendMessage(chatId, '🔄 للبحث عن طالب آخر، أدخل اسمه:');
      }

    } catch (err) {
      console.error('[ParentBot Error]', err.message);
      userStates.delete(chatId);
      await bot.sendMessage(chatId, `⚠️ حدث خطأ: ${err.message}\n\nاكتب /start للمحاولة مجدداً.`);
    }
  });

  bot.on('polling_error', (err) => console.error('[ParentBot polling_error]', err.message));
}

function generateStudentReport(student) {
  let report = `📋 تقرير الطالب\n`;
  report += `━━━━━━━━━━━━━━━━━━━━\n`;
  report += `👤 الاسم: ${student.name || 'غير مسجل'}\n`;
  report += `📱 الهاتف: ${student.phone || 'غير مسجل'}\n`;
  report += `📞 هاتف ولي الأمر: ${student.parentPhone || 'غير مسجل'}\n`;
  report += `📍 المحافظة: ${student.governorate || 'غير محدد'}\n`;
  report += `🎓 المرحلة الدراسية: ${student.gradeLevel || 'غير محدد'}\n`;
  report += `━━━━━━━━━━━━━━━━━━━━\n\n`;

  if (!student.enrollments || !student.enrollments.length) {
    report += `📚 لم يشترك في أي كورسات بعد.\n`;
    return report;
  }

  report += `📚 الكورسات المشترك بها (${student.enrollments.length}):\n\n`;

  student.enrollments.forEach((enr, i) => {
    const course = enr.course;
    const instructorName = course.tenant?.name || 'المنصة';
    
    // دروس هذا الكورس التي تقدم فيها الطالب
    const courseProgress = (student.lessonProgress || []).filter(lp =>
      lp.lesson && lp.lesson.courseId === course.id
    );
    const completedLessons = courseProgress.filter(lp => lp.isCompleted).length;

    // نتائج الاختبارات في هذا الكورس
    const quizResults = student.quizResults || [];
    const passedQuizzes = quizResults.filter(qr => qr.passed).length;
    const failedQuizzes = quizResults.filter(qr => !qr.passed).length;

    report += `${i + 1}. 📖 ${course.title}\n`;
    report += `   👨‍🏫 المدرس/المنصة: ${instructorName}\n`;
    report += `   📊 التقدم الإجمالي: ${enr.progress || 0}%\n`;
    report += `   ✅ الدروس المكتملة: ${completedLessons} درس\n`;

    if (quizResults.length > 0) {
      report += `   📝 الاختبارات: ✅ نجح ${passedQuizzes} | ❌ رسب ${failedQuizzes}\n`;
    } else {
      report += `   📝 الواجبات: لم يؤد أي اختبار بعد\n`;
    }
    report += '\n';
  });

  report += `━━━━━━━━━━━━━━━━━━━━\n`;
  report += `📆 تاريخ التسجيل: ${student.createdAt ? new Date(student.createdAt).toLocaleDateString('ar-EG') : 'غير معروف'}\n`;

  return report;
}

// =====================
// START BOTH BOTS
// =====================
async function main() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected');
  } catch (err) {
    console.warn('⚠️ Database connection failed:', err.message);
    console.warn('⚠️ Bots will start but data queries will fail.');
  }

  startAdminBot();
  startParentBot();
  console.log('\n🚀 Both bots are now running! Press Ctrl+C to stop.\n');
}

main().catch(console.error);
