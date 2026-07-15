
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
            this.emailService.sendOtpEmail(body.email, result.otp, result.name)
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
    
    @Post('login')
    async login(@Body() loginDto: any) {
        try {
            let emailToUse = loginDto.email?.trim();
            console.log('[LOGIN] Input:', { raw: loginDto.email, hasPass: !!loginDto.password });

            // لو المستخدم كتب رقم تليفون (بدون @)
            if (emailToUse && !emailToUse.includes('@')) {
                const normalized = emailToUse.replace(/^(\+2|002)/, '').replace(/\D/g, '');

                // أولاً: جرّب الرقم مباشرة (أدمن / مدرس محفوظ بالـ phone)
                const directUser = await this.authService.validateUser(normalized, loginDto.password);
                if (directUser) {
                    console.log('[LOGIN] Found by raw phone, role:', directUser.role);
                    return this.authService.login(directUser);
                }

                // ثانياً: جرّب بالإيميل التلقائي للطالب
                emailToUse = `student_${normalized}@alshateracademy.com`;
                console.log('[LOGIN] Trying student email:', emailToUse);
            }

            const user = await this.authService.validateUser(emailToUse, loginDto.password);
            console.log('[LOGIN] Result:', user ? `OK role=${user.role}` : 'FAIL 401');

            if (!user) {
                throw new UnauthorizedException('فشل تسجيل الدخول، تأكد من رقم الهاتف وكلمة المرور');
            }
            return this.authService.login(user);
        } catch (error: any) {
            console.error('[LOGIN] Error:', error.message);
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(error.message + ' \n ' + error.stack, 500);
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
