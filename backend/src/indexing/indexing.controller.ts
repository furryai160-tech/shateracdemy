import {
    Controller,
    Post,
    Body,
    Get,
    Param,
    UseGuards,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { IndexingService } from './indexing.service';
import { PrismaService } from '../prisma/prisma.service';

@Controller('indexing')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('SUPER_ADMIN', 'TEACHER')
export class IndexingController {
    constructor(
        private readonly indexingService: IndexingService,
        private readonly prisma: PrismaService,
    ) {}

    /**
     * POST /indexing/teacher/:subdomain
     * بيبعت صفحات مدرس معين لـ Google و Bing فوراً
     */
    @Post('teacher/:subdomain')
    @HttpCode(HttpStatus.OK)
    async indexTeacher(@Param('subdomain') subdomain: string) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { subdomain },
            select: { id: true, name: true, subdomain: true },
        });

        if (!tenant) {
            return { success: false, message: `المدرس ${subdomain} مش موجود` };
        }

        const result = await this.indexingService.notifyTeacher(tenant.subdomain, tenant.id);
        return { success: true, teacher: tenant.name, result };
    }

    /**
     * POST /indexing/all-teachers
     * بيبعت كل المدرسين لـ Google و Bing دفعة واحدة
     */
    @Post('all-teachers')
    @HttpCode(HttpStatus.OK)
    async indexAllTeachers() {
        const teachers = await this.prisma.tenant.findMany({
            where: { isActive: true },
            select: { id: true, subdomain: true, name: true },
        });

        const result = await this.indexingService.notifyAllTeachers(teachers);
        return {
            success: true,
            message: `تم إرسال ${teachers.length} مدرس لـ Google و Bing`,
            result,
        };
    }

    /**
     * POST /indexing/url
     * بيبعت أي URL مباشرة لـ Google
     * Body: { url: "https://..." }
     */
    @Post('url')
    @HttpCode(HttpStatus.OK)
    async indexUrl(@Body('url') url: string) {
        if (!url) return { success: false, message: 'URL مطلوب' };
        const result = await this.indexingService.notifyUrl(url);
        return { success: true, result };
    }

    /**
     * GET /indexing/status
     * بيرجع حالة الـ API Keys
     */
    @Get('status')
    getStatus() {
        return {
            googleApiKey: process.env.GOOGLE_INDEXING_API_KEY ? '✅ موجود' : '❌ مش موجود – لازم تضيفه في .env',
            indexNowKey:  process.env.INDEXNOW_KEY            ? '✅ موجود' : '⚠️  هيستخدم القيمة الافتراضية',
            siteDomain:   process.env.SITE_DOMAIN             || 'alshateracademy.com',
            note: 'Google Indexing API بتحتاج Service Account أو API Key عنده صلاحية Indexing API',
        };
    }
}
