import {
    Injectable,
    BadRequestException,
    InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AiService {
    constructor(private prisma: PrismaService) {}

    // ========================================================
    // جلب إعدادات الـ AI الحالية
    // ========================================================
    async getConfig() {
        const config = await this.prisma.aiConfig.findFirst({
            where: { isActive: true },
            include: {
                tenant: {
                    select: { id: true, name: true, subdomain: true, subject: true },
                },
            },
        });
        return config;
    }

    // ========================================================
    // جلب كل المدرسين للقائمة المنسدلة في الأدمن
    // ========================================================
    async getTeachers() {
        return this.prisma.tenant.findMany({
            select: {
                id: true,
                name: true,
                subdomain: true,
                subject: true,
                logoUrl: true,
                isActive: true,
            },
            orderBy: { name: 'asc' },
        });
    }

    // ========================================================
    // توليد التصميم من Gemini وحفظه
    // ========================================================
    async generateAndSave(body: {
        tenantId?: string;
        teacherName: string;
        teacherSubject?: string;
        aiDescription: string;
        geminiApiKey?: string;
    }) {
        const { tenantId, teacherName, teacherSubject, aiDescription, geminiApiKey } = body;

        const apiKey =
            geminiApiKey?.trim() ||
            process.env.GEMINI_API_KEY ||
            '';

        if (!apiKey) {
            throw new BadRequestException(
                'مفتاح Gemini AI غير موجود. يرجى إدخاله أو إضافة GEMINI_API_KEY في إعدادات البيئة.',
            );
        }

        if (!teacherName || !aiDescription) {
            throw new BadRequestException('اسم المدرس والوصف مطلوبان');
        }

        // نحضر الإعداد القديم إذا كان موجوداً لنقوم بتحديثه (وللتمكن من إضافة تعديلات تراكمية)
        const existing = tenantId
            ? await this.prisma.aiConfig.findUnique({ where: { tenantId } })
            : await this.prisma.aiConfig.findFirst({ where: { tenantId: null } });

        const prompt = buildThemePrompt(
            teacherName, 
            teacherSubject || '', 
            aiDescription,
            existing?.generatedTheme
        );

        let generatedTheme: any = null;

        try {
            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({
                model: 'gemini-2.5-flash',
                generationConfig: {
                    temperature: 0.8,
                    maxOutputTokens: 2048,
                    responseMimeType: 'application/json',
                },
            });

            const result = await model.generateContent(prompt);
            const rawText = result.response.text();

            generatedTheme = extractJsonFromText(rawText);

            if (!generatedTheme) {
                throw new InternalServerErrorException(
                    'فشل استخراج JSON من رد Gemini. يرجى المحاولة مرة أخرى.',
                );
            }
        } catch (err: any) {
            if (
                err instanceof BadRequestException ||
                err instanceof InternalServerErrorException
            ) {
                throw err;
            }
            console.error('Gemini API Error:', err);

            // رسالة خطأ واضحة للمستخدم
            const msg = err?.message || '';
            if (msg.includes('API_KEY_INVALID') || msg.includes('API key not valid')) {
                throw new BadRequestException('مفتاح Gemini API غير صالح. تأكد من نسخه بشكل صحيح من Google AI Studio.');
            }
            if (msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED')) {
                throw new BadRequestException('تجاوزت الحد المجاني لـ Gemini. انتظر قليلاً أو استخدم مفتاح آخر.');
            }
            throw new InternalServerErrorException(
                `خطأ في الاتصال بـ Gemini AI: ${msg || 'خطأ غير معروف'}`,
            );
        }

        // حفظ أو تحديث في قاعدة البيانات (الإعداد existing تم جلبه مسبقاً)

        let savedConfig: any;
        const saveData = {
            teacherName,
            teacherSubject: teacherSubject || null,
            aiDescription,
            generatedTheme,
            claudeApiKey: apiKey, // نحفظ المفتاح في نفس الحقل
            isActive: true,
            lastGenerated: new Date(),
            tenantId: tenantId || null,
        };

        if (existing) {
            savedConfig = await this.prisma.aiConfig.update({
                where: { id: existing.id },
                data: saveData,
            });
        } else {
            savedConfig = await this.prisma.aiConfig.create({ data: saveData });
        }

        // تطبيق التصميم على التينانت تلقائياً لو فيه tenantId
        if (tenantId && generatedTheme) {
            await applyThemeToTenant(this.prisma, tenantId, generatedTheme);
        }

        return {
            success: true,
            message: 'تم توليد وحفظ التصميم بنجاح! 🎨',
            config: savedConfig,
            generatedTheme,
        };
    }

    // ========================================================
    // رفع ملف JSON يدوي وتطبيقه دون الحاجة للذكاء الاصطناعي
    // ========================================================
    async uploadAndSaveJSON(body: {
        tenantId?: string;
        teacherName: string;
        teacherSubject?: string;
        jsonTheme: any;
    }) {
        const { tenantId, teacherName, teacherSubject, jsonTheme } = body;

        if (!teacherName || !jsonTheme) {
            throw new BadRequestException('اسم المدرس وملف الـ JSON مطلوبان');
        }

        const existing = tenantId
            ? await this.prisma.aiConfig.findUnique({ where: { tenantId } })
            : await this.prisma.aiConfig.findFirst({ where: { tenantId: null } });

        let savedConfig: any;
        const saveData = {
            teacherName,
            teacherSubject: teacherSubject || null,
            aiDescription: 'مرفوع يدوياً عبر ملف JSON',
            generatedTheme: jsonTheme,
            claudeApiKey: 'uploaded_manual',
            isActive: true,
            lastGenerated: new Date(),
            tenantId: tenantId || null,
        };

        if (existing) {
            savedConfig = await this.prisma.aiConfig.update({
                where: { id: existing.id },
                data: saveData,
            });
        } else {
            savedConfig = await this.prisma.aiConfig.create({ data: saveData });
        }

        // تطبيق التصميم على التينانت
        if (tenantId && jsonTheme) {
            await applyThemeToTenant(this.prisma, tenantId, jsonTheme);
        }

        return {
            success: true,
            message: 'تم رفع وتطبيق ملف التصميم بنجاح! 🚀',
            config: savedConfig,
            generatedTheme: jsonTheme,
        };
    }

    // ========================================================
    // رفع HTML مخصص كامل وتطبيقه مباشرة على صفحة المدرس
    // ========================================================
    async uploadCustomHtml(body: {
        tenantId: string;
        htmlContent: string;
        pageName?: string;
    }) {
        const { tenantId, htmlContent, pageName } = body;

        if (!tenantId) {
            throw new BadRequestException('يجب اختيار مدرس أولاً');
        }
        if (!htmlContent || typeof htmlContent !== 'string') {
            throw new BadRequestException('محتوى HTML مطلوب');
        }

        // جلب الـ themeConfig الحالي للمدرس
        const tenant = await this.prisma.tenant.findUnique({
            where: { id: tenantId },
            select: { themeConfig: true },
        });

        const currentConfig = (tenant?.themeConfig as any) || {};

        // حفظ الـ HTML في themeConfig مع الاحتفاظ ببقية الإعدادات
        await this.prisma.tenant.update({
            where: { id: tenantId },
            data: {
                themeConfig: {
                    ...currentConfig,
                    customHtml: htmlContent,
                    customHtmlName: pageName || 'custom-page',
                    customHtmlUploadedAt: new Date().toISOString(),
                },
            },
        });

        return {
            success: true,
            message: `تم رفع التصميم المخصص "${pageName || 'custom-page'}" بنجاح! 🚀 الصفحة جاهزة الآن.`,
        };
    }

    // ========================================================
    // حذف HTML المخصص والرجوع للـ template الافتراضي
    // ========================================================
    async removeCustomHtml(tenantId: string) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { id: tenantId },
            select: { themeConfig: true },
        });

        const currentConfig = (tenant?.themeConfig as any) || {};
        const { customHtml: _, customHtmlName: __, customHtmlUploadedAt: ___, ...rest } = currentConfig;

        await this.prisma.tenant.update({
            where: { id: tenantId },
            data: { themeConfig: rest },
        });

        return { success: true, message: 'تم حذف التصميم المخصص والرجوع للـ template الافتراضي' };
    }

    // ========================================================
    // حذف الإعداد
    // ========================================================
    async deleteConfig(id: string) {
        await this.prisma.aiConfig.delete({ where: { id } });
        return { success: true, message: 'تم حذف الإعداد بنجاح' };
    }

    // ========================================================
    // جلب الـ Theme المولد لتينانت معين
    // ========================================================
    async getThemeForTenant(tenantId: string) {
        const config = await this.prisma.aiConfig.findUnique({
            where: { tenantId },
            select: { generatedTheme: true, teacherName: true, isActive: true },
        });
        return config;
    }
}

// ============================================================
// Helper: بناء الـ Prompt
// ============================================================
function buildThemePrompt(
    teacherName: string,
    subject: string,
    description: string,
    existingTheme?: any
): string {
    const existingThemeInstructions = existingTheme 
        ? `\nالتصميم الحالي للـ JSON:\n${JSON.stringify(existingTheme, null, 2)}\n\nركز جيداً: المستخدم يطلب الآن تعديلات إضافية موضحة في "وصف المنصة والتعديلات المطلوبة". قم بتحديث الـ JSON الحالي لتلبية هذا الطلب وتغيير ما يلزم فقط مع الاحتفاظ ببقية القيم كما هي، أو تغييره بالكامل إذا طُلب ذلك.` 
        : '';

    return `
أنت مصمم UI/UX خبير متخصص في منصات التعليم الإلكترونية العربية.

مهمتك: بناءً على المعلومات التالية، ولّد أو عدل إعدادات تصميم JSON احترافية ومتكاملة.

معلومات المدرس الأساسية:
- الاسم: ${teacherName}
- المادة: ${subject || 'غير محدد'}
- وصف المنصة والتعديلات المطلوبة: ${description}
${existingThemeInstructions}

أرجع JSON فقط بهذا الهيكل بالضبط (لا تضيف أي نص خارج الـ JSON):

{
  "primaryColor": "#HEX",
  "secondaryColor": "#HEX",
  "accentColor": "#HEX",
  "gradientFrom": "#HEX",
  "gradientTo": "#HEX",
  "theme": "MODERN",
  "fontFamily": "Cairo",
  "heroTitle": "عنوان تسويقي جذاب بالعربية",
  "heroSubtitle": "وصف قصير جذاب بالعربية",
  "platformName": "اسم المنصة",
  "brandPersonality": "وصف شخصية البراند",
  "colorMoodDescription": "لماذا هذه الألوان",
  "ctaText": "نص زر الدعوة للعمل",
  "features": [
    { "icon": "📚", "title": "عنوان", "description": "وصف" },
    { "icon": "🎯", "title": "عنوان", "description": "وصف" },
    { "icon": "🏆", "title": "عنوان", "description": "وصف" }
  ],
  "testimonialQuote": "جملة تحفيزية تمثل المدرس",
  "footerTagline": "شعار الفوتر",
  "socialProofText": "انضم إلى آلاف الطلاب",
  "animationStyle": "subtle"
}

قواعد:
- الألوان يجب أن تعكس شخصية المدرس ومادته
- الـ theme يجب أن يكون: MODERN أو ACADEMIC أو DARK
- الـ animationStyle: subtle أو energetic أو elegant
- كل النصوص بالعربية الفصحى البسيطة
`.trim();
}

// ============================================================
// Helper: استخراج JSON من النص
// ============================================================
function extractJsonFromText(text: string): any {
    try {
        return JSON.parse(text.trim());
    } catch {
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
            try {
                return JSON.parse(jsonMatch[1].trim());
            } catch {}
        }
        const braceMatch = text.match(/\{[\s\S]*\}/);
        if (braceMatch) {
            try {
                return JSON.parse(braceMatch[0]);
            } catch {}
        }
        return null;
    }
}

// ============================================================
// Helper: تطبيق التصميم على الـ Tenant
// ============================================================
async function applyThemeToTenant(
    prisma: PrismaService,
    tenantId: string,
    theme: any,
) {
    const updateData: any = {};

    // استخراج primaryColor من أي هيكل محتمل
    const primary =
        theme.primaryColor ||
        theme.colors?.primary ||
        null;
    if (primary) updateData.primaryColor = primary;

    // استخراج theme type
    const themeType = theme.theme || theme.themeType;
    if (themeType && ['MODERN', 'ACADEMIC', 'DARK'].includes(themeType)) {
        updateData.theme = themeType;
    }

    // ✅ الإصلاح الرئيسي: حفظ الـ JSON بالكامل كما هو في themeConfig
    // هذا يدعم أي هيكل يختاره المستخدم (colors.primary, hero.title, features, إلخ)
    updateData.themeConfig = {
        ...theme,
        // حقول إضافية للتتبع
        generatedByAi: theme.generatedByAi ?? false,
        uploadedManually: true,
        savedAt: new Date().toISOString(),
    };

    await prisma.tenant.update({
        where: { id: tenantId },
        data: updateData,
    });
}
