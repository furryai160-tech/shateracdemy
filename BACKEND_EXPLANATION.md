# شرح الباك إند بالكامل - شاطر أكاديمي
**كل سطر بالعربي خطوة بخطوة**

---

## أولاً: هيكلة المشروع (Project Structure)

```
backend/
├── src/
│   ├── main.ts           ← نقطة البداية للتطبيق
│   ├── app.module.ts     ← وحدة التطبيق الرئيسية
│   ├── prisma/           ← خدمة قاعدة البيانات
│   ├── auth/             ← تسجيل الدخول والمصادقة
│   ├── users/            ← المستخدمين
│   ├── tenants/          ← المدرسين وأكاديمياتهم
│   ├── courses/          ← الكورسات
│   ├── lessons/          ← المحاضرات
│   ├── enrollments/      ← اشتراكات الطلاب في الكورسات
│   ├── payments/         ← الدفع (Stripe)
│   ├── quizzes/          ← الاختبارات
│   ├── live-sessions/    ← الحصص اللايف
│   ├── admin/            ← لوحة التحكم للأدمن
│   ├── scheduler/        ← المهام المجدولة والبوتات
│   ├── wallet/           ← المحفظة الإلكترونية
│   └── indexing/         ← ربط Google للـ SEO
└── prisma/
    └── schema.prisma     ← بيانات قاعدة البيانات
```

---

## ثانياً: قاعدة البيانات `prisma/schema.prisma`

### ما هو Prisma؟
Prisma هو ORM (Object Relational Mapper) — ببساطة هو وسيط بينك وبين قاعدة البيانات.
بدل ما تكتب SQL خام، بتكتب TypeScript وهو بيعمل الـ SQL عنك.

### الـ Enums (القيم الثابتة):

```
Role: SUPER_ADMIN | TEACHER | STUDENT
  → بيحدد نوع المستخدم: سوبر أدمن، مدرس، أو طالب

Theme: MODERN | ACADEMIC | DARK
  → قوالب التصميم المتاحة للمدرس

VideoProvider: VDOCIPHER | BUNNY | YOUTUBE | LOCAL
  → من فين بييجي الفيديو

LiveStatus: SCHEDULED | LIVE | ENDED
  → حالة الحصة اللايف

ServiceType: PLATFORM_ONLY | PLATFORM_WITH_STUDIO
  → نوع خدمة المدرس عند التسجيل

RequestStatus: PENDING | APPROVED | REJECTED
  → حالة طلب المدرس

TransactionType: DEPOSIT | PURCHASE
  → نوع معاملة المحفظة

TransactionStatus: PENDING | APPROVED | REJECTED
  → حالة المعاملة
```

### جداول قاعدة البيانات (Models):

#### 1. `Tenant` (الأكاديمية / المدرس)
```
id            → رقم تعريفي فريد (UUID تلقائي)
name          → اسم الأكاديمية أو المدرس
subdomain     → الرابط الفرعي (مثال: ahmed.alshateracademy.com) - فريد
customDomain  → دومين مخصص بالكامل (اختياري)
mobileNumber  → رقم موبايل المدرس
subject       → المادة (رياضيات، عربي، إلخ)
grades        → الصفوف الدراسية (مصفوفة نصوص)
subscriptionStart → تاريخ بداية الاشتراك
subscriptionEnd   → تاريخ نهاية الاشتراك
isActive      → هل الأكاديمية مفعلة؟ (false افتراضياً)
logoUrl       → رابط شعار الأكاديمية
primaryColor  → اللون الرئيسي (#2563eb أزرق افتراضي)
theme         → القالب المختار (MODERN افتراضي)
themeConfig   → إعدادات تصميم إضافية (JSON)
vodafoneCashNumber → رقم فودافون كاش للاستلام
createdAt     → تاريخ الإنشاء (تلقائي)
updatedAt     → تاريخ آخر تعديل (تلقائي)

العلاقات:
users[]       → كل المستخدمين التابعين لهذه الأكاديمية
courses[]     → كل الكورسات
liveSessions[] → الحصص اللايف
walletTransactions[] → معاملات المحفظة
```

#### 2. `User` (المستخدم)
```
id          → رقم تعريفي فريد
email       → البريد الإلكتروني (فريد)
password    → الباسورد (مشفر دايماً)
name        → الاسم
phone       → رقم الموبايل
parentPhone → رقم ولي الأمر
governorate → المحافظة
gradeLevel  → الصف الدراسي (PREPARATORY_1 مثلاً)
role        → الدور (STUDENT افتراضي)
tenantId    → الأكاديمية اللي تابعها

العلاقات:
enrollments[]    → الكورسات اللي مشترك فيها
quizResults[]    → نتائج اختباراته
lessonProgress[] → تقدمه في المحاضرات
walletBalance    → رصيد المحفظة (0 افتراضي)
walletTransactions[] → معاملاته
liveSessions[]   → الحصص اللايف
```

#### 3. `Course` (الكورس)
```
id          → رقم تعريفي
title       → اسم الكورس
description → وصف الكورس
thumbnail   → صورة غلاف الكورس (URL)
price       → سعر الكورس (0 مجاني افتراضي)
isPublished → هل منشور للطلاب؟ (false افتراضي)
tenantId    → تابع لأي أكاديمية
gradeLevel  → الصف الدراسي المستهدف
lessons[]   → المحاضرات
enrollments[] → الطلاب المشتركين
liveSessions[] → الحصص اللايف
```

#### 4. `Lesson` (المحاضرة)
```
id            → رقم تعريفي
title         → عنوان المحاضرة
description   → وصف المحاضرة
order         → ترتيب المحاضرة في الكورس (0 افتراضي)
courseId      → تابعة لأي كورس
videoProvider → مزود الفيديو (VDOCIPHER أو YOUTUBE إلخ)
videoId       → رقم الفيديو عند المزود
videoDuration → مدة الفيديو بالثواني
pdfUrl        → رابط ملف PDF مرفق
pdfTitle      → عنوان الـ PDF
isFree        → هل المحاضرة مجانية؟ (false افتراضي)
dripDelay     → عدد أيام الانتظار قبل فتح المحاضرة بعد الاشتراك
quizzes[]     → الاختبارات المرتبطة
lessonProgress[] → تتبع تقدم الطلاب
```

#### 5. `Enrollment` (اشتراك الطالب في كورس)
```
id        → رقم تعريفي
userId    → الطالب
courseId  → الكورس
progress  → نسبة إتمام الكورس (0-100%)
createdAt → تاريخ الاشتراك

[userId + courseId] معاً فريدان → الطالب مينفعش يشترك مرتين في نفس الكورس
```

#### 6. `Quiz` (الاختبار)
```
id        → رقم تعريفي
title     → عنوان الاختبار
lessonId  → مرتبط بأي محاضرة
questions → أسئلة الاختبار (JSON مرن)
results[] → نتائج الطلاب
```

#### 7. `QuizResult` (نتيجة الاختبار)
```
userId    → الطالب
quizId    → الاختبار
score     → الدرجة
passed    → هل نجح؟
```

#### 8. `TeacherRequest` (طلب تسجيل مدرس)
```
name        → اسم المدرس
email       → بريده (فريد)
phone       → رقم موبايله
password    → الباسورد (بيتشفر قبل الحفظ)
subject     → المادة
grades      → الصفوف (JSON)
domain      → الرابط الفرعي المطلوب
idCardUrl   → صورة الكارنيه
serviceType → نوع الخدمة (PLATFORM_ONLY أو PLATFORM_WITH_STUDIO)
status      → حالة الطلب (PENDING افتراضي)
adminNotes  → ملاحظات الأدمن (سبب الرفض مثلاً)
```

#### 9. `LessonProgress` (تتبع تقدم الطالب في المحاضرة)
```
userId      → الطالب
lessonId    → المحاضرة
isCompleted → هل أنهاها؟ (false افتراضي)

[userId + lessonId] معاً فريدان
```

#### 10. `WalletTransaction` (معاملة المحفظة)
```
amount   → المبلغ
type     → نوع المعاملة (DEPOSIT إيداع / PURCHASE شراء)
status   → الحالة (PENDING افتراضي)
proofUrl → صورة إثبات التحويل
userId   → صاحب المعاملة
courseId → لو كانت شراء كورس
tenantId → المدرس اللي بيشحن ليه
adminNote → ملاحظة الأدمن
```

#### 11. `Plan` (خطط الاشتراك)
```
name        → اسم الخطة
description → وصفها
price       → سعرها
duration    → مدتها بالأيام (30 افتراضي)
features    → المميزات (JSON مصفوفة نصوص)
isActive    → مفعلة؟
isPopular   → هل دي الأكثر شيوعاً؟
```

#### 12. `LiveSession` (حصة لايف)
```
title       → عنوان الحصة
description → وصفها
teacherId   → المدرس
courseId    → الكورس
scheduledAt → موعد الحصة
status      → الحالة (SCHEDULED | LIVE | ENDED)
roomId      → رقم الغرفة في Agora (فريد)
tenantId    → الأكاديمية
```

#### 13. `ProgrammingInstructor` (مدرب البرمجة)
```
name           → الاسم
title          → المسمى الوظيفي
specialization → التخصص
bio            → نبذة مختصرة
photoUrl       → صورة المدرب
skills[]       → المهارات
githubUrl      → رابط GitHub
linkedinUrl    → رابط LinkedIn
displayOrder   → ترتيب الظهور
isActive       → نشط؟
```

#### 14. `LiveLesson` (درس لايف YouTube)
```
title     → عنوان الدرس
youtubeId → رقم الفيديو على YouTube
isLive    → هل لايف الآن؟
```

---

## ثالثاً: نقطة البداية `src/main.ts`

```typescript
import { NestFactory } from '@nestjs/core';
// استيراد NestFactory لإنشاء التطبيق

import { AppModule } from './app.module';
// استيراد الوحدة الرئيسية

import { Request, Response, NextFunction } from 'express';
// أنواع البيانات لـ middleware

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // إنشاء التطبيق من AppModule

  // ─── CORS (Cross-Origin Resource Sharing) ───
  // بيسمح للـ Frontend يتكلم مع الـ Backend
  // المشكلة: المتصفح بيرفض الطلبات من domain مختلف بدون إذن
  
  app.use((req: Request, res: Response, next: NextFunction) => {
    const allowedOrigins = [
      'https://www.alshateracademy.com',
      'https://alshateracademy.com',
      'http://localhost:3000',
    ];
    // قائمة الـ origins المسموح بيها

    const origin = req.headers.origin || '';
    // نجيب الـ origin من الـ request header

    const isSubdomain = /\.alshateracademy\.com$/.test(origin);
    // نتحقق هل ده subdomain من موقعنا؟ (مثل: ahmed.alshateracademy.com)

    if (allowedOrigins.includes(origin) || isSubdomain) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      // لو Origin مسموح بيه، نوافق عليه
    }

    res.setHeader('Access-Control-Allow-Credentials', 'true');
    // السماح بإرسال الـ cookies و credentials

    res.setHeader('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS');
    // السماح لكل أنواع الـ HTTP methods

    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
    // السماح لهذه الـ headers في الطلبات

    res.setHeader('Access-Control-Max-Age', '86400');
    // الـ browser يحفظ هذه الأذونات يوم كامل (86400 ثانية)

    if (req.method === 'OPTIONS') {
      res.status(200).end();
      return;
      // الـ OPTIONS (preflight) هو طلب استطلاعي بيبعته المتصفح قبل الطلب الحقيقي
      // نرد عليه بـ 200 OK فوراً بدون ما يدخل الـ guards
    }

    next();
    // كمّل للـ middleware أو الـ controller الجاي
  });

  app.enableCors({...});
  // backup CORS config في NestJS نفسه (طبقة تانية للأمان)

  const port = process.env.PORT || 4000;
  // البورت من متغيرات البيئة أو 4000 افتراضياً

  await app.listen(port, '0.0.0.0');
  // استمع على كل الـ interfaces (مش localhost بس)
  // '0.0.0.0' مهم للـ deployment على Railway/Render
}

bootstrap();
// شغّل التطبيق
```

---

## رابعاً: الوحدة الرئيسية `src/app.module.ts`

```typescript
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // تحميل متغيرات البيئة من ملف .env
    // isGlobal: true → متاح في كل مكان بدون ما تعمل import في كل module

    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    // بيعرض ملفات الـ uploads folder على الرابط /uploads/...
    // يعني لو رفعت صورة في uploads/photo.jpg، تقدر تشوفها على /uploads/photo.jpg

    PrismaModule,     // قاعدة البيانات
    TenantsModule,    // الأكاديميات والمدرسين
    AuthModule,       // تسجيل الدخول
    UsersModule,      // المستخدمين
    CoursesModule,    // الكورسات
    LessonsModule,    // المحاضرات
    QuizzesModule,    // الاختبارات
    EnrollmentsModule, // الاشتراكات
    UploadsModule,    // رفع الملفات
    VideoModule,      // الفيديوهات
    CertificatesModule, // الشهادات
    PaymentsModule,   // الدفع
    AdminModule,      // لوحة الأدمن
    WalletModule,     // المحفظة الإلكترونية
    PlansModule,      // خطط الاشتراك
    LiveSessionsModule, // الحصص اللايف
    BotsModule,       // بوتات التيليجرام
    SchedulerModule,  // المهام المجدولة
    IndexingModule,   // SEO و Google Indexing
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

---

## خامساً: خدمة قاعدة البيانات `src/prisma/prisma.service.ts`

```typescript
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  // PrismaService بترّث من PrismaClient → يعني عندها كل دوال قاعدة البيانات
  // OnModuleInit → بتتنفذ لما الـ module يبدأ
  // OnModuleDestroy → بتتنفذ لما الـ module ينهي

  constructor(config: ConfigService) {
    super();
    // super() اللازمة لأننا بنرث من PrismaClient
  }

  async onModuleInit() {
    try {
      await this.$connect();
      // اتصل بقاعدة البيانات عند البداية
    } catch (e) {
      console.error('Prisma connection bypassed for local testing', e.message);
      // لو فشل الاتصال (مثلاً في التطوير المحلي)، ما بنوقفش التطبيق
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    // افصل من قاعدة البيانات لما التطبيق يوقف (للـ cleanup)
  }
}
```

---

## سادساً: المصادقة `src/auth/`

### أ. JWT Strategy `src/auth/jwt.strategy.ts`

```typescript
// JWT = JSON Web Token
// ده "البطاقة الشخصية" الرقمية اللي بنديها للمستخدم بعد تسجيل الدخول
// في كل request تاني، المستخدم بيبعت البطاقة دي لإثبات إنه هو

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // اقرأ الـ JWT من الـ Authorization header
      // الشكل: Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

      ignoreExpiration: false,
      // لا تتجاهل انتهاء صلاحية الـ token

      secretOrKey: process.env.JWT_SECRET || 'secretKey',
      // المفتاح السري للتشفير (من ملف .env)
    });
  }

  async validate(payload: any) {
    // بعد التحقق من الـ signature، ادّي هذه البيانات للـ request
    return {
      userId: payload.sub,       // رقم المستخدم
      username: payload.username, // بريده الإلكتروني
      role: payload.role,        // دوره (STUDENT/TEACHER/SUPER_ADMIN)
      tenantId: payload.tenantId, // أكاديميته
    };
  }
}
```

### ب. Auth Service `src/auth/auth.service.ts`

```typescript
async validateUser(email: string, pass: string) {
  // التحقق من بيانات المستخدم قبل تسجيل الدخول
  
  if (!email || typeof email !== 'string' || !pass || typeof pass !== 'string') {
    return null;
    // التحقق الأساسي من صحة البيانات
  }

  const user = await this.usersService.findOne(email);
  // ابحث عن المستخدم بالبريد أو الموبايل

  if (user && user.password && (await bcrypt.compare(pass, user.password))) {
    // bcrypt.compare بتقارن الباسورد المدخل مع الهاش المحفوظ
    const { password, ...result } = user;
    return result;
    // ارجع بيانات المستخدم بدون الباسورد (للأمان)
  }
  return null;
}

async login(user: any) {
  const payload = {
    username: user.email,
    sub: user.id,        // sub = subject (معيار JWT)
    role: user.role,
    tenantId: user.tenantId,
  };
  return {
    access_token: this.jwtService.sign(payload),
    // إنشاء الـ JWT Token المشفر
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      parentPhone: user.parentPhone,
      governorate: user.governorate,
      role: user.role,
      tenantId: user.tenantId,
      gradeLevel: user.gradeLevel,
    },
    // إرجاع بيانات المستخدم للـ frontend
  };
}

async register(registerDto: any) {
  const user = await this.usersService.findOne(registerDto.email);
  if (user) {
    throw new UnauthorizedException('User already exists');
    // لو البريد موجود، ارفض التسجيل
  }

  const { subdomain, ...userData } = registerDto;
  if (subdomain) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { subdomain: subdomain.toLowerCase() }
    });
    if (tenant) {
      userData.tenantId = tenant.id;
      // لو الطالب سجّل من خلال صفحة مدرس معين، ربطه بيه تلقائياً
    }
  }
  return this.usersService.create(userData);
}

async createTeacherRequest(dto: any) {
  // طلب تسجيل مدرس جديد (محتاج موافقة أدمن)
  
  const existingUser = await this.usersService.findOne(dto.email);
  if (existingUser) throw new BadRequestException('User with this email already exists');
  // البريد موجود من قبل؟ ارفض

  const existingRequest = await this.prisma.teacherRequest.findUnique({
    where: { email: dto.email }
  });
  if (existingRequest) throw new BadRequestException('A request with this email already exists');
  // في طلب معلق بنفس البريد؟ ارفض

  const hashedPassword = await bcrypt.hash(dto.password, 10);
  // شفّر الباسورد بـ 10 rounds (التوازن بين الأمان والسرعة)

  return await this.prisma.teacherRequest.create({
    data: {
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      password: hashedPassword, // الباسورد المشفر
      subject: dto.subject,
      grades: dto.grades,
      domain: dto.domain,
      idCardUrl: dto.idCardUrl,
      serviceType: dto.serviceType
    }
  });
  // احفظ الطلب بانتظار مراجعة الأدمن
}
```

### ج. Auth Controller `src/auth/auth.controller.ts`

```typescript
@Controller('auth')
// كل الـ routes بتبدأ بـ /auth

@Post('login')
// POST /auth/login
async login(@Body() loginDto: any) {
  const user = await this.authService.validateUser(loginDto.email, loginDto.password);
  if (!user) {
    throw new UnauthorizedException('فشل تسجيل الدخول...');
  }
  return this.authService.login(user);
}

@Post('register')
// POST /auth/register
async register(@Body() registerDto: any) {
  return this.authService.register(registerDto);
}

@Post('teacher-request')
// POST /auth/teacher-request
async teacherRequest(@Body() dto: any) {
  return this.authService.createTeacherRequest(dto);
}

@UseGuards(AuthGuard('jwt'))
@Get('profile')
// GET /auth/profile (محتاج token)
getProfile(@Request() req: any) {
  return req.user;
  // الـ JWT Strategy بتحط بيانات المستخدم في req.user تلقائياً
}
```

---

## سابعاً: المستخدمين `src/users/users.service.ts`

```typescript
async create(data: Prisma.UserCreateInput): Promise<User> {
  const hashedPassword = await bcrypt.hash(data.password, 10);
  // شفّر الباسورد دايماً قبل الحفظ
  
  return this.prisma.user.create({
    data: {
      ...data,
      password: hashedPassword,
    },
  });
}

async findOne(email: string): Promise<User | null> {
  return this.prisma.user.findFirst({
    where: {
      OR: [
        { email: email },
        { phone: email },
        // الـ student_XXX@alshateracademy.com format للطلاب القدامى
        { email: `student_${email}@alshateracademy.com` },
        { phone: email.replace('student_', '').replace('@alshateracademy.com', '') }
      ]
    }
  });
  // بنبحث بالبريد الإلكتروني أو الموبايل
  // دعم أشكال مختلفة للـ email القديمة
}
```

---

## ثامناً: الأكاديميات `src/tenants/tenants.service.ts`

```typescript
async create(data: Prisma.TenantCreateInput): Promise<Tenant> {
  const tenant = await this.prisma.tenant.create({ data });
  if (tenant.subdomain) {
    this.indexing.notifyTeacher(tenant.subdomain, tenant.id).catch(() => {});
    // لما تنشئ أكاديمية جديدة، أعلم Google فوراً عشان تُفهرس الصفحة
    // .catch(() => {}) → لو فشل الإعلام، متوقفش الـ response
  }
  return tenant;
}

async findBySubdomain(subdomain: string) {
  // ابحث عن الأكاديمية بالسابدومين
  // بيجيب: بيانات الأكاديمية + أحدث 6 كورسات منشورة + بيانات المدرس
  const tenant = await this.prisma.tenant.findUnique({
    where: { subdomain },
    include: {
      courses: {
        where: { isPublished: true },
        select: { id, title, thumbnail, price, gradeLevel },
        orderBy: { createdAt: 'desc' },
        take: 6,      // آخر 6 كورسات بس
      },
      users: {
        where: { role: 'TEACHER' }, // المدرس فقط
        select: { id, name, email },
        take: 1,
      }
    }
  });
  const { users, ...rest } = tenant as any;
  return { ...rest, teacher: users?.[0] || null };
  // بنحوّل users[0] لـ teacher لسهولة الاستخدام في الـ Frontend
}

async findPublicTeachers() {
  // ارجع كل المدرسين النشطين للصفحة الرئيسية
  return this.prisma.tenant.findMany({
    where: { isActive: true },
    select: { id, name, subdomain, logoUrl, subject, grades, primaryColor },
  });
}
```

---

## تاسعاً: الكورسات `src/courses/`

### الـ Service

```typescript
async create(createCourseDto, userId?) {
  if (!createCourseDto.tenantId && userId) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.tenantId) {
      createCourseDto.tenantId = user.tenantId;
      // لو المدرس ما بعتش tenantId، جيبه من بياناته تلقائياً
    }
  }
  return this.prisma.course.create({ data: renderData(createCourseDto) });
}

async findAll(tenantId?) {
  const where = tenantId ? { tenantId } : {};
  // لو في tenantId: جيب كورسات هذه الأكاديمية بس
  // لو مفيش: جيب كل الكورسات (للأدمن)
  return this.prisma.course.findMany({
    where,
    include: { lessons: true }  // اجلب المحاضرات مع الكورسات
  });
}

async findOne(id: string) {
  // للعرض العام - بيخفي videoId لحماية المحتوى
  const course = await this.prisma.course.findUnique({
    where: { id },
    include: {
      lessons: {
        select: {
          id, title, description, order, dripDelay, isFree,
          // ⚠️ videoId & videoProvider محذوفان عمداً - حماية المحتوى المدفوع
        }
      }
    }
  });
}

async findOneForPlayer(courseId: string, userId: string) {
  // للمشغّل - بيرجع كل بيانات الفيديو - للمشتركين بس
  
  const course = await this.prisma.course.findUnique({
    where: { id: courseId },
    include: { lessons: true } // ← هنا بييجي videoId
  });

  const coursePrice = Number(course.price ?? 0);
  if (coursePrice > 0) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } }
    });
    if (!enrollment) {
      throw new ForbiddenException('You must be enrolled to access this content.');
      // لو مش مشترك في كورس مدفوع، ارفض
    }
  }
  return course;
}

async getProgress(courseId: string, userId: string) {
  // احسب نسبة تقدم الطالب في الكورس
  const course = await this.prisma.course.findUnique({
    where: { id: courseId },
    include: { lessons: { select: { id: true } } }
  });
  
  const lessonIds = course.lessons.map(l => l.id);
  
  const progress = await this.prisma.lessonProgress.findMany({
    where: {
      userId,
      lessonId: { in: lessonIds },
      isCompleted: true        // المحاضرات المكتملة بس
    }
  });
  return progress;
}
```

### الـ Controller (نقاط الـ API)

```
POST   /courses          → إنشاء كورس (محتاج JWT)
GET    /courses          → جلب كل الكورسات (اختياري: ?tenantId=xxx)
GET    /courses/teacher  → كورسات المدرس (محتاج JWT)
GET    /courses/:id      → كورس واحد (بيانات عامة بدون videoId)
PATCH  /courses/:id      → تعديل كورس (محتاج JWT)
DELETE /courses/:id      → حذف كورس (محتاج JWT)
GET    /courses/:id/progress → تقدم الطالب (محتاج JWT)
GET    /courses/:id/player   → بيانات المشغل الكاملة (محتاج JWT + اشتراك)
```

---

## عاشراً: المحاضرات `src/lessons/lessons.service.ts`

```typescript
async create(createLessonDto) {
  const lesson = await this.prisma.lesson.create({
    data: createLessonDto,
    include: {
      course: { include: { tenant: true } },
      // اجلب الكورس والأكاديمية عشان نعرف بيانات المدرس
    },
  });

  if (lesson.course) {
    const tenant = lesson.course.tenant;
    this.notifications.notifyNewLesson({
      lessonTitle: lesson.title,
      teacherName: tenant?.name || 'مدرس',
      subject: tenant?.subject || null,
      gradeLevel: lesson.course.gradeLevel || null,
      courseTitle: lesson.course.title,
    }).catch(() => {});
    // ابعت إشعار على قناة التيليجرام إن فيه محاضرة جديدة
    // .catch → متأثرش على الـ response لو فشل الإرسال
  }
  return lesson;
}

async complete(lessonId: string, userIdArg: string) {
  // الطالب أنهى المحاضرة

  const progress = await this.prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId: userIdArg, lessonId } },
    update: { isCompleted: true },
    create: { userId: userIdArg, lessonId, isCompleted: true },
    // upsert = update إذا موجود، create إذا مش موجود
  });

  // احسب نسبة التقدم الكلية في الكورس
  const totalCourseLessons = await this.prisma.lesson.count({
    where: { courseId: lesson.courseId }
  });

  const completedLessons = await this.prisma.lessonProgress.count({
    where: { userId: userIdArg, isCompleted: true, lesson: { courseId: lesson.courseId } }
  });

  const courseProgress = Math.round((completedLessons / totalCourseLessons) * 100);

  await this.prisma.enrollment.updateMany({
    where: { userId: userIdArg, courseId: lesson.courseId },
    data: { progress: Math.min(courseProgress, 100) }
    // Math.min → ما تتعدّاش 100%
  });
  return progress;
}
```

---

## الحادي عشر: اشتراكات الطلاب `src/enrollments/enrollments.service.ts`

```typescript
async create(userId: string, courseId: string) {
  const existing = await this.prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } }
  });
  if (existing) throw new BadRequestException('User already enrolled');
  // لو مشترك قبل كده، ارفض

  const user = await this.prisma.user.findUnique({ where: { id: userId } });
  const course = await this.prisma.course.findUnique({ where: { id: courseId } });

  if (user && !user.tenantId && course && course.tenantId) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { tenantId: course.tenantId }
    });
    // لو الطالب مش مرتبط بأكاديمية، ربطه بأكاديمية الكورس تلقائياً
  }

  return this.prisma.enrollment.create({
    data: { userId, courseId },
    include: { course: true }
  });
}

async findMyEnrollments(userId: string) {
  return this.prisma.enrollment.findMany({
    where: { userId },
    include: { course: true },
    orderBy: { createdAt: 'desc' }
    // أحدث اشتراكات أولاً
  });
}

async checkEnrollment(userId: string, courseId: string) {
  const enrollment = await this.prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } }
  });
  return enrollment;
  // null = مش مشترك، object = مشترك (مش error)
}
```

---

## الثاني عشر: الدفع `src/payments/payments.service.ts`

```typescript
constructor(...) {
  const secretKey = this.configService.get('STRIPE_SECRET_KEY');
  if (secretKey) {
    this.stripe = new Stripe(secretKey, { apiVersion: '2024-06-20' });
    // إنشاء Stripe client لو في مفتاح
  } else {
    console.warn('STRIPE_SECRET_KEY not configured');
    // في وضع التطوير، ممكن يشتغل بدون Stripe
  }
}

async createCheckoutSession(userId: string, courseId: string) {
  if (!this.stripe) {
    // وضع التطوير: Mock Checkout بدون Stripe حقيقي
    return {
      url: `${frontendUrl}/enroll/success?session_id=mock_session_${Date.now()}&course_id=${courseId}&mock=true`
    };
  }

  const course = await this.prisma.course.findUnique({ where: { id: courseId } });
  
  if (Number(course.price) === 0) {
    return { url: `${frontendUrl}/enroll/success?course_id=${courseId}&free=true` };
    // كورس مجاني → ادّيه مباشرة بدون دفع
  }

  const session = await this.stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'usd',
        product_data: {
          name: course.title,
          description: course.description?.substring(0, 255), // Stripe بيحد الوصف
          images: course.thumbnail ? [course.thumbnail] : [],
        },
        unit_amount: Math.round(Number(course.price) * 100),
        // Stripe بيحسب بالـ cents (1$ = 100 cents)
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${frontendUrl}/enroll/success?session_id={CHECKOUT_SESSION_ID}&course_id=${courseId}`,
    // الرابط اللي هيرجع عليه بعد الدفع الناجح
    cancel_url: `${frontendUrl}/courses/${courseId}?canceled=true`,
    // الرابط لو ألغى الدفع
    metadata: { userId, courseId },
    // بيانات إضافية نبعتها مع الجلسة للتحقق بعدين
  });
  return { url: session.url };
}

async verifySession(sessionId: string) {
  if (sessionId.startsWith('mock_session_')) return true;
  // Mock sessions دايماً verified

  const session = await this.stripe.checkout.sessions.retrieve(sessionId);
  return session.payment_status === 'paid';
  // تحقق من Stripe إن الدفع اتم فعلاً
}
```

---

## الثالث عشر: لوحة الأدمن `src/admin/admin.service.ts`

```typescript
async getStats(currentUser?) {
  // إحصائيات مختلفة حسب دور المستخدم
  // TEACHER: يشوف إحصائيات أكاديميته بس
  // SUPER_ADMIN: يشوف كل شيء
  
  const totalUsers = إجمالي المستخدمين
  const totalCourses = إجمالي الكورسات
  const totalEnrollments = إجمالي الاشتراكات
  const estimatedRevenue = إجمالي الإيرادات التقديرية
  // الإيراد = مجموع (سعر الكورس × عدد المشتركين)
}

async approveTeacherRequest(requestId: string) {
  // موافقة على طلب مدرس جديد - خطوات:
  
  1. جيب الطلب وتحقق إنه PENDING
  2. شيّل الحروف الغير مسموح بيها من السابدومين
     subdomain = request.domain.toLowerCase().replace(/[^a-z-]/g, '')
  3. تحقق إن السابدومين مش موجود من قبل
  4. تحقق إن البريد مش مسجل من قبل
  5. أنشئ Tenant (الأكاديمية)
  6. أنشئ User (المدرس) بالباسورد المشفر من الطلب
  7. حدّث الطلب لـ APPROVED
}

async deleteTenant(tenantId: string) {
  // حذف أكاديمية كاملة بكل بياناتها - الترتيب مهم!
  // لازم تحذف العلاقات قبل الجداول الأساسية
  
  1. احذف الاشتراكات المرتبطة بمستخدمي الأكاديمية
  2. احذف نتائج الاختبارات
  3. احذف الاختبارات
  4. احذف تقدم الدروس
  5. احذف معاملات المحفظة
  6. احذف الدروس
  7. احذف الكورسات
  8. احذف المستخدمين
  9. احذف الأكاديمية نفسها
}

async factoryReset() {
  // إعادة ضبط المصنع - بيمسح كل شيء ما عدا SUPER_ADMIN
  // خطير جداً! بس مفيد في التطوير
}
```

---

## الرابع عشر: المهام المجدولة `src/scheduler/`

### أ. SMS Service `src/scheduler/sms.service.ts`

```typescript
// Twilio هو خدمة إرسال SMS عبر الإنترنت

constructor() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const apiKeySid = process.env.TWILIO_API_KEY_SID;
  const apiKeySecret = process.env.TWILIO_API_KEY_SECRET;
  this.fromNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!credentials) {
    // في وضع التطوير: اطبع الرسالة بدون إرسال
    return;
  }
  this.client = require('twilio')(apiKeySid, apiKeySecret, { accountSid });
}

async sendSms(to: string, message: string): Promise<boolean> {
  const normalizedTo = this.normalizeEgyptianPhone(to);
  // حوّل الرقم للصيغة الدولية

  if (!this.client) {
    console.log(`[SMS - DEV MODE] To: ${normalizedTo}\nMessage: ${message}`);
    return true; // في التطوير، نقول إن النجاح تم
  }

  await this.client.messages.create({
    from: this.fromNumber,
    to: normalizedTo,
    body: message,
  });
}

private normalizeEgyptianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, ''); // شيل كل حاجة غير أرقام
  if (digits.startsWith('20')) return `+${digits}`;  // 201234567890 → +201234567890
  if (digits.startsWith('0')) return `+20${digits.slice(1)}`; // 01234567890 → +201234567890
  return `+20${digits}`; // 1234567890 → +201234567890
}
```

### ب. Notifications Service `src/scheduler/notifications.service.ts`

```typescript
// بيبعت إشعارات على قناة التيليجرام @elshateracademy

const ENCOURAGING_MESSAGES = [
  '🔥 الفرصة دي مش هتيجي تاني! افتحوا المحاضرة دلوقتي!',
  // ... 7 رسائل تشجيعية مختلفة
];

async notifyNewLesson(params) {
  // لما مدرس يضيف محاضرة جديدة، ابعت إشعار على القناة
  
  const encouraging = ENCOURAGING_MESSAGES[Math.floor(Math.random() * length)];
  // اختار رسالة تشجيعية عشوائية كل مرة

  const message = `📚 محاضرة جديدة نزلت!
    👨‍🏫 المدرس: ${teacherName}
    📖 المادة: ${subject}
    🎓 الصف: ${gradeText}
    📝 المحاضرة: ${lessonTitle}
    ${encouraging}`;

  await this.bot.sendMessage(CHANNEL_ID, message, { parse_mode: 'Markdown' });
}

private formatGrade(gradeLevel: string | null): string {
  // تحويل PREPARATORY_1 → "الصف الأول الإعدادي"
  const map = {
    PREPARATORY_1: 'الصف الأول الإعدادي',
    SECONDARY_3: 'الصف الثالث الثانوي',
    // ... بقية الصفوف
  };
  return map[gradeLevel] || gradeLevel;
}
```

### ج. Scheduler Service `src/scheduler/scheduler.service.ts`

```typescript
// المهام المجدولة - الـ Cron Jobs

// ─── إعدادات ───
const ALERT_BOT_TOKEN = 'token...';   // Bot Token
const CHANNEL_ID = '@elshateracademy'; // قناة التيليجرام
const LATE_THRESHOLD_DAYS = 3; // 3 أيام بدون مذاكرة = متأخر

// ─── رسائل التحفيز ───
// رسالة مختلفة لكل ساعة في اليوم (0-23)
private readonly motivationalMessages = {
  0: `🌙 الدنيا هس هس.. وأنت الوحش اللي صاحي!...`,
  6: `☀️ صباح النور يا أبطال!...`,
  21: `🕌 أذان العشاء.. صلّي وارجع!...`,
  // ... رسالة لكل ساعة
};

// ─── Cron Job 1: كل يوم الساعة 8 صباحاً ───
@Cron('0 8 * * *', { timeZone: 'Africa/Cairo' })
async checkLateStudents() {
  // ابحث عن الطلاب المتأخرين
  const lateStudents = await this.findLateStudents();
  
  if (lateStudents.length) {
    await this.sendChannelAlert(lateStudents);
    // ابعت تنبيه على القناة بأسماء الطلاب المتأخرين (مُموَّهة)
    
    // سجّل وقت التنبيه لكل طالب في الذاكرة المؤقتة
    for (const s of lateStudents) {
      if (!this.notifiedStudents.has(s.userId)) {
        this.notifiedStudents.set(s.userId, now);
      }
    }
  }
}

// ─── Cron Job 2: منتصف الليل - جدولة رسالة الفجر ───
@Cron('0 0 * * *', { timeZone: 'Africa/Cairo' })
scheduleFajrMessage() {
  // احسب وقت الفجر بدقة (مش وقت ثابت)
  const params = CalculationMethod.Egyptian(); // طريقة الحساب المصرية
  const prayerTimes = new PrayerTimes(cairoCoords, new Date(), params);
  const fajrTime = prayerTimes.fajr; // وقت الفجر الحقيقي
  
  const msUntilFajr = fajrTime.getTime() - now.getTime();
  this.fajrTimeout = setTimeout(() => this.sendFajrAlert(), msUntilFajr);
  // اضبط timer يبعت الرسالة بالضبط وقت الفجر
}

// ─── Cron Job 3: كل ساعة - رسالة تحفيزية ───
@Cron('0 * * * *', { timeZone: 'Africa/Cairo' })
async sendMotivationalMessage() {
  const hour = parseInt(Intl.DateTimeFormat({ timeZone: 'Africa/Cairo', hour12: false }).format(new Date()));
  // الساعة بتوقيت القاهرة (مش UTC)
  
  const message = this.motivationalMessages[hour] ?? this.defaultMotivationalMessage;
  await this.bot.sendMessage(CHANNEL_ID, message, { parse_mode: 'Markdown' });
}

// ─── Cron Job 4: كل يوم الساعة 9 مساءً - SMS لأولياء الأمور ───
@Cron('0 21 * * *', { timeZone: 'Africa/Cairo' })
async sendSmsToParents() {
  const enrollments = await this.prisma.enrollment.findMany({
    where: { progress: { lt: 100 } },  // الطلاب اللي لم يكملوا
    include: { user: { select: { name, parentPhone } } }
  });

  // ابعت SMS لولي أمر كل طالب
  const smsMessage = `إشعار من شاطر أكاديمي: تأخر الطالب/ ${student.name} عن موعد محاضرته...`;
  await this.sms.sendSms(student.parentPhone, smsMessage);
}

// ─── Cron Job 5: كل يوم الساعة 9 صباحاً - تصعيد SMS بعد 24 ساعة ───
@Cron('0 9 * * *', { timeZone: 'Africa/Cairo' })
async checkEscalation() {
  // الطلاب اللي أُعلن عنهم على القناة أمبارح ولسه مش ماشيين
  // ابعت SMS لأولياء أمورهم تاني كتصعيد
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  
  for (const [userId, notifiedAt] of this.notifiedStudents) {
    if (notifiedAt <= twentyFourHoursAgo) {
      const stillLate = await this.isStudentStillLate(userId);
      if (stillLate) {
        await this.sms.sendSms(student.parentPhone, escalationMsg);
      }
      this.notifiedStudents.delete(userId);
    }
  }
}

// ─── دالة البحث عن المتأخرين ───
private async findLateStudents(): Promise<LateStudent[]> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - LATE_THRESHOLD_DAYS);
  // قبل 3 أيام

  return enrollments.filter(e =>
    e.progress < 100 &&          // لم يكمل الكورس
    e.createdAt <= cutoffDate    // مشترك من أكتر من 3 أيام
  );
}

// ─── إرسال تنبيه القناة ───
private async sendChannelAlert(students: LateStudent[]) {
  let message = `🚨 تنبيه هام من إدارة شاطر أكاديمي\n\n`;
  for (const s of students) {
    const lastTwo = s.phone?.slice(-2) ?? '??';
    const maskedName = this.maskName(s.name); // "ياسين محمد" → "ياسين م."
    message += `📍 ${maskedName} (رقم آخره ${lastTwo}) — ${s.pendingLessons} درس\n`;
  }
  await this.bot.sendMessage(CHANNEL_ID, message);
}

// تمويه الاسم للخصوصية
private maskName(name: string): string {
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`;
  // "ياسين محمد علي" → "ياسين ع."
}
```

---

## الخامس عشر: الحصص اللايف `src/live-sessions/live-sessions.service.ts`

```typescript
// Agora هو مزود خدمة الفيديو اللايف

async create(data) {
  return this.prisma.liveSession.create({ data: { ...data, scheduledAt: new Date(data.scheduledAt) } });
}

async startSession(id, teacherId, tenantId, userRole?) {
  const session = await this.getSession(id, tenantId);
  const roomId = `room_${session.id}`; // ID فريد للغرفة
  
  return this.prisma.liveSession.update({
    where: { id },
    data: { status: 'LIVE', roomId }
  });
}

generateAgoraTokenStr(channelName, role, userAccount) {
  const appId = "18e2610f7681483b89eb2f46a2990cdd";
  const appCertificate = "81b1306ba5d5418ea61c0761dc9ed669";
  
  const expirationTimeInSeconds = 3600 * 2; // صلاحية 2 ساعة
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

  const agoraRole = role === 'publisher' ? RtcRole.PUBLISHER : RtcRole.SUBSCRIBER;
  // publisher = المدرس (بث)
  // subscriber = الطالب (مشاهدة)

  return RtcTokenBuilder.buildTokenWithUserAccount(
    appId, appCertificate, channelName, userAccount, agoraRole,
    expirationTimeInSeconds, privilegeExpiredTs
  );
  // ينشئ token مؤقت للانضمام للغرفة
}
```

---

## سادس عشر: الملخص العام لكيفية عمل النظام

```
1. المستخدم بيبعت request للـ Backend

2. main.ts بيستقبله ويمرره للـ middleware CORS
   → التحقق إن الـ request من مكان موثوق

3. الـ Router بيحدد الـ Controller المناسب
   (مثلاً POST /auth/login → AuthController)

4. لو الـ endpoint محمي بـ @UseGuards(AuthGuard('jwt'))
   → JwtStrategy بتتحقق من الـ token
   → لو صح، بتحط بيانات المستخدم في req.user

5. الـ Controller بياخد الـ request وبيمرره للـ Service

6. الـ Service بيعمل الـ business logic
   وبيتكلم مع Prisma

7. Prisma بيتكلم مع PostgreSQL

8. النتيجة ترجع: Service → Controller → HTTP Response
```

---

## سابع عشر: ملفات البيئة `.env`

```
DATABASE_URL       = رابط قاعدة PostgreSQL
JWT_SECRET         = المفتاح السري لتشفير الـ JWT
STRIPE_SECRET_KEY  = مفتاح Stripe للدفع
FRONTEND_URL       = رابط الـ Frontend
TWILIO_ACCOUNT_SID = حساب Twilio للـ SMS
TWILIO_API_KEY_SID = مفتاح Twilio API
TWILIO_API_KEY_SECRET = سر Twilio API
TWILIO_PHONE_NUMBER   = رقم الإرسال
```

---

## ملاحظات المطور المهمة

1. **bcrypt**: كل باسورد بيتشفر بـ 10 rounds قبل الحفظ - مستحيل تفكه
2. **JWT**: Token صالح 7 أيام افتراضياً - بعدها لازم تسجيل دخول جديد
3. **Multi-tenancy**: كل أكاديمية (Tenant) معزولة عن التانية
4. **Cron Jobs بتوقيت القاهرة**: كل المهام المجدولة بتتحسب بـ 'Africa/Cairo'
5. **الـ Soft Delete غير موجود**: الحذف دايماً نهائي - كن حذراً!
6. **videoId محمي**: مش بيتبعت في الـ public API - بس للمشتركين
7. **اسم الطالب مُموَّه** في تنبيهات القناة للخصوصية

---

*تم إنشاء هذا الملف بواسطة Antigravity AI لشرح باك إند شاطر أكاديمي*
*تاريخ الإنشاء: 2026-04-03*
