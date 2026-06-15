const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const SESSION_DIR = path.join(__dirname, '.wwebjs_auth', 'session');

async function sendWhatsAppMessage(phoneNumber, message) {
  console.log('🚀 Opening Chrome with WhatsApp Web session...');
  
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: false,
    userDataDir: SESSION_DIR,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--profile-directory=Default'
    ],
  });

  const page = await browser.newPage();
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  );

  console.log('📱 Opening WhatsApp Web...');
  await page.goto(`https://web.whatsapp.com/send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`, {
    waitUntil: 'networkidle2',
    timeout: 60000,
  });

  console.log('⏳ Waiting for chat to load...');
  
  // انتظر شاشة الإرسال تظهر (زر الإرسال)
  try {
    await page.waitForSelector('[data-testid="send"]', { timeout: 20000 });
    console.log('✅ Chat loaded! Sending message...');
    
    // اضغط زر الإرسال
    await page.click('[data-testid="send"]');
    await new Promise(r => setTimeout(r, 3000));
    console.log('✅ Message sent successfully!');
  } catch (e) {
    // جرب selector تاني
    try {
      await page.waitForSelector('button[aria-label="Send"]', { timeout: 10000 });
      await page.click('button[aria-label="Send"]');
      await new Promise(r => setTimeout(r, 3000));
      console.log('✅ Message sent successfully!');
    } catch (e2) {
      // جرب بالـ Enter
      await page.keyboard.press('Enter');
      await new Promise(r => setTimeout(r, 3000));
      console.log('✅ Sent via Enter key!');
    }
  }

  await browser.close();
  console.log('Done!');
}

// ===== اختبار =====
const targetPhone = '201228495250'; // الرقم مع كود مصر
const testMessage = 
  `🎓 أكاديمية الشاطر - إشعار بنتيجة امتحان\n` +
  `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
  `ولي الأمر الكريم،\n` +
  `نود إعلامكم بنتيجة الطالب/ة:  ياسين  العوامي \n\n` +
  `📚 المادة/الكورس: اللغة العربية - الصف الثالث الثانوي\n` +
  `📝 الامتحان: امتحان النحو الشامل\n` +
  `📊 الدرجة: 40 من 50 (80%)\n` +
  `وضع الطالب في هذا الامتحان: ✅ ناجح\n\n` +
  `نسعد دائماً بمتابعتكم لمستوى أبنائكم!`;

sendWhatsAppMessage(targetPhone, testMessage).catch(console.error);
