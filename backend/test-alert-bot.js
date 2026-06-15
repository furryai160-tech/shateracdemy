/**
 * اختبار بوت التنبيهات - طريقة بديلة
 * أدخل الـ Channel username أو ID مباشرة
 */
const TelegramBot = require('node-telegram-bot-api');

const BOT_TOKEN = '8721151718:AAHb8hSdWaK-2umBzEKRPRppFIdqOJVs8SA';

// ✏️ غيّر ده: حط username القناة (مثال: @mychannel) أو الـ ID لو عندك
// لو القناة public: حط @username  
// لو private: حط الـ ID بعلامة - مثل: -1001234567890
const CHANNEL = '-1002384775432'; // ✅ Channel ID الحقيقي

async function main() {
  const bot = new TelegramBot(BOT_TOKEN, { polling: false });

  console.log('🔍 جاري جلب معلومات البوت...');
  const me = await bot.getMe();
  console.log(`✅ البوت: @${me.username} (ID: ${me.id})\n`);

  // جرب تجيب معلومات القناة أولاً
  console.log(`📡 جاري الاتصال بـ: ${CHANNEL}`);
  try {
    const chat = await bot.getChat(CHANNEL);
    console.log(`✅ القناة موجودة!`);
    console.log(`   العنوان: ${chat.title}`);
    console.log(`   الـ ID: ${chat.id}`);
    console.log(`   النوع: ${chat.type}\n`);

    // ابعت رسالة اختبار
    console.log('📤 جاري إرسال رسالة الاختبار...');
    const testMessage =
      `🧪 *اختبار بوت الشاطر أكاديمي*\n\n` +
      `✅ البوت @Shater_Notifications_Bot يعمل بشكل صحيح\\!\n\n` +
      `📅 وقت الاختبار: ${new Date().toLocaleString('ar-EG')}\n\n` +
      `🚨 *نموذج رسالة التنبيه اليومي:*\n\n` +
      `قائمة الطلاب المتأخرين:\n\n` +
      `📍 *ياسين م\\.* _\\(رقم آخره 50\\)_ — 3 دروس متبقية\n` +
      `📍 *أحمد ع\\.* _\\(رقم آخره 27\\)_ — 5 دروس متبقية\n\n` +
      `⚠️ متبقي *24 ساعة* على موعد البلاغ الهاتفي لولي الأمر 📚`;

    await bot.sendMessage(chat.id, testMessage, { parse_mode: 'MarkdownV2' });
    console.log('✅ تم إرسال رسالة الاختبار بنجاح!');
    console.log(`\n💡 الـ CHANNEL_ID الحقيقي: ${chat.id}`);
    console.log(`   حدّث السطر ده في scheduler.service.ts:`);
    console.log(`   const CHANNEL_ID = '${chat.id}';`);

  } catch (err) {
    if (err.message.includes('chat not found')) {
      console.error(`❌ القناة "${CHANNEL}" غير موجودة أو البوت مش مضاف فيها.`);
      console.error('\n📌 خطوات الحل:');
      console.error('   1. افتح القناة على Telegram');
      console.error('   2. اذهب: إعدادات القناة → المسؤولون → إضافة مسؤول');
      console.error('   3. ابحث عن @Shater_Notifications_Bot وأضفه');
      console.error('   4. أعطيه صلاحية "إرسال الرسائل"');
      console.error('   5. شغّل السكريبت تاني');
    } else if (err.message.includes('Forbidden')) {
      console.error(`❌ البوت مضاف للقناة لكن مش عنده صلاحية إرسال الرسائل.`);
      console.error('   اتأكد من إعطائه صلاحية "Post Messages" في إعدادات Admin');
    } else {
      console.error('❌ خطأ:', err.message);
    }
  }
}

main().catch(console.error);
