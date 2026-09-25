
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { SmsService } from '../sms/sms.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private prisma: PrismaService,
        private smsService: SmsService,
        private whatsappService: WhatsappService,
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
        // Ensure student has a StudentTenantProfile for their initial tenantId if present
        if (user.role === 'STUDENT' && user.tenantId) {
            try {
                await this.prisma.studentTenantProfile.upsert({
                    where: { userId_tenantId: { userId: user.id, tenantId: user.tenantId } },
                    create: { userId: user.id, tenantId: user.tenantId, isActive: true, lastUsedAt: new Date() },
                    update: { isActive: true, lastUsedAt: new Date() },
                });
            } catch (e) {
                console.warn('Failed to ensure initial student tenant profile:', e);
            }
        }

        let activeTenant: any = null;
        if (user.tenantId) {
            activeTenant = await this.prisma.tenant.findUnique({
                where: { id: user.tenantId },
                select: {
                    id: true,
                    name: true,
                    subdomain: true,
                    logoUrl: true,
                    primaryColor: true,
                    subject: true,
                    grades: true,
                    isActive: true,
                    mobileNumber: true,
                }
            });
        }

        const payload = { username: user.email, sub: user.id, role: user.role, tenantId: user.tenantId };
        return {
            access_token: this.jwtService.sign(payload),
            activeTenant,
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

    async getMyTenants(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, role: true, tenantId: true }
        });
        if (!user) throw new UnauthorizedException('المستخدم غير موجود');

        // Fetch all active student tenant profiles
        const profiles = await this.prisma.studentTenantProfile.findMany({
            where: { userId, isActive: true },
            include: {
                tenant: {
                    select: {
                        id: true,
                        name: true,
                        subdomain: true,
                        logoUrl: true,
                        primaryColor: true,
                        subject: true,
                        grades: true,
                        isActive: true,
                        mobileNumber: true,
                    }
                }
            },
            orderBy: { lastUsedAt: 'desc' }
        });

        let tenants = profiles.map(p => ({
            ...p.tenant,
            lastUsedAt: p.lastUsedAt,
            profileId: p.id,
        })).filter(t => t && t.isActive !== false);

        // Include user's legacy tenantId if not already included
        if (user.tenantId && !tenants.some(t => t.id === user.tenantId)) {
            const legacyTenant = await this.prisma.tenant.findUnique({
                where: { id: user.tenantId },
                select: {
                    id: true,
                    name: true,
                    subdomain: true,
                    logoUrl: true,
                    primaryColor: true,
                    subject: true,
                    grades: true,
                    isActive: true,
                    mobileNumber: true,
                }
            });
            if (legacyTenant) {
                tenants.unshift({
                    ...legacyTenant,
                    lastUsedAt: new Date(),
                    profileId: 'legacy',
                });
                // Ensure profile is recorded
                this.prisma.studentTenantProfile.upsert({
                    where: { userId_tenantId: { userId, tenantId: legacyTenant.id } },
                    create: { userId, tenantId: legacyTenant.id, isActive: true },
                    update: { isActive: true },
                }).catch(() => {});
            }
        }

        const activeTenantId = user.tenantId || (tenants[0] ? tenants[0].id : null);
        const activeTenant = tenants.find(t => t.id === activeTenantId) || tenants[0] || null;

        return {
            tenants,
            activeTenantId: activeTenant ? activeTenant.id : null,
            activeTenant,
        };
    }

    async switchTenant(userId: string, tenantId: string) {
        if (!tenantId) {
            throw new BadRequestException('معرف المدرس مطلوب');
        }

        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new UnauthorizedException('المستخدم غير موجود');

        const tenant = await this.prisma.tenant.findUnique({
            where: { id: tenantId },
            select: {
                id: true,
                name: true,
                subdomain: true,
                logoUrl: true,
                primaryColor: true,
                subject: true,
                grades: true,
                isActive: true,
                mobileNumber: true,
            }
        });
        if (!tenant) throw new BadRequestException('المدرس أو المنصة غير موجودة');

        // Update / Upsert profile
        await this.prisma.studentTenantProfile.upsert({
            where: { userId_tenantId: { userId, tenantId } },
            create: { userId, tenantId, isActive: true, lastUsedAt: new Date() },
            update: { isActive: true, lastUsedAt: new Date() },
        });

        // Update active tenant on user model for backward compatibility
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: { tenantId: tenant.id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                parentPhone: true,
                governorate: true,
                nationality: true,
                role: true,
                tenantId: true,
                gradeLevel: true,
            }
        });

        const payload = { username: updatedUser.email, sub: updatedUser.id, role: updatedUser.role, tenantId: tenant.id };
        const access_token = this.jwtService.sign(payload);

        return {
            success: true,
            access_token,
            activeTenant: tenant,
            user: updatedUser,
            message: `تم التبديل بنجاح إلى منصة ${tenant.name}`,
        };
    }

    async addTenant(userId: string, rawCode: string) {
        if (!rawCode || typeof rawCode !== 'string') {
            throw new BadRequestException('يرجى إدخال كود المدرس أو الرابط');
        }

        const cleanedCode = rawCode.trim().toLowerCase();

        // 1. Try exact UUID match
        let tenant = await this.prisma.tenant.findFirst({
            where: {
                OR: [
                    { id: cleanedCode },
                    { subdomain: cleanedCode },
                    { customDomain: cleanedCode },
                    { name: { equals: rawCode.trim(), mode: 'insensitive' } },
                ]
            }
        });

        // 2. Try match removing url parts (if student pasted a link like https://fathy.alshateracademy.com)
        if (!tenant) {
            const subdomainMatch = cleanedCode.replace(/^https?:\/\//, '').split('.')[0];
            tenant = await this.prisma.tenant.findUnique({
                where: { subdomain: subdomainMatch }
            });
        }

        if (!tenant) {
            throw new BadRequestException('لم يتم العثور على مدرس بهذا الكود أو الرابط');
        }

        // Upsert student tenant profile
        await this.prisma.studentTenantProfile.upsert({
            where: { userId_tenantId: { userId, tenantId: tenant.id } },
            create: { userId, tenantId: tenant.id, isActive: true, lastUsedAt: new Date() },
            update: { isActive: true, lastUsedAt: new Date() },
        });

        // Switch to this tenant immediately
        return this.switchTenant(userId, tenant.id);
    }

    async removeTenant(userId: string, tenantId: string) {
        if (!tenantId) throw new BadRequestException('معرف المدرس مطلوب');

        await this.prisma.studentTenantProfile.updateMany({
            where: { userId, tenantId },
            data: { isActive: false }
        });

        // If user's current tenant is the one being removed, switch to another or null
        const remaining = await this.prisma.studentTenantProfile.findFirst({
            where: { userId, isActive: true },
            orderBy: { lastUsedAt: 'desc' }
        });

        const newTenantId = remaining ? remaining.tenantId : null;
        await this.prisma.user.update({
            where: { id: userId },
            data: { tenantId: newTenantId }
        });

        return this.getMyTenants(userId);
    }

    async mobileRefresh(userId: string, tenantId?: string) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new UnauthorizedException('المستخدم غير موجود');

        const activeTenantId = tenantId || user.tenantId;
        let activeTenant: any = null;
        if (activeTenantId) {
            activeTenant = await this.prisma.tenant.findUnique({
                where: { id: activeTenantId },
                select: {
                    id: true,
                    name: true,
                    subdomain: true,
                    logoUrl: true,
                    primaryColor: true,
                    subject: true,
                    grades: true,
                    isActive: true,
                    mobileNumber: true,
                }
            });
        }

        const myTenantsData = await this.getMyTenants(userId);

        const payload = { username: user.email, sub: user.id, role: user.role, tenantId: activeTenantId };
        return {
            access_token: this.jwtService.sign(payload),
            activeTenant,
            tenants: myTenantsData.tenants,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                parentPhone: user.parentPhone,
                governorate: user.governorate,
                nationality: user.nationality,
                role: user.role,
                tenantId: activeTenantId,
                gradeLevel: user.gradeLevel,
            }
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

    async verifyParentPhone(identifier: string, parentPhone: string) {
        if (!identifier || !parentPhone) {
            throw new BadRequestException('يرجى إدخال رقم الطالب ورقم ولي الأمر');
        }

        const rawIdent = identifier.trim();
        const normalize = (p: string) => (p || '').replace(/^(\+2|002|2)/, '').replace(/\D/g, '').replace(/^0/, '');
        const normIdent = normalize(rawIdent);
        const normParent = normalize(parentPhone.trim());

        let user = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { email: { equals: rawIdent, mode: 'insensitive' } },
                    { phone: rawIdent },
                    { phone: `0${normIdent}` },
                    { phone: `+20${normIdent}` },
                    { phone: `20${normIdent}` },
                    { email: `student_${normIdent}@alshateracademy.com` },
                    { email: `student_0${normIdent}@alshateracademy.com` },
                ]
            }
        });

        if (!user && normIdent.length >= 8) {
            const allUsersWithPhone = await this.prisma.user.findMany({
                where: { phone: { not: null } },
                select: { id: true, email: true, phone: true, parentPhone: true, name: true, role: true }
            });
            user = allUsersWithPhone.find(u => normalize(u.phone!) === normIdent) as any;
        }

        if (!user) {
            throw new BadRequestException('لم يتم العثور على حساب مسجل بهذا الرقم أو البريد الإلكتروني');
        }

        if (!user.parentPhone) {
            throw new BadRequestException('لا يوجد رقم ولي أمر مسجل في هذا الحساب، يرجى التواصل مع الإدارة');
        }

        const dbParentNorm = normalize(user.parentPhone);
        if (dbParentNorm !== normParent) {
            throw new BadRequestException('رقم ولي الأمر المدخل غير مطابق للرقم المسجل في حساب الطالب');
        }

        return {
            valid: true,
            studentName: user.name || 'الطالب',
            message: 'تم التحقق من تطابق رقم ولي الأمر بنجاح'
        };
    }

    async resetPasswordByParentPhone(identifier: string, parentPhone: string, newPassword: string) {
        if (!identifier || !parentPhone || !newPassword) {
            throw new BadRequestException('جميع الحقول مطلوبة (رقم الطالب، رقم ولي الأمر، وكلمة المرور الجديدة)');
        }

        if (newPassword.length < 6) {
            throw new BadRequestException('كلمة المرور يجب أن تكون 6 أحرف أو أرقام على الأقل');
        }

        // Verify parent phone first
        await this.verifyParentPhone(identifier, parentPhone);

        const rawIdent = identifier.trim();
        const normalize = (p: string) => (p || '').replace(/^(\+2|002|2)/, '').replace(/\D/g, '').replace(/^0/, '');
        const normIdent = normalize(rawIdent);

        let user = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { email: { equals: rawIdent, mode: 'insensitive' } },
                    { phone: rawIdent },
                    { phone: `0${normIdent}` },
                    { phone: `+20${normIdent}` },
                    { phone: `20${normIdent}` },
                    { email: `student_${normIdent}@alshateracademy.com` },
                    { email: `student_0${normIdent}@alshateracademy.com` },
                ]
            }
        });

        if (!user && normIdent.length >= 8) {
            const allUsersWithPhone = await this.prisma.user.findMany({
                where: { phone: { not: null } },
                select: { id: true, email: true, phone: true, parentPhone: true, name: true }
            });
            user = allUsersWithPhone.find(u => normalize(u.phone!) === normIdent) as any;
        }

        if (!user) {
            throw new BadRequestException('حدث خطأ أثناء تعديل كلمة المرور');
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await this.prisma.user.update({
            where: { id: user.id },
            data: { password: hashedPassword },
        });

        return {
            success: true,
            message: 'تم تغيير كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة'
        };
    }

    async resetPassword(email: string, otp: string, newPassword: string) {
        const record = this.otpStore.get(otp);
        if (!record || record.email !== email || record.expiresAt < Date.now()) {
            throw new BadRequestException('كود غير صحيح أو انتهت صلاحيته');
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

        const email = (dto.email || '').toLowerCase().trim();
        const phone = (dto.phone || '').trim();

        if (!email) {
            throw new BadRequestException('البريد الإلكتروني مطلوب');
        }

        // 1. التحقق من عدم وجود حساب سابق بنفس الإيميل أو الهاتف
        const existingUser = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { email },
                    ...(phone ? [{ phone }] : [])
                ]
            }
        });

        if (existingUser) {
            if (existingUser.email === email) {
                throw new BadRequestException('هذا البريد الإلكتروني مسجل بالفعل، يمكنك تسجيل الدخول مباشرة');
            }
            if (phone && existingUser.phone === phone) {
                throw new BadRequestException('رقم الهاتف مسجل بالفعل، يمكنك تسجيل الدخول مباشرة');
            }
        }

        // تنظيف أي طلبات سابقة معلقة لنفس البريد إن وجدت
        await this.prisma.teacherRequest.deleteMany({
            where: { email }
        }).catch(() => {});

        // 2. معالجة وتجهيز اسم الرابط الفرعي (Subdomain)
        let cleanSubdomain = (dto.domain || dto.name || '')
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9-]/g, '')
            .replace(/^-+|-+$/g, '');

        if (!cleanSubdomain) {
            const randomCode = Math.floor(1000 + Math.random() * 9000);
            cleanSubdomain = `teacher-${randomCode}`;
        }

        // التأكد من أن الرابط الفرعي فريد
        let finalSubdomain = cleanSubdomain;
        let attempt = 0;
        while (await this.prisma.tenant.findUnique({ where: { subdomain: finalSubdomain } })) {
            attempt++;
            finalSubdomain = `${cleanSubdomain}-${Math.floor(100 + Math.random() * 900)}`;
            if (attempt > 10) {
                finalSubdomain = `${cleanSubdomain}-${Date.now().toString().slice(-4)}`;
                break;
            }
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10);
        const gradesList = Array.isArray(dto.grades) ? dto.grades : (dto.grades ? [dto.grades] : []);

        try {
            // 3. إنشاء الأكاديمية (Tenant) + المستخدم (User) + سجل الطلب كـ APPROVED تلقائياً
            const [tenant, user, request] = await this.prisma.$transaction(async (tx) => {
                // إنشاء منصة المعلم وتفعيلها فوراً
                const createdTenant = await tx.tenant.create({
                    data: {
                        name: dto.name,
                        subdomain: finalSubdomain,
                        mobileNumber: phone || null,
                        subject: dto.subject || null,
                        grades: gradesList,
                        isActive: true, // تفعيل فوري ومباشر للمعلم
                        status: 'ACTIVE',
                    }
                });

                // إنشاء حساب المعلم
                const createdUser = await tx.user.create({
                    data: {
                        name: dto.name,
                        email,
                        phone: phone || null,
                        password: hashedPassword,
                        role: 'TEACHER',
                        tenantId: createdTenant.id,
                        nationality: dto.nationality || 'egyptian',
                    }
                });

                // توثيق الطلب بحالة APPROVED
                const createdRequest = await tx.teacherRequest.create({
                    data: {
                        name: dto.name,
                        email,
                        phone: phone || '',
                        password: hashedPassword,
                        subject: dto.subject || null,
                        grades: gradesList,
                        domain: finalSubdomain,
                        idCardUrl: dto.idCardUrl || 'https://placehold.co/600x400',
                        serviceType: dto.serviceType || 'PLATFORM_ONLY',
                        status: 'APPROVED',
                        adminNotes: 'تم القبول والتفعيل الفوري تلقائياً عند التسجيل',
                    }
                });

                return [createdTenant, createdUser, createdRequest];
            });

            console.log(`✅ Teacher registered and approved automatically: ${user.name} (${user.email}) - Subdomain: ${tenant.subdomain}`);

            const platformUrl = `https://${finalSubdomain}.alshateracademy.com`;

            // 4. إرسال رسالة ترحيبية فورية عبر واتساب
            if (phone) {
                this.whatsappService.sendWelcomeMessage({
                    phone,
                    name: dto.name,
                    role: 'TEACHER',
                    subdomain: finalSubdomain,
                    platformUrl,
                }).then((sent) => {
                    if (sent) {
                        console.log(`✅ WhatsApp welcome message sent to teacher ${dto.name} (${phone})`);
                    } else {
                        console.warn(`⚠️ WhatsApp welcome message could not be delivered to ${phone} (client not ready or disconnected)`);
                    }
                }).catch(err => {
                    console.warn('⚠️ Error sending WhatsApp welcome message:', err?.message || err);
                });

                // إرسال رسالة SMS كنسخة احتياطية لضمان وصول الإشعار للمعلم
                this.smsService.sendTeacherApproved(phone, dto.name, finalSubdomain).catch(err => {
                    console.warn('⚠️ Failed to send backup SMS to teacher:', err?.message || err);
                });
            }

            return {
                success: true,
                message: 'تم قبولك وتفعيل منصتك التعليمية بنجاح 🎓 تم إرسال رسالة ترحيبية عبر واتساب',
                subdomain: finalSubdomain,
                platformUrl,
                tenant: {
                    id: tenant.id,
                    name: tenant.name,
                    subdomain: tenant.subdomain,
                    isActive: tenant.isActive,
                },
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    tenantId: user.tenantId,
                },
                request,
            };
        } catch (error: any) {
            console.error('Error creating teacher request:', error);
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException('فشل في تسجيل المعلم وتفعيل المنصة: ' + (error.message || 'حدث خطأ غير متوقع'));
        }
    }
}
