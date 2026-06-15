const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const PHONES = [
  '201221158343',
  '201154626427',
  '201095087290',
  '201550613063',
];

const MESSAGE =
  `ولي أمر الطالب/ة المحترم/ة، تحية طيبة وبعد..\n\n` +
  `يسعدنا انضمام نجلكم/نجلتكم لمنصة مستر سعيد أبو زامل التعليمية (عبر شاطر أكاديمية).\n` +
  `حرصاً منا على الشفافية والمتابعة الدقيقة، سيتم إرسال تقارير دورية لسيادتكم عبر هذا الرقم تشمل:\n\n` +
  `📊 درجات الاختبارات\n` +
  `📋 سجل الحضور\n` +
  `📝 ملاحظات المستر\n\n` +
  `نحن شركاء في بناء مستقبل نجلكم. ✅`;

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  },
});

client.on('qr', (qr) => { qrcode.generate(qr, { small: true }); });
client.on('authenticated', () => console.log('✅ Authenticated'));

client.on('ready', async () => {
  console.log('✅ Ready! Sending...\n');
  let sent = 0, failed = 0;

  for (let i = 0; i < PHONES.length; i++) {
    const chatId = `${PHONES[i]}@c.us`;
    process.stdout.write(`[${i+1}/${PHONES.length}] ${PHONES[i]}... `);
    try {
      await client.sendMessage(chatId, MESSAGE);
      console.log('✅ تم');
      sent++;
    } catch(e) {
      console.log(`❌ فشل`);
      failed++;
    }
    if (i < PHONES.length - 1) await sleep(5000);
  }

  console.log(`\n📊 النتيجة: ✅ ${sent} تم | ❌ ${failed} فشل`);
  await client.destroy();
  process.exit(0);
});

client.on('auth_failure', (m) => { console.error('❌', m); process.exit(1); });
client.initialize();
