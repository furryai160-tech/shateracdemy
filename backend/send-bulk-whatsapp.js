const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { PrismaClient } = require('@prisma/client');

require('dotenv').config();

const prisma = new PrismaClient();

const WELCOME_MESSAGE =
  `ولي أمر الطالب/ة المحترم/ة، تحية طيبة وبعد..\n\n` +
  `يسعدنا انضمام نجلكم/نجلتكم لمنصة مستر سعيد أبو زامل التعليمية (عبر شاطر أكاديمية).\n` +
  `حرصاً منا على الشفافية والمتابعة الدقيقة، سيتم إرسال تقارير دورية لسيادتكم عبر هذا الرقم تشمل:\n\n` +
  `📊 درجات الاختبارات\n` +
  `📋 سجل الحضور\n` +
  `📝 ملاحظات المستر\n\n` +
  `نحن شركاء في بناء مستقبل نجلكم. ✅`;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function formatPhone(phone) {
  const clean = phone.replace(/\D/g, '');
  if (clean.length === 11 && clean.startsWith('01')) return '2' + clean;
  return clean;
}

async function getAllParentPhones() {
  const students = await prisma.user.findMany({
    where: {
      role: 'STUDENT',
      parentPhone: { not: null },
    },
    select: {
      id: true,
      name: true,
      parentPhone: true,
    },
  });

  await prisma.$disconnect();

  // إزالة التكرار (نفس رقم ولي الأمر لأكثر من طالب)
  const seen = new Set();
  const unique = [];
  for (const s of students) {
    if (s.parentPhone && !seen.has(s.parentPhone)) {
      seen.add(s.parentPhone);
      unique.push(s);
    }
  }

  return unique;
}

async function sendBulkMessages() {
  console.log('📡 جاري جلب بيانات أولياء الأمور من قاعدة البيانات...\n');

  let parents;
  try {
    parents = await getAllParentPhones();
  } catch (e) {
    console.error('❌ خطأ في الاتصال بقاعدة البيانات:', e.message);
    console.log('\n💡 تأكد من إعداد DATABASE_URL في ملف .env');
    process.exit(1);
  }

  if (!parents.length) {
    console.log('⚠️ لا يوجد أولياء أمور بأرقام مسجلة في قاعدة البيانات.');
    process.exit(0);
  }

  console.log(`✅ تم العثور على ${parents.length} رقم ولي أمر فريد\n`);
  parents.forEach((p, i) => {
    console.log(`  ${i + 1}. ${p.name} → ${p.parentPhone}`);
  });
  console.log('\n');

  // تهيئة عميل الواتساب
  const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    },
  });

  client.on('qr', (qr) => {
    console.log('📱 امسح الـ QR Code لربط الواتساب:\n');
    qrcode.generate(qr, { small: true });
  });

  client.on('authenticated', () => console.log('✅ تم المصادقة...\n'));

  client.on('ready', async () => {
    console.log('✅ الواتساب جاهز! بدء الإرسال...\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    let sent = 0;
    let failed = 0;

    for (let i = 0; i < parents.length; i++) {
      const parent = parents[i];
      const formatted = formatPhone(parent.parentPhone);
      const chatId = `${formatted}@c.us`;

      process.stdout.write(
        `[${i + 1}/${parents.length}] إرسال لـ ${parent.name} (${parent.parentPhone})... `
      );

      try {
        await client.sendMessage(chatId, WELCOME_MESSAGE);
        console.log('✅ تم');
        sent++;
      } catch (e) {
        console.log(`❌ فشل (${e.message})`);
        failed++;
      }

      // انتظر 5 ثواني بين كل رسالة (ما عدا الأخيرة)
      if (i < parents.length - 1) {
        process.stdout.write('  ⏳ انتظار 5 ثواني...\r');
        await sleep(5000);
      }
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`\n📊 تقرير الإرسال:`);
    console.log(`   ✅ تم الإرسال: ${sent}`);
    console.log(`   ❌ فشل: ${failed}`);
    console.log(`   📨 الإجمالي: ${parents.length}\n`);

    await client.destroy();
    process.exit(0);
  });

  client.on('auth_failure', (msg) => {
    console.error('❌ فشل المصادقة:', msg);
    process.exit(1);
  });

  await client.initialize();
}

sendBulkMessages().catch(console.error);
