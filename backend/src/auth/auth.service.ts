
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { SmsService } from '../sms/sms.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private prisma: PrismaService,
        private smsService: SmsService,
    ) { }

    async validateUser(email: string, pass: string): Promise<any> {
        if (!email || typeof email !== 'string' || !pass || typeof pass !== 'string') {
            console.log('[validateUser] FAIL: missing email or password');
            return null;
        }

        console.log('[validateUser] Looking up email:', email);
        const user = await this.usersService.findOne(email);
        console.log('[validateUser] User found:', user ? `YES (id=${user.id}, email=${user.email})` : 'NO');

        if (!user) return null;
        if (!user.password) {
            console.log('[validateUser] FAIL: user has no password stored');
            return null;
        }

        const passwordMatch = await bcrypt.compare(pass, user.password);
        console.log('[validateUser] Password match:', passwordMatch);

        if (passwordMatch) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    async login(user: any) {
        const payload = { username: user.email, sub: user.id, role: user.role, tenantId: user.tenantId };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                parentPhone: user.parentPhone,
                governorate: user.governorate,
                nationality: user.nationality,
                role: user.role,
                tenantId: user.tenantId,
                gradeLevel: user.gradeLevel,
            },
        };
    }

    private otpStore = new Map<string, { email: string, expiresAt: number }>();

    async requestPasswordReset(email: string) {
        const user = await this.usersService.findOne(email);
        if (!user) {
            // We return success to prevent email enumeration, but we don't do anything
            return { message: 'If the email exists, an OTP has been sent via WhatsApp.' };
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        this.otpStore.set(otp, { email: user.email, expiresAt: Date.now() + 15 * 60 * 1000 });

        return { otp, phone: user.phone, name: user.name }; // OTP is returned here for the controller to dispatch
    }

    async resetPassword(email: string, otp: string, newPassword: string) {
        const record = this.otpStore.get(otp);
        if (!record || record.email !== email || record.expiresAt < Date.now()) {
            throw new BadRequestException('كود غير صحيح التعديل أو انتهت صلاحيته');
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await this.prisma.user.update({
            where: { email },
            data: { password: hashedPassword },
        });

        this.otpStore.delete(otp);
        return { message: 'تم تغيير كلمة المرور بنجاح' };
    }

    async register(registerDto: any) {
        console.log('Register attempt:', { email: registerDto.email, phone: registerDto.phone, subdomain: registerDto.subdomain });

        // Check if user exists by email
        if (registerDto.email) {
            const existingByEmail = await this.prisma.user.findUnique({ where: { email: registerDto.email } });
            if (existingByEmail) {
                throw new UnauthorizedException('هذا البريد الإلكتروني مسجل بالفعل، يمكنك تسجيل الدخول مباشرة');
            }
        }

        // Check if user exists by phone
        if (registerDto.phone) {
            const existingByPhone = await this.prisma.user.findFirst({ where: { phone: registerDto.phone } });
            if (existingByPhone) {
                throw new UnauthorizedException('هذا الرقم مسجل بالفعل، يمكنك تسجيل الدخول مباشرة');
            }
        }

        const { subdomain, tenantId: _ignore, ...userData } = registerDto;

        // Build the Prisma create input
        const createData: any = { ...userData };

        if (subdomain) {
            const tenant = await this.prisma.tenant.findUnique({
                where: { subdomain: subdomain.toLowerCase() }
            });
            if (tenant) {
                createData.tenant = { connect: { id: tenant.id } };
            }
            console.log('Tenant found for subdomain:', subdomain, tenant?.id || 'NOT FOUND');
        }

        const user = await this.usersService.create(createData);
        console.log('User created successfully:', user.id, user.email);
        return user;
    }

    async createTeacherRequest(dto: any) {
        console.log('Received Teacher Request:', dto);
        // Check if user already exists
        const existingUser = await this.usersService.findOne(dto.email);
        if (existingUser) {
            console.log('User already exists');
            throw new BadRequestException('User with this email already exists');
        }

        // Check if pending request exists
        const existingRequest = await this.prisma.teacherRequest.findUnique({
            where: { email: dto.email }
        });

        if (existingRequest) {
            console.log('Request already exists');
            throw new BadRequestException('A request with this email already exists');
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10);

        try {
            const request = await this.prisma.teacherRequest.create({
                data: {
                    name: dto.name,
                    email: dto.email,
                    phone: dto.phone,
                    password: hashedPassword,
                    subject: dto.subject,
                    grades: dto.grades,
                    domain: dto.domain,
                    idCardUrl: dto.idCardUrl,
                    serviceType: dto.serviceType
                }
            });

            // Send SMS to teacher
            if (dto.phone) {
                this.smsService.sendTeacherRegistrationReceived(dto.phone, dto.name).catch(err => {
                    console.warn('Failed to send SMS to registered teacher:', err?.message);
                });
            }

            return request;
        } catch (error) {
            console.error('Error creating teacher request:', error);
            throw new BadRequestException('Validation failed: ' + error.message);
        }
    }
}
