require('dotenv').config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken  = process.env.TWILIO_AUTH_TOKEN;   // ← الـ AUTH TOKEN الأصلي
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

// ─── فحص البيانات ───
if (!accountSid) { console.error('❌ TWILIO_ACCOUNT_SID مفقود في .env'); process.exit(1); }
if (!authToken)  {
  console.error('\n❌ TWILIO_AUTH_TOKEN مفقود في .env !');
  console.error('─────────────────────────────────────────────');
  console.error('📌 كيف تجيبه:');
  console.error('  1. افتح: https://console.twilio.com');
  console.error('  2. في الصفحة الرئيسية Dashboard، تحت Account SID');
  console.error('  3. اضغط على زر العين 👁️ جنب Auth Token');
  console.error('  4. انسخه وضيفه في .env هكذا:');
  console.error('     TWILIO_AUTH_TOKEN="32_حرف_عشوائي"');
  console.error('─────────────────────────────────────────────');
  process.exit(1);
}
if (!fromNumber) { console.error('❌ TWILIO_PHONE_NUMBER مفقود في .env'); process.exit(1); }

console.log('✅ البيانات:', accountSid.slice(0,10)+'...', '| Token: ***', '| From:', fromNumber);

const client = require('twilio')(accountSid, authToken);

const to = '+201228495250';
const message = 'إشعار من شاطر أكاديمي: تجربة للنظام - كل شيء يعمل بنجاح! 🎉';

console.log(`\nجاري الإرسال إلى: ${to} من: ${fromNumber} ...`);

client.messages.create({ body: message, from: fromNumber, to })
  .then(msg => {
    console.log('\n✅✅ تم الإرسال بنجاح!');
    console.log('SID:', msg.sid);
    console.log('Status:', msg.status);
  })
  .catch(e => {
    console.error('\n❌ خطأ رقم', e.code, ':', e.message);
    if (e.code === 21608) console.error('  → الرقم المستقبِل غير موثوق في حساب Trial');
    if (e.code === 21214) console.error('  → رقم المُرسِل غير صالح لإرسال SMS');
    if (e.code === 20003) console.error('  → مشكلة في الـ Account SID أو Auth Token - تأكد منهم');
  });
