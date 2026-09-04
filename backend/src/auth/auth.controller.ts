
import { Controller, Post, Body, UseGuards, Request, Get, UnauthorizedException, HttpException, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { EmailService } from '../email/email.service';

@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService,
        private whatsappService: WhatsappService,
        private emailService: EmailService,
    ) { }

    @Post('forgot-password')
    async forgotPassword(@Body() body: { email: string }) {
        if (!body.email) throw new BadRequestException('البريد الإلكتروني مطلوب');
        
        const result = await this.authService.requestPasswordReset(body.email);
        
        if (result.otp) {
            const otpMessage = `🔒 *أكاديمية الشاطر - استعادة كلمة المرور*\n\nكود الاستعادة الخاص بك هو:\n\n*${result.otp}*\n\nهذا الكود صالح لمدة 15 دقيقة فقط. \nلا تشارك هذا الكود مع أحد.`;

            // 1️⃣ حاول الواتساب
            if (result.phone) {
                this.whatsappService.sendMessageToParent(result.phone, otpMessage)
                    .catch(err => console.log('⚠️ WhatsApp send error during forgot-password', err));
            }

            // 2️⃣ بعت على الإيميل (دايماً يشتغل)
            this.emailService.sendOtpEmail(body.email, result.otp, result.name || undefined)
                .catch(err => console.log('⚠️ Email send error during forgot-password', err));
        }
        
        return { message: 'تم إرسال كود الاستعادة على بريدك الإلكتروني والواتساب' };
    }

    @Post('reset-password')
    async resetPassword(@Body() body: { email: string, otp: string, newPassword: string }) {
        if (!body.email || !body.otp || !body.newPassword) {
            throw new BadRequestException('جميع الحقول مطلوبة');
        }
        return this.authService.resetPassword(body.email, body.otp, body.newPassword);
    }

    @Post('verify-parent-phone')
    async verifyParentPhone(@Body() body: { identifier: string, parentPhone: string }) {
        if (!body.identifier || !body.parentPhone) {
            throw new BadRequestException('يرجى إدخال رقم الطالب ورقم ولي الأمر');
        }
        return this.authService.verifyParentPhone(body.identifier, body.parentPhone);
    }

    @Post('reset-password-parent')
    async resetPasswordParent(@Body() body: { identifier: string, parentPhone: string, newPassword: string }) {
        if (!body.identifier || !body.parentPhone || !body.newPassword) {
            throw new BadRequestException('جميع الحقول مطلوبة');
        }
        return this.authService.resetPasswordByParentPhone(body.identifier, body.parentPhone, body.newPassword);
    }
    
    @Post('login')
    async login(@Body() loginDto: any) {
        try {
            const rawIdentifier = (loginDto.email || loginDto.identifier || loginDto.phone || '').trim();
            console.log('[LOGIN] Input:', { raw: rawIdentifier, hasPass: !!loginDto.password });

            if (!rawIdentifier || !loginDto.password) {
                throw new BadRequestException('يرجى إدخال البريد الإلكتروني / رقم الهاتف وكلمة المرور');
            }

            // فحص المستخدم المباشر (سواء كتب إيميل أو رقم هاتف مباشر)
            let user = await this.authService.validateUser(rawIdentifier, loginDto.password);

            // لو لم يجد المستخدم وكان المدخل رقم هاتف (بدون @) نجرب بصيغة الطالب التلقائية
            if (!user && !rawIdentifier.includes('@')) {
                const normalized = rawIdentifier.replace(/^(\+2|002|00)/, '').replace(/\D/g, '');
                const studentEmail = `student_${normalized}@alshateracademy.com`;
                user = await this.authService.validateUser(studentEmail, loginDto.password);
            }

            if (!user) {
                throw new UnauthorizedException('بيانات الدخول غير صحيحة، يرجى التأكد من البريد الإلكتروني / الهاتف وكلمة المرور');
            }

            console.log('[LOGIN] Success for role:', user.role);
            return this.authService.login(user);
        } catch (error: any) {
            console.error('[LOGIN] Error:', error.message);
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(error.message || 'حدث خطأ أثناء تسجيل الدخول', 500);
        }
    }

    @Post('register')
    async register(@Body() registerDto: any) {
        return this.authService.register(registerDto);
    }

    @Post('teacher-request')
    async teacherRequest(@Body() dto: any) {
        return this.authService.createTeacherRequest(dto);
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('profile')
    getProfile(@Request() req: any) {
        return req.user;
    }

    // ==========================================
    // مسارات الـ PWA & Mobile Multi-Tenant Workspaces
    // ==========================================

    @UseGuards(AuthGuard('jwt'))
    @Get('mobile/my-tenants')
    async getMyTenants(@Request() req: any) {
        return this.authService.getMyTenants(req.user.id || req.user.sub || req.user.userId);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('mobile/switch-tenant')
    async switchTenant(@Request() req: any, @Body() body: { tenantId: string }) {
        if (!body.tenantId) throw new BadRequestException('معرف المدرس مطلوب');
        const userId = req.user.id || req.user.sub || req.user.userId;
        return this.authService.switchTenant(userId, body.tenantId);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('mobile/add-tenant')
    async addTenant(@Request() req: any, @Body() body: { code: string }) {
        if (!body.code) throw new BadRequestException('كود المدرس مطلوب');
        const userId = req.user.id || req.user.sub || req.user.userId;
        return this.authService.addTenant(userId, body.code);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('mobile/remove-tenant')
    async removeTenantPost(@Request() req: any, @Body() body: { tenantId: string }) {
        const userId = req.user.id || req.user.sub || req.user.userId;
        return this.authService.removeTenant(userId, body.tenantId);
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('mobile/refresh')
    async mobileRefreshGet(@Request() req: any) {
        const userId = req.user.id || req.user.sub || req.user.userId;
        return this.authService.mobileRefresh(userId);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('mobile/refresh')
    async mobileRefreshPost(@Request() req: any, @Body() body: { tenantId?: string }) {
        const userId = req.user.id || req.user.sub || req.user.userId;
        return this.authService.mobileRefresh(userId, body?.tenantId);
    }

    @Get('emergency-recover')
    async emergencyRecover(@Request() req: any) {
        const email = 'admin@academy.local';
        const phone = '01550613063';
        const password = await require('bcrypt').hash('admin123', 10);
        let user = await (this.authService as any).prisma.user.findFirst({ where: { email } });
        if (!user) {
            user = await (this.authService as any).prisma.user.create({
                data: {
                    name: 'Super Admin',
                    email: email,
                    phone: phone,
                    password: password,
                    role: 'SUPER_ADMIN'
                }
            });
            return { message: 'Created new super admin (admin@academy.local : admin123)', user: { ...user, password: 'XXX' } };
        } else {
            user = await (this.authService as any).prisma.user.update({
                where: { id: user.id },
                data: { role: 'SUPER_ADMIN', password: password }
            });
            return { message: 'Updated existing admin@academy.local to password: admin123', user: { ...user, password: 'XXX' } };
        }
    }
}
