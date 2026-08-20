const axios = require('axios');
const querystring = require('querystring');
require('dotenv').config();

async function testSms(targetPhone) {
  const phone = targetPhone || process.argv[2] || '01228495250';
  const cleanDigits = phone.replace(/\D/g, '');
  const mobile = cleanDigits.startsWith('20') ? cleanDigits : (cleanDigits.startsWith('0') ? `20${cleanDigits.slice(1)}` : `20${cleanDigits}`);
  const message = 'أكاديمية الشاطر: تجربة إرسال رسالة SMS ناجحة إلى هاتفك! 🚀🎓';

  const username = process.env.SMSMISR_USERNAME || '7cb04e0f-2768-49a9-9bac-be9a7d1c820c';
  const password = process.env.SMSMISR_PASSWORD || '4843d25970f924a7587606a55973681196fe7e330d521832e9e315d1ffeb588e';
  const sender = process.env.SMSMISR_SENDER || 'b611afb996655a94c8e942a823f1421de42bf8335d24ba1f84c437b2ab11ca27';
  const env = process.env.SMSMISR_ENVIRONMENT || '2';

  console.log(`📡 [SMS Misr Test] Sending to: ${mobile} (Environment: ${env})...`);

  try {
    const payload = {
      environment: env,
      username: username,
      password: password,
      sender: sender,
      mobile: mobile,
      message: message,
      language: '2'
    };

    const res = await axios.post('https://smsmisr.com/api/SMS/', querystring.stringify(payload), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 10000
    });

    console.log('📡 Response from SMS Misr:', res.data);
    if (res.data?.code === '1901' || res.data?.code === 1901) {
      console.log(`✅✅ SUCCESS! SMS sent successfully to ${mobile} | SMSID: ${res.data.SMSID}`);
    } else {
      console.warn(`⚠️ SMS Response Code: ${res.data?.code}`);
    }
  } catch (err) {
    console.error('❌ Error sending SMS:', err.response?.data || err.message);
  }
}

testSms();
