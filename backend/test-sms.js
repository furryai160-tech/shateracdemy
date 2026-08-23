const axios = require('axios');
const dotenv = require('dotenv');
const path = require('path');

// Load .env
dotenv.config({ path: path.join(__dirname, '.env') });

const apiKey = process.env.TEXTBEE_API_KEY;
const deviceId = process.env.TEXTBEE_DEVICE_ID;

const targetPhone = process.argv[2] || '01000000000'; // ضع رقمك هنا للتجربة
const message = process.argv[3] || 'رسالة تجريبية من منصة شاطر أكاديمي عبر TextBee 🚀';

function formatEgyptianPhone(phone) {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0020')) digits = digits.slice(2);
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('+20')) digits = digits.slice(1);
  if (digits.startsWith('01')) digits = `20${digits.slice(1)}`;
  if (!digits.startsWith('20') && digits.startsWith('1')) digits = `20${digits}`;
  if (!digits.startsWith('20')) digits = `20${digits}`;
  return digits;
}

async function runTest() {
  const formattedPhone = `+${formatEgyptianPhone(targetPhone)}`;
  console.log('====================================');
  console.log('📱 بدء اختبار إرسال SMS عبر TextBee');
  console.log(`🔑 API Key: ${apiKey ? apiKey.substring(0, 10) + '...' : 'غير موجود ❌'}`);
  console.log(`📱 Device ID: ${deviceId || 'Default'}`);
  console.log(`🎯 المستلم: ${formattedPhone}`);
  console.log(`💬 نص الرسالة: ${message}`);
  console.log('====================================\n');

  if (!apiKey) {
    console.error('❌ لم يتم العثور على TEXTBEE_API_KEY في ملف .env');
    process.exit(1);
  }

  try {
    const url = 'https://api.textbee.dev/api/v1/gateway/send-sms';
    const payload = {
      recipients: [formattedPhone],
      message: message,
    };
    if (deviceId) {
      payload.deviceId = deviceId;
    }

    console.log('📡 جاري إرسال الطلب إلى TextBee Gateway...');
    const res = await axios.post(url, payload, {
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });

    console.log('\n✅ رد سيرفر TextBee:');
    console.log(JSON.stringify(res.data, null, 2));
    console.log('\n🎉 تم إرسال الطلب بنجاح! راجع الموبايل المستلم والموبايل الراسل للتأكد من وصولها.');
  } catch (error) {
    console.error('\n❌ فشل الإرسال:', error?.response?.data || error?.message);
  }
}

runTest();
