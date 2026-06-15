import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import TelegramBot = require('node-telegram-bot-api');
import { PrismaService } from '../prisma/prisma.service';
import { SmsService } from './sms.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { Coordinates, PrayerTimes, CalculationMethod } from 'adhan';

// ─────────────────────────────────────────────────────────────
// إعدادات البوت والقناة
// ─────────────────────────────────────────────────────────────
const ALERT_BOT_TOKEN = '8721151718:AAHb8hSdWaK-2umBzEKRPRppFIdqOJVs8SA';
const CHANNEL_ID = '@elshateracademy'; // ✅ قناة الشاطر أكاديمي

// عدد الأيام اللي لو الطالب مفعمش منهم يتعتبر متأخر
const LATE_THRESHOLD_DAYS = 3;

interface LateStudent {
  userId: string;
  name: string;
  phone: string | null;
  parentPhone: string | null;
  courseName: string;
  pendingLessons: number;
  enrolledAt: Date;
}

@Injectable()
export class SchedulerService implements OnModuleInit {
  private readonly logger = new Logger(SchedulerService.name);
  private readonly bot: TelegramBot;
  private fajrTimeout: ReturnType<typeof setTimeout> | null = null;

  // إحداثيات القاهرة
  private readonly cairoCoords = new Coordinates(30.0444, 31.2357);

  // ذاكرة مؤقتة: key = userId, value = وقت أول تنبيه على القناة
  private readonly notifiedStudents = new Map<string, Date>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly sms: SmsService,
    private readonly whatsapp: WhatsappService,
  ) {
    try {
      this.bot = new TelegramBot(ALERT_BOT_TOKEN, { polling: false });
      this.logger.log('✅ Alert Bot initialized (send-only mode)');
    } catch (e) {
      this.logger.error('❌ Failed to initialize Alert Bot', e);
    }
  }

  // جدولة رسالة الفجر عند بدء التشغيل
  onModuleInit() {
    this.scheduleFajrMessage();
  }

  // ══════════════════════════════════════════════════════════
  // رسائل التحفيز: مرتبة بأرقام الساعات الحقيقية (0-23)
  // ══════════════════════════════════════════════════════════
  private readonly motivationalMessages: Record<number, string> = {
    // 0 - منتصف الليل
    0: `🌙 *الدنيا هس هس.. وأنت الوحش اللي صاحي!*\n\nيا بطل، في الوقت اللي الكل فيه نايم بيحلم، أنت صاحي بتبني الحلم ده. الفرق بينك وبين غيرك هو السهر والتعب اللي بتعمله دلوقتي.\n\n📖 *دوس بنص ساعة كمان.. الليلة دي هي اللي هتعملك اسم!*\n\n🤲 سمّي الله واستعن بالله.. الحلم يستاهل.`,

    // 1 - الواحدة صباحاً
    1: `✨ *الساعة 1.. هدوء تام وإصرار حديد!*\n\nعارف يعني إيه بتذاكر دلوقتي؟ يعني أنت "مشروع" دكتور أو مهندس ناجح بيتشكل في الظلام. اللي بيتعب في الفجرية، بيضحك وقت النتيجة.\n\n🔥 *أنت مش مجرد طالب.. أنت مقاتل!*\n\n🤲 صلي ركعتين لله يفتحوا عليك فتوح العارفين.`,

    // 2 - الثانية صباحاً
    2: `🌟 *ساعتين الفجر.. والتركيز في العالي!*\n\nيا نجم، السهر ده مش هيضيع أونطة. كليات القمة بتنادي اللي "عافر" مش اللي "اتمنى". أنت قدها وأدود كمان.\n\n💪 *استمر يا وحش.. بكره تفتخر بالتعب ده!*\n\n📿 سبحان الله وبحمده.. كمل طريقك.`,

    // 3 - الثالثة صباحاً
    3: `🕌 *الساعة 3.. وقت البركة والرزق!*\n\nقوم اتوضى وصلي ركعتين قيام ليل، وادعي من قلبك. الساعة دي الدعاء فيها سهم مبيخيبش، والمذاكرة فيها بتثبت في الدماغ.\n\n📚 *محدش هياخد مكانك في القمة.. لو أنت متمسك بيه دلوقتي!*`,

    // 4 - الرابعة صباحاً
    4: `🌅 *الفجر بيقرّب.. والعقل بينوّر!*\n\nده أهدى وقت في الكون. المعلومة اللي بتدخل دلوقتي مش بتخرج أبداً. الطب والهندسة محتاجين ناس "صنايعية" مذاكرة زيك.\n\n🤲 *صلي الفجر وركز في الصفحة الجاية.. النصر قريب!*`,

    // 5 - الخامسة صباحاً
    5: `🌄 *نور الفجر طلع.. ومعاه أمل جديد!*\n\nاللي بيبدأ يومه وصلاه الفجر في جيبه والمذاكرة في إيده، ده مبيخسرش أبداً. أنت سابق الكل بخطوة دلوقتي.\n\n🚀 *يلا يا بطل.. افتح كتابك وورينا الهمة!*\n\n🕌 الصلاة خير من النوم.. والمذاكرة خير من الكسل.`,

    // 6 - الساعة 6 صباحاً
    6: `☀️ *صباح النور يا أبطال!*\n\nكل يوم بتصحى فيه هو فرصة جديدة تبقى أحسن من إمبارح. اللي صحي بدري النهارده، هيتفوق على اللي نام لبكره.\n\n💡 *ابدأ يومك بنية صادقة، وشيل الكتاب من دلوقتي!*\n\n📿 اللهم بارك لنا في يومنا.`,

    // 7 - الساعة 7 صباحاً
    7: `🌞 *السابعة الصبح.. الوقت زهب يا جماعة!*\n\nكليات القمة بتشوف من الأعلى ومش بتنزل لحد. أنت اللي لازم تطلع ليها بجهدك وإصرارك.\n\n💪 *خطة اليوم: صلاة + مذاكرة + مراجعة = ناجح بإذن الله!*\n\nيلا اتحرك يا بطل 🚀`,

    // 8 - الساعة 8 صباحاً
    8: `🎯 *الثامنة الصبح.. المخ شغال والوقت مظبوط!*\n\nده أكتر وقت فيه التركيز بيكون عالي. دي ساعات ذهبية متفوتهاش في السوشيال ميديا.\n\n📚 *ذاكر الصبح وأنت متخيل اسمك في نتيجة القبول!*\n\nاللهم وفقنا 🤲`,

    // 9 - الساعة 9 صباحاً
    9: `⚡ *التاسعة صباحاً.. ومين فينا اتحرك؟*\n\nالناجحين مش بيسألوا "هذاكر ولا لأ".. هما بيسألوا "هذاكر إيه الأول؟"\nإنت طالب شاطر وعارف قيمة وقتك.. برهن على كده دلوقتي.\n\n🔥 *نص ساعة مذاكرة دلوقتي = درجات حقيقية في الامتحان!*`,

    // 10 - الساعة 10 صباحاً
    10: `💫 *العاشرة صبح.. وإنت فين دلوقتي؟*\n\nلو إنت مذاكر، ربنا معاك. لو إنت تعبت، خد راحة صغيرة وارجع.\nمفيش حاجة أقوى من طالب عنده هدف في دماغه.\n\n🎓 *تخيل إنك في كليتك المفضلة.. ده هيبدأ بالقرار دلوقتي!*\n\n📿 سبحان الله وبحمده`,

    // 11 - الساعة 11 صباحاً
    11: `🌟 *الحادية عشر.. وأوشكنا على الظهر!*\n\nلو لسه مبدأتش مذاكرة النهارده، مفيش وقت للندم. الوقت اللي جاي هو اللي مهم. امسك الكتاب دلوقتي قبل الأذان!\n\n📖 *إنت أقوى من كسلك.. ثق في نفسك وفي ربك!*`,

    // 12 - الظهر
    12: `🕌 *أذان الظهر.. وقف صلّي الأول!*\n\nوقفة مع ربنا بتشحن طاقتك وبتفتح لك أبواب التوفيق. بعد الصلاة، قوم ذاكر بنشاط.\n\n🤲 *اللهم ارزقنا العلم النافع والعمل الصالح*\n\nيلا يا أبطال! المذاكرة "صنعة" محتاجة تركيز 📚`,

    // 13 - الواحدة ظهراً
    13: `⚡ *الساعة 1.. وقت "الوحوش" رجع تاني!*\n\nيا صاحبي، فكك من خمول الظهر ده. افتكر إن المنافسين بتوعك دلوقتي بياكلوا الكتب، وأنت لازم تكون "الأكيل" الأكبر.\n\n💪 *30 دقيقة تركيز "صافي" أحسن من يوم كامل سرحان!*\n\nبتذاكر إيه دلوقتي يا بطل؟ 👇`,

    // 14 - الساعة 2 ظهراً
    14: `🎯 *الساعة 2 الضهر.. وإنت على كتابك!*\n\nده وقت التعب الحقيقي، بس اللي بيكمل هنا هو اللي بيكسب. افكر في أهلك وفي اللي بتحلم تكونه.\n\n🔥 *إنت مش بتذاكر عشان مدرسك.. بتذاكر عشان نفسك وربنا!*`,

    // 15 - الساعة 3 عصراً
    15: `🕌 *العصر وقف.. صلّي وارجع!*\n\nصلاة العصر في وقتها فيها بركة مش هتحس بيها إلا لما تشوف الفرق. بعد العصر، خد 20 دقيقة مراجعة.\n\n📚 *اليوم ده أحسن من إمبارح.. وبكره أحسن من النهارده!*`,

    // 16 - الساعة 4 عصراً
    16: `🌆 *الرابعة عصر.. والوقت من دهب!*\n\nيا جماعة، لو اشتغلتوا من الصبح لحد دلوقتي فأنتم أبطال حقيقيين. ولو لسه مبدأتوش، ابدأوا دلوقتي بلا عتاب!\n\n✨ *كل خطوة بتخطوها النهارده أقربك من حلمك!*\n\nيلا يا نجوم 🌟`,

    // 17 - الساعة 5 عصراً
    17: `🌇 *الساعة 5 عصر.. الجو رايق والبال أروق!*\n\nده أحلى وقت للمذاكرة "بمزاج". كوباية شاي بالنعناع، وافتح المنهج اللي كنت شايله لليل.. وقته جه!\n\n🎓 *مذاكرة ساعتين بجد، تخلص لك نص المنهج!*`,

    // 18 - الساعة 6 مساءً (المغرب)
    18: `🌅 *أذان المغرب.. استعد للصلاة!*\n\nصلاة المغرب في وقتها بتمسح التعب وبتجيب الطمأنينة. بعدها جهز أوراقك وخطط لساعة المذاكرة الجاية.\n\n🤲 *اللهم بارك لنا في أوقاتنا وعلمنا ما ينفعنا*\n\nاللي صلى يرفع إيده! 🙋`,

    // 19 - الساعة 7 مساءً
    19: `⭐ *الساعة 7 المسا.. وقت التحدي!*\n\nيا صاحبي، النهارده قرب يخلص. كام حاجة ذاكرتها؟ لو تمام مبروك، لو لسه عندك ساعتين تفرق فيهم.\n\n💡 *مراجعة سريعة دلوقتي + نوم كويس = امتحان ناجح!*\n\nإيه المادة اللي هتراجعها الليلة؟ 📖`,

    // 20 - الساعة 8 مساءً
    20: `🌙 *الساعة 8 مسا.. والبيت هادي ومناسب!*\n\nارمِ التليفون بعيد، واقعد قعدة "رجالة". الساعة دي هي اللي بتلم فيها شتات اليوم كله.\n\n📚 *الشاطر بيذاكر والناس بتتفرج على التلفزيون.. والناس هتتفرج عليك وأنت بتكرم!*`,

    // 21 - الساعة 9 مساءً (العشاء)
    21: `🕌 *أذان العشاء.. صلّي وارجع!*\n\nصلاة العشاء في جماعة أو في البيت بقلب حاضر. بعدها ساعة مذاكرة أخيرة وتقدر تنام مرتاح.\n\n🤲 *ربنا يوفقك ويكرمك ويجعل مسعاك في خير!*\n\nيلا يا أبطال صلوا وارجعوا 📖`,

    // 22 - الساعة 10 مساءً
    22: `🌟 *العاشرة مسا.. ساعة المذاكرة الذهبية الأخيرة!*\n\nيا صاحبي، الليلة دي تقدر تخلص موضوع كامل. افتح المنهج وركز نص ساعة من غير تليفون.\n\n🔥 *كل ليلة بتذاكرها هي ضربة قاضية للكسل اللي جواك!*`,

    // 23 - الساعة 11 مساءً
    23: `🌙 *الحادية عشر مسا.. ختامها مسك يا بطل!*\n\nعاش بجد على مجهودك النهارده. قبل ما تنام، بص بصة سريعة على اللي عملته عشان عقلك يثبته وأنت نايم.\n\n😴 *نوم عميق = ذاكرة حديد. تصبح على حلم بيتحقق!*\n\n🤲 في حفظ الله يا دكتور المستقبل.`,
  };

  // رسالة افتراضية لأي ساعة غير معرّفة
  private readonly defaultMotivationalMessage =
    `💪 *كل لحظة فرصة.. استغلها يا بطل!*\n\nالوقت بيجري، والكليات بتنتظر الأكفأ. خد نفس وافتح كتابك.\n\n📚 *مذاكرة ولو نص ساعة أحسن من ندم يوم كامل.*\n\n🤲 اللهم وفقنا ويسّر لنا طريق العلم.`;
  // ══════════════════════════════════════════════════════════
  // 1. Cron يومي الساعة 8 صباحاً: تنبيه القناة بالطلاب المتأخرين
  // ══════════════════════════════════════════════════════════
  @Cron('0 8 * * *', { name: 'daily-late-students-check', timeZone: 'Africa/Cairo' })
  async checkLateStudents() {
    this.logger.log('🔍 [Cron 8AM] Starting daily late students check...');

    try {
      const lateStudents = await this.findLateStudents();

      if (!lateStudents.length) {
        this.logger.log('✅ No late students found today.');
        return;
      }

      this.logger.log(`⚠️ Found ${lateStudents.length} late student(s). Sending channel alert...`);
      await this.sendChannelAlert(lateStudents);

      // ─── إرسال واتساب لأولياء الأمور ───
      for (const student of lateStudents) {
        if (student.parentPhone) {
          // جيب اسم المدرس من التينانت
          const enrollment = await this.prisma.enrollment.findFirst({
            where: { userId: student.userId, progress: { lt: 100 } },
            include: {
              course: { include: { tenant: { select: { name: true } } } },
            },
          });
          const teacherName = enrollment?.course?.tenant?.name || 'الأكاديمية';

          this.whatsapp.notifyLateLesson({
            parentPhone: student.parentPhone,
            studentName: student.name,
            teacherName,
            courseName: student.courseName,
            pendingLessons: student.pendingLessons,
          }).catch((err) => console.error('WA late notify failed:', err));
        }
      }

      // سجّل وقت التنبيه لأول مرة فقط
      const now = new Date();
      for (const s of lateStudents) {
        if (!this.notifiedStudents.has(s.userId)) {
          this.notifiedStudents.set(s.userId, now);
        }
      }
    } catch (err) {
      this.logger.error('❌ Error in checkLateStudents cron', err);
    }
  }

  // ══════════════════════════════════════════════════════════
  // 2. Cron منتصف الليل: جدولة رسالة الفجر لليوم الجديد
  // ══════════════════════════════════════════════════════════
  @Cron('0 0 * * *', { name: 'schedule-fajr-daily', timeZone: 'Africa/Cairo' })
  scheduleFajrMessage() {
    try {
      const params = CalculationMethod.Egyptian();
      const prayerTimes = new PrayerTimes(this.cairoCoords, new Date(), params);
      const fajrTime = prayerTimes.fajr;
      const now = new Date();
      const msUntilFajr = fajrTime.getTime() - now.getTime();

      if (this.fajrTimeout) clearTimeout(this.fajrTimeout);

      if (msUntilFajr > 0) {
        this.fajrTimeout = setTimeout(() => this.sendFajrAlert(), msUntilFajr);
        this.logger.log(`🕌 Fajr message scheduled at ${fajrTime.toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' })}`);
      }
    } catch (err) {
      this.logger.error('❌ Failed to schedule Fajr message', err);
    }
  }

  // إرسال رسالة الفجر
  private async sendFajrAlert() {
    const message =
      `🕌 *الصلاة الصلاة يا شباب!* 🕌\n\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `🌙 *الصلاةُ خيرٌ من النوم* 🌙\n` +
      `━━━━━━━━━━━━━━━━━━━━\n\n` +
      `قوموا يا أبطال! حان وقت صلاة الفجر.\n` +
      `اللي بيقوم يصلي الفجر ربنا بيبارك له في يومه كله.\n\n` +
      `🤲 *اللهم اجعلنا من المحافظين على الصلوات*\n\n` +
      `بعد الصلاة افتح كتابك.. الصبح الباكر فيه بركة في المذاكرة! 📚\n\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `🌹 *اللهم صلِّ وسلِّم وبارك على سيدنا محمد وعلى آله وصحبه أجمعين* 🌹\n` +
      `━━━━━━━━━━━━━━━━━━━━`;

    try {
      await this.bot.sendMessage(CHANNEL_ID, message, { parse_mode: 'Markdown' });
      this.logger.log('✅ Fajr alert sent!');
    } catch (err) {
      this.logger.error(`❌ Failed to send Fajr alert: ${err.message}`);
    }
  }

  // ══════════════════════════════════════════════════════════
  // 3. Cron كل ساعة: إرسال رسالة تحفيزية على القناة
  // ══════════════════════════════════════════════════════════
  @Cron('0 * * * *', { name: 'hourly-motivational-message', timeZone: 'Africa/Cairo' })
  async sendMotivationalMessage() {
    // ✅ الساعة بتوقيت القاهرة (مش UTC)
    const hour = parseInt(
      new Intl.DateTimeFormat('en-US', {
        timeZone: 'Africa/Cairo',
        hour: 'numeric',
        hour12: false,
      }).format(new Date()),
      10,
    );
    const baseMessage = this.motivationalMessages[hour] ?? this.defaultMotivationalMessage;
    const message = baseMessage + `\n\n━━━━━━━━━━━━━━━━━\n🌹 *اللهم صلِّ وسلِّم وبارك على سيدنا محمد وعلى آله وصحبه أجمعين* 🌹\n━━━━━━━━━━━━━━━━━`;
    this.logger.log(`💬 [Cron Hourly] Sending motivational message for hour ${hour}...`);

    try {
      await this.bot.sendMessage(CHANNEL_ID, message, { parse_mode: 'Markdown' });
      this.logger.log(`✅ Motivational message sent for hour ${hour}`);
    } catch (err) {
      this.logger.error(`❌ Failed to send motivational message: ${err.message}`);
    }
  }

  // ══════════════════════════════════════════════════════════
  // 3. Cron الساعة 9 مساءً: إرسال SMS لأولياء الأمور
  // ══════════════════════════════════════════════════════════
  @Cron('0 21 * * *', { name: 'evening-sms-parent-alert', timeZone: 'Africa/Cairo' })
  async sendSmsToParents() {
    this.logger.log('📱 [Cron 9PM] Sending SMS alerts to parents...');

    try {
      // جيب كل الطلاب اللي progress < 100 (لم يكملوا كورساتهم)
      const enrollments = await this.prisma.enrollment.findMany({
        where: { progress: { lt: 100 } },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              parentPhone: true,
            },
          },
        },
      });

      if (!enrollments.length) {
        this.logger.log('✅ No incomplete enrollments. No SMS needed.');
        return;
      }

      // تجميع الطلاب (طالب واحد ممكن يبقى في أكتر من كورس)
      const studentsMap = new Map<string, { name: string; parentPhone: string | null }>();
      for (const enr of enrollments) {
        if (!studentsMap.has(enr.user.id)) {
          studentsMap.set(enr.user.id, {
            name: enr.user.name || 'طالب',
            parentPhone: enr.user.parentPhone,
          });
        }
      }

      let sent = 0;
      let skipped = 0;

      for (const [, student] of studentsMap) {
        if (!student.parentPhone) {
          this.logger.warn(`⚠️ No parent phone for ${student.name} - skipping`);
          skipped++;
          continue;
        }

        const smsMessage =
          `إشعار من شاطر أكاديمي: نود إحاطتكم علماً بتأخر الطالب/ ${student.name} عن موعد محاضرته. يرجى المتابعة لضمان الالتزام.`;

        const success = await this.sms.sendSms(student.parentPhone, smsMessage);
        if (success) sent++;
        else skipped++;
      }

      this.logger.log(`📱 SMS Report → Sent: ${sent} | Skipped: ${skipped}`);
    } catch (err) {
      this.logger.error('❌ Error in sendSmsToParents cron', err);
    }
  }

  // ══════════════════════════════════════════════════════════
  // 4. Cron الساعة 9 صباحاً: تصعيد SMS بعد 24 ساعة من تنبيه القناة
  // ══════════════════════════════════════════════════════════
  @Cron('0 9 * * *', { name: 'parent-escalation-check', timeZone: 'Africa/Cairo' })
  async checkEscalation() {
    this.logger.log('📞 [Cron 9AM] Checking 24h escalation for parents...');

    if (!this.notifiedStudents.size) {
      this.logger.log('✅ No pending escalations.');
      return;
    }

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const toEscalate: string[] = [];

    for (const [userId, notifiedAt] of this.notifiedStudents) {
      if (notifiedAt <= twentyFourHoursAgo) toEscalate.push(userId);
    }

    if (!toEscalate.length) {
      this.logger.log('✅ No escalations due yet.');
      return;
    }

    const students = await this.prisma.user.findMany({
      where: { id: { in: toEscalate } },
      select: { id: true, name: true, phone: true, parentPhone: true },
    });

    for (const student of students) {
      const stillLate = await this.isStudentStillLate(student.id);

      if (stillLate) {
        if (student.parentPhone) {
          const msg = `إشعار من شاطر أكاديمي: نود إحاطتكم علماً بتأخر الطالب/ ${student.name} عن موعد محاضرته. يرجى المتابعة لضمان الالتزام.`;
          await this.sms.sendSms(student.parentPhone, msg);
          this.logger.log(`📞 Escalation SMS sent for: ${student.name}`);
        }
      } else {
        this.logger.log(`✅ ${student.name} completed lessons - removed from list`);
      }
      this.notifiedStudents.delete(student.id);
    }
  }

  // ══════════════════════════════════════════════════════════
  // استخراج الطلاب المتأخرين
  // ══════════════════════════════════════════════════════════
  private async findLateStudents(): Promise<LateStudent[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - LATE_THRESHOLD_DAYS);

    const enrollments = await this.prisma.enrollment.findMany({
      where: {
        progress: { lt: 100 },
        createdAt: { lte: cutoffDate },
      },
      include: {
        user: { select: { id: true, name: true, phone: true, parentPhone: true } },
        course: { select: { title: true, lessons: { select: { id: true } } } },
      },
    });

    const lateStudents: LateStudent[] = [];

    for (const enrollment of enrollments) {
      const totalLessons = enrollment.course.lessons.length;
      if (totalLessons === 0) continue;

      const completedCount = await this.prisma.lessonProgress.count({
        where: {
          userId: enrollment.user.id,
          lesson: { courseId: enrollment.courseId },
          isCompleted: true,
        },
      });

      const pendingLessons = totalLessons - completedCount;
      if (pendingLessons <= 0) continue;

      const alreadyAdded = lateStudents.find((s) => s.userId === enrollment.user.id);
      if (alreadyAdded) {
        alreadyAdded.pendingLessons += pendingLessons;
        continue;
      }

      lateStudents.push({
        userId: enrollment.user.id,
        name: enrollment.user.name || 'طالب',
        phone: enrollment.user.phone,
        parentPhone: enrollment.user.parentPhone,
        courseName: enrollment.course.title,
        pendingLessons,
        enrolledAt: enrollment.createdAt,
      });
    }

    return lateStudents;
  }

  // ══════════════════════════════════════════════════════════
  // إرسال تنبيه القناة
  // ══════════════════════════════════════════════════════════
  private async sendChannelAlert(students: LateStudent[]) {
    if (!this.bot) return;

    if (students.length === 0) {
      this.logger.log('✅ No late students to alert.');
      return;
    }

    const CHUNK_SIZE = 30; // إرسال 30 طالب في كل رسالة كحد أقصى لتجنب خطأ طول الرسالة في تليجرام
    for (let i = 0; i < students.length; i += CHUNK_SIZE) {
      const chunk = students.slice(i, i + CHUNK_SIZE);
      let message = `🚨 *تنبيه هام من إدارة شاطر أكاديمي*\n\nقائمة الطلاب المتأخرين:\n\n`;
      
      for (const s of chunk) {
        const lastTwo = s.phone ? s.phone.slice(-2) : '??';
        const maskedName = this.maskName(s.name).replace(/[_*[\]`]/g, ' '); // إزالة الأقواس والرموز عشان ما تبوظش الفورمات
        message += `📍 *${maskedName}* _(رقم آخره ${lastTwo})_ — متأخر بقيمة ${s.pendingLessons} درس\n`;
      }
      
      if (i + CHUNK_SIZE >= students.length) {
        message += `\n⚠️ *ملحوظة:* ستصل رسائل SMS لأولياء الأمور الليلة الساعة 9 مساءً إذا لم يتم الالتزام. 📚`;
      }

      try {
        await this.bot.sendMessage(CHANNEL_ID, message, { parse_mode: 'Markdown' });
        this.logger.log(`✅ Channel alert chunk sent (${chunk.length} students)`);
        // انتظار بسيط بين الرسائل لتجنب حظر تليجرام
        await new Promise((resolve) => setTimeout(resolve, 2000));
      } catch (err) {
        this.logger.error(`❌ Channel alert chunk failed: ${err.message}`);
      }
    }
  }

  // ══════════════════════════════════════════════════════════
  // تحقق هل الطالب لسه لم يكمل
  // ══════════════════════════════════════════════════════════
  private async isStudentStillLate(userId: string): Promise<boolean> {
    const count = await this.prisma.enrollment.count({
      where: { userId, progress: { lt: 100 } },
    });
    return count > 0;
  }

  // ══════════════════════════════════════════════════════════
  // تمويه الاسم: ياسين محمد → ياسين م.
  // ══════════════════════════════════════════════════════════
  private maskName(name: string): string {
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0];
    return `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`;
  }

  // دالة يدوية للاختبار
  async runManualCheck() {
    this.logger.log('🔧 [Manual] Running checks now...');
    await this.checkLateStudents();
    await this.sendSmsToParents();
  }
}
