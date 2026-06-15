import {
    Controller,
    Get,
    Post,
    Delete,
    Body,
    Param,
    UseGuards,
    Req,
} from '@nestjs/common';
import { AiService } from './ai.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('ai')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('SUPER_ADMIN', 'TEACHER')
export class AiController {
    constructor(private readonly aiService: AiService) {}

    // GET /ai/config - جلب الإعداد الحالي
    @Get('config')
    getConfig() {
        return this.aiService.getConfig();
    }

    // GET /ai/teachers - جلب كل المدرسين للقائمة المنسدلة
    @Get('teachers')
    getTeachers() {
        return this.aiService.getTeachers();
    }

    // GET /ai/theme/:tenantId - جلب التصميم المولد لمدرس
    @Get('theme/:tenantId')
    getThemeForTenant(@Param('tenantId') tenantId: string) {
        return this.aiService.getThemeForTenant(tenantId);
    }

    // POST /ai/generate - توليد وحفظ التصميم
    @Post('generate')
    @Roles('SUPER_ADMIN')
    generate(
        @Body()
        body: {
            tenantId?: string;
            teacherName: string;
            teacherSubject?: string;
            aiDescription: string;
            claudeApiKey?: string;
        },
    ) {
        return this.aiService.generateAndSave(body);
    }

    // POST /ai/upload - رفع وحفظ تصميم JSON يدوياً
    @Post('upload')
    @Roles('SUPER_ADMIN')
    upload(
        @Body()
        body: {
            tenantId?: string;
            teacherName: string;
            teacherSubject?: string;
            jsonTheme: any;
        },
    ) {
        return this.aiService.uploadAndSaveJSON(body);
    }

    // POST /ai/html - رفع HTML مخصص كامل لصفحة المدرس
    @Post('html')
    @Roles('SUPER_ADMIN')
    uploadHtml(
        @Body()
        body: {
            tenantId: string;
            htmlContent: string;
            pageName?: string;
        },
    ) {
        return this.aiService.uploadCustomHtml(body);
    }

    // DELETE /ai/html/:tenantId - حذف HTML المخصص والرجوع للـ template
    @Delete('html/:tenantId')
    @Roles('SUPER_ADMIN')
    removeHtml(@Param('tenantId') tenantId: string) {
        return this.aiService.removeCustomHtml(tenantId);
    }

    // DELETE /ai/config/:id - حذف الإعداد
    @Delete('config/:id')
    @Roles('SUPER_ADMIN')
    deleteConfig(@Param('id') id: string) {
        return this.aiService.deleteConfig(id);
    }
}
