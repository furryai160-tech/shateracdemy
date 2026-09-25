import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
    constructor(
        private prisma: PrismaService,
        private whatsappService: WhatsappService,
    ) { }

    async getStats(currentUser?: any) {
        const whereStudent: any = {};
        const whereTeacher: any = { role: 'TEACHER' };
        const whereCourse: any = {};
        const whereEnrollment: any = {};

        if (currentUser && currentUser.role === 'TEACHER') {
            // Teachers only see their own tenant's students
            whereStudent.tenantId = currentUser.tenantId;
            whereStudent.role = 'STUDENT';

            whereCourse.tenantId = currentUser.tenantId;

            whereEnrollment.course = {
                tenantId: currentUser.tenantId
            };
        }

        const isTeacher = currentUser && currentUser.role === 'TEACHER';
        const isEmployee = currentUser && currentUser.role === 'EMPLOYEE';

        const totalUsers = await this.prisma.user.count({
            where: isTeacher ? whereStudent : { role: 'STUDENT' }
        });

        const totalTeachers = isTeacher
            ? 0
            : await this.prisma.user.count({ where: whereTeacher });

        const totalCourses = await this.prisma.course.count({ where: whereCourse });
        const totalEnrollments = await this.prisma.enrollment.count({ where: whereEnrollment });

        // Revenue calculation
        let estimatedRevenue = 0;
        const chartData: any[] = [];
        const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

        // Only calculate full revenue if not restricted employee without teacher management
        if (!isEmployee || currentUser?.canApproveTeachers) {
            const enrollments = await this.prisma.enrollment.findMany({
                where: whereEnrollment,
                include: { course: true }
            });
            estimatedRevenue = enrollments.reduce((sum: number, e: any) => sum + Number(e.course.price || 0), 0);

            const users = await this.prisma.user.findMany({
                where: isTeacher ? whereStudent : { role: 'STUDENT' },
                select: { createdAt: true }
            });

            for (let i = 5; i >= 0; i--) {
                const date = new Date();
                date.setMonth(date.getMonth() - i);
                const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
                const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);

                const monthEnrollments = enrollments.filter(e => new Date(e.createdAt) >= monthStart && new Date(e.createdAt) <= monthEnd);
                const monthRev = monthEnrollments.reduce((sum: number, e: any) => sum + Number(e.course.price || 0), 0);
                const monthUsers = users.filter(u => new Date(u.createdAt) >= monthStart && new Date(u.createdAt) <= monthEnd).length;

                chartData.push({
                    name: monthNames[date.getMonth()],
                    revenue: monthRev,
                    students: monthUsers
                });
            }
        }

        return {
            totalUsers,       // students only
            totalTeachers,    // teachers only (0 for TEACHER role users)
            totalCourses,
            totalEnrollments,
            revenue: estimatedRevenue,
            chartData
        };
    }

    async getAllUsers(currentUser?: any) {
        const where: any = {};

        if (currentUser && currentUser.role === 'TEACHER') {
            where.tenantId = currentUser.tenantId;
            where.role = 'STUDENT';
        }

        const users = await this.prisma.user.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                gradeLevel: true,
                phone: true,
                parentPhone: true,
                createdAt: true,
                tenant: {
                    select: { name: true }
                },
                enrollments: {
                    select: {
                        course: {
                            select: {
                                tenant: {
                                    select: { name: true }
                                }
                            }
                        }
                    },
                    take: 1
                },
                _count: {
                    select: { enrollments: true }
                }
            }
        });

        return users.map(user => {
            let userTenant = user.tenant;
            if (!userTenant && user.enrollments?.length > 0) {
                userTenant = user.enrollments[0].course?.tenant as any;
            }
            const { enrollments, ...rest } = user;
            return {
                ...rest,
                tenant: userTenant
            };
        });
    }

    async getTeamMembers() {
        return this.prisma.user.findMany({
            where: {
                role: { in: ['SUPER_ADMIN', 'EMPLOYEE' as any] }
            },
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                createdAt: true
            }
        });
    }

    async createUser(data: any, currentUser?: any) {
        if (!data) {
            throw new BadRequestException('بيانات المستخدم غير موجودة');
        }

        const email = data.email ? String(data.email).trim().toLowerCase() : '';
        if (!email) {
            throw new BadRequestException('البريد الإلكتروني مطلوب');
        }

        const password = data.password ? String(data.password).trim() : '';
        if (!password || password.length < 6) {
            throw new BadRequestException('كلمة المرور مطلوبة ويجب ألا تقل عن 6 أحرف');
        }

        const name = data.name ? String(data.name).trim() : '';
        if (!name) {
            throw new BadRequestException('اسم المستخدم مطلوب');
        }

        const phone = data.phone ? String(data.phone).trim() : null;

        // Check if user with this email already exists
        const existingUser = await this.prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            throw new BadRequestException('البريد الإلكتروني مسجل بالفعل لمستخدم آخر');
        }

        // Check phone if provided
        if (phone) {
            const existingByPhone = await this.prisma.user.findFirst({
                where: { phone }
            });
            if (existingByPhone) {
                throw new BadRequestException('رقم الهاتف مسجل بالفعل لمستخدم آخر');
            }
        }

        // Enforce employee creation rules
        if (data.role === 'EMPLOYEE') {
            if (currentUser && currentUser.role !== 'SUPER_ADMIN') {
                throw new BadRequestException('فقط المدير العام يمكنه إضافة موظفين للإدارة');
            }
        }

        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            return await this.prisma.user.create({
                data: {
                    name,
                    email,
                    phone,
                    role: data.role || 'STUDENT',
                    gradeLevel: data.gradeLevel || undefined,
                    password: hashedPassword,
                    tenantId: currentUser?.role === 'TEACHER' ? currentUser.tenantId : undefined
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    role: true,
                    gradeLevel: true,
                    tenantId: true,
                    createdAt: true
                }
            });
        } catch (error: any) {
            console.error('Error in createUser:', error);
            if (error?.code === 'P2002') {
                throw new BadRequestException('البريد الإلكتروني أو رقم الهاتف مسجل بالفعل');
            }
            throw new BadRequestException(error.message || 'فشل إنشاء المستخدم، يرجى التحقق من صحة البيانات');
        }
    }

    async changeUserPassword(userId: string, newPassword: string, currentUser?: any) {
        if (!newPassword || newPassword.trim().length < 6) {
            throw new BadRequestException('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        }
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new BadRequestException('المستخدم غير موجود');
        }
        // Teachers can only change passwords within their own tenant
        if (currentUser?.role === 'TEACHER' && user.tenantId !== currentUser.tenantId) {
            throw new BadRequestException('غير مسموح لك بتغيير باسورد هذا المستخدم');
        }
        const hashedPassword = await bcrypt.hash(newPassword.trim(), 10);
        await this.prisma.user.update({
            where: { id: userId },
            data: { password: hashedPassword },
        });
        return { message: `تم تغيير كلمة المرور لـ "${user.name || user.email}" بنجاح` };
    }

    async getAllCourses(currentUser?: any) {
        const where: any = {};

        if (currentUser && currentUser.role === 'TEACHER') {
            where.tenantId = currentUser.tenantId;
        }

        return this.prisma.course.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { enrollments: true, lessons: true }
                }
            }
        });
    }

    async getCoursesWithParts(currentUser?: any) {
        const where: any = {};
        if (currentUser && currentUser.role === 'TEACHER') {
            where.tenantId = currentUser.tenantId;
        }
        return this.prisma.course.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                parts: {
                    orderBy: { order: 'asc' },
                    select: { id: true, title: true, order: true, price: true }
                },
                _count: { select: { enrollments: true, lessons: true } }
            }
        });
    }


    async getTenantCourses(tenantId: string) {
        return this.prisma.course.findMany({
            where: { tenantId },
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { enrollments: true, lessons: true }
                }
            }
        });
    }

    async manageEnrollment(userId: string, courseId: string, action: 'enroll' | 'unenroll') {
        if (action === 'enroll') {
            return this.prisma.enrollment.create({
                data: {
                    userId,
                    courseId
                }
            });
        } else {
            return this.prisma.enrollment.deleteMany({
                where: {
                    userId,
                    courseId
                }
            });
        }
    }

    // Teacher Requests Management

    async getTeacherRequests() {
        return this.prisma.teacherRequest.findMany({
            orderBy: { createdAt: 'desc' }
        });
    }

    async approveTeacherRequest(requestId: string) {
        const request = await this.prisma.teacherRequest.findUnique({
            where: { id: requestId }
        });

        if (!request) {
            throw new BadRequestException('Request not found');
        }

        if (request.status !== 'PENDING') {
            throw new BadRequestException('Request already processed');
        }

        const subdomain = request.domain.toLowerCase().replace(/[^a-z-]/g, '');

        if (!subdomain) {
            throw new BadRequestException('اسم الرابط (Subdomain) غير صالح، يحتوي على أحرف عربية فقط أو غير مدعومة. يرجى رفض الطلب أو التواصل مع مقدمه لتعديله.');
        }

        // Check if subdomain is already taken
        const existingTenant = await this.prisma.tenant.findUnique({ where: { subdomain } });
        if (existingTenant) {
            throw new BadRequestException('اسم الرابط (Subdomain) مسجل مسبقاً، يرجى التواصل مع مقدم الطلب لتغييره أو رفض الطلب');
        }

        // Check if email is already registered
        const existingUser = await this.prisma.user.findUnique({ where: { email: request.email } });
        if (existingUser) {
            throw new BadRequestException('البريد الإلكتروني للمعلم مسجل مسبقاً في النظام كطالب أو معلم آخر');
        }

        try {
            // 1. Create Tenant (School)
            const tenant = await this.prisma.tenant.create({
                data: {
                    name: request.name,
                    subdomain: subdomain,
                    mobileNumber: request.phone,
                    subject: request.subject,
                    grades: request.grades as any, // Cast Json to string[]
                    isActive: true // Activated directly on approval
                }
            });

            // 2. Create User
            const user = await this.prisma.user.create({
                data: {
                    name: request.name,
                    email: request.email,
                    phone: request.phone,
                    password: request.password, // Already hashed
                    role: 'TEACHER',
                    tenantId: tenant.id
                }
            });

            // 3. Mark request as approved
            await this.prisma.teacherRequest.update({
                where: { id: requestId },
                data: { status: 'APPROVED' }
            });

            // Send WhatsApp welcome message to teacher
            if (request.phone) {
                this.whatsappService.sendWelcomeMessage({
                    phone: request.phone,
                    name: request.name,
                    role: 'TEACHER',
                    subdomain,
                }).catch(err => {
                    console.warn('Failed to send approval WhatsApp to teacher:', err?.message);
                });
            }

            return { user, tenant };
        } catch (error: any) {
            console.error('Error approving teacher request:', error);
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException('حدث خطأ أثناء حفظ بيانات المعلم، يرجى المحاولة مرة أخرى.');
        }
    }

    async rejectTeacherRequest(requestId: string, reason?: string) {
        const request = await this.prisma.teacherRequest.findUnique({
            where: { id: requestId }
        });

        const updated = await this.prisma.teacherRequest.update({
            where: { id: requestId },
            data: {
                status: 'REJECTED',
                adminNotes: reason
            }
        });

        // Send WhatsApp notice to teacher
        if (request?.phone) {
            const reasonText = reason ? `السبب: ${reason}` : 'يرجى مراجعة إدارة المنصة لتحديث واستكمال البيانات المطلوبة.';
            const rejectionMsg =
                `أهلاً أستاذ/ة *${request.name || 'الفاضل'}* 🌸\n` +
                `بخصوص طلب انضمامك لأكاديمية الشاطر:\n` +
                `${reasonText}\n\n` +
                `لأي استفسار يمكنك التواصل مع الإدارة.`;

            this.whatsappService.sendMessage(request.phone, rejectionMsg).catch(err => {
                console.warn('Failed to send rejection WhatsApp to teacher:', err?.message);
            });
        }

        return updated;
    }

    async sendManualWhatsapp(phone: string, message: string) {
        if (!phone || !message) {
            throw new BadRequestException('رقم الهاتف والرسالة مطلوبان');
        }
        const success = await this.whatsappService.sendMessage(phone, message);
        return {
            success,
            message: success ? 'تم إرسال رسالة الواتساب بنجاح ✅' : 'تعذر إرسال رسالة الواتساب - تأكد من اتصال الواتساب ومسح الـ QR'
        };
    }

    async sendManualSms(phone: string, message: string) {
        return this.sendManualWhatsapp(phone, message);
    }

    async activateTenant(tenantId: string, startDate: Date, endDate: Date) {
        return this.prisma.tenant.update({
            where: { id: tenantId },
            data: {
                isActive: true,
                subscriptionStart: startDate,
                subscriptionEnd: endDate
            }
        });
    }

    async deactivateTenant(tenantId: string) {
        return this.prisma.tenant.update({
            where: { id: tenantId },
            data: {
                isActive: false
            }
        });
    }

    async getAllTenants() {
        return this.prisma.tenant.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { users: true, courses: true }
                }
            }
        });
    }


    async createInstructor(data: any) {
        try {
            console.log('Admin creating instructor:', data);

            // 1. Create Tenant (School)
            // Ensure subdomain is unique.
            const subdomain = data.domain?.toLowerCase().replace(/[^a-z-]/g, '') || '';
            if (!subdomain) {
                throw new BadRequestException('Invalid subdomain provided');
            }

            // Check if subdomain exists
            const existingTenant = await this.prisma.tenant.findUnique({ where: { subdomain } });
            if (existingTenant) {
                throw new BadRequestException('الرابط الفرعي (Subdomain) مسجل مسبقاً لمنصة أخرى');
            }

            // Check if email exists
            const existingUser = await this.prisma.user.findUnique({ where: { email: data.email } });
            if (existingUser) {
                throw new BadRequestException('البريد الإلكتروني مسجل مسبقاً');
            }

            const tenant = await this.prisma.tenant.create({
                data: {
                    name: data.name,
                    subdomain: subdomain,
                    mobileNumber: data.phone,
                    subject: data.subject,
                    grades: (data.grades || []) as any,
                    isActive: true
                }
            });

            // 2. Create User
            const hashedPassword = await bcrypt.hash(data.password, 10);

            const user = await this.prisma.user.create({
                data: {
                    name: data.name,
                    email: data.email,
                    phone: data.phone,
                    password: hashedPassword,
                    role: 'TEACHER',
                    tenantId: tenant.id
                }
            });

            return { user, tenant };
        } catch (error) {
            console.error('Error in createInstructor:', error);
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException('فشل إنشاء حساب المعلم، يرجى المحاولة مرة أخرى.');
        }
    }

    async deleteTenant(tenantId: string) {
        // 1. Delete records tied to Courses of this tenant
        await this.prisma.quizResult.deleteMany({ where: { quiz: { lesson: { course: { tenantId } } } } });
        await this.prisma.quiz.deleteMany({ where: { lesson: { course: { tenantId } } } });
        await this.prisma.lessonProgress.deleteMany({ where: { lesson: { course: { tenantId } } } });
        await this.prisma.enrollment.deleteMany({ where: { course: { tenantId } } });
        await this.prisma.lesson.deleteMany({ where: { course: { tenantId } } });
        await this.prisma.liveSession.deleteMany({ where: { course: { tenantId } } });
        await this.prisma.course.deleteMany({ where: { tenantId } });

        // 2. Delete newly added modules tied to this tenant directly
        await this.prisma.liveSession.deleteMany({ where: { tenantId } });
        await this.prisma.attendance.deleteMany({ where: { tenantId } });
        await this.prisma.attendanceSession.deleteMany({ where: { tenantId } });
        await this.prisma.aiConfig.deleteMany({ where: { tenantId } });
        await this.prisma.walletTransaction.deleteMany({ where: { tenantId } });

        // 3. Delete records tied to Users of this tenant
        await this.prisma.quizResult.deleteMany({ where: { user: { tenantId } } });
        await this.prisma.lessonProgress.deleteMany({ where: { user: { tenantId } } });
        await this.prisma.enrollment.deleteMany({ where: { user: { tenantId } } });
        await this.prisma.walletTransaction.deleteMany({ where: { user: { tenantId } } });
        await this.prisma.attendance.deleteMany({ where: { student: { tenantId } } });
        await this.prisma.attendanceSession.deleteMany({ where: { teacher: { tenantId } } });
        await this.prisma.liveSession.deleteMany({ where: { teacher: { tenantId } } });

        // 4. Finally, delete the users and the tenant
        await this.prisma.user.deleteMany({ where: { tenantId } });
        return this.prisma.tenant.delete({ where: { id: tenantId } });
    }

    async deleteUser(userId: string, currentUser?: any) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new BadRequestException('المستخدم غير موجود');

        // TEACHER can only delete students in their tenant
        if (currentUser?.role === 'TEACHER') {
            if (user.tenantId !== currentUser.tenantId || user.role !== 'STUDENT') {
                throw new BadRequestException('لا تملك صلاحية حذف هذا المستخدم');
            }
        }

        // Prevent deleting SUPER_ADMIN
        if (user.role === 'SUPER_ADMIN') {
            throw new BadRequestException('لا يمكن حذف حساب المسؤول الرئيسي');
        }

        try {
            // Delete related records across all models in safe order
            await this.prisma.enrollment.deleteMany({ where: { userId } }).catch(() => {});
            await this.prisma.partEnrollment.deleteMany({ where: { userId } }).catch(() => {});
            await this.prisma.quizResult.deleteMany({ where: { userId } }).catch(() => {});
            await this.prisma.lessonProgress.deleteMany({ where: { userId } }).catch(() => {});
            await this.prisma.walletTransaction.deleteMany({ where: { userId } }).catch(() => {});
            await this.prisma.notePurchase.deleteMany({ where: { userId } }).catch(() => {});
            await this.prisma.homeworkSubmission.deleteMany({ where: { userId } }).catch(() => {});
            await this.prisma.appNotification.deleteMany({ where: { userId } }).catch(() => {});
            await this.prisma.exemptionRequest.deleteMany({ where: { userId } }).catch(() => {});
            await this.prisma.attendance.deleteMany({ where: { studentId: userId } }).catch(() => {});
            await this.prisma.attendanceSession.deleteMany({ where: { teacherId: userId } }).catch(() => {});
            await this.prisma.liveSession.deleteMany({ where: { teacherId: userId } }).catch(() => {});
            await this.prisma.forumVote.deleteMany({ where: { userId } }).catch(() => {});
            await this.prisma.forumComment.deleteMany({ where: { authorId: userId } }).catch(() => {});
            await this.prisma.forumPost.deleteMany({ where: { authorId: userId } }).catch(() => {});
            await this.prisma.blogPost.deleteMany({ where: { authorId: userId } }).catch(() => {});

            await this.prisma.user.delete({ where: { id: userId } });
            return { message: 'تم حذف المستخدم بنجاح' };
        } catch (error: any) {
            console.error('Error in deleteUser:', error);
            throw new BadRequestException('فشل حذف المستخدم، يرجى التأكد من عدم ارتباطه بعمليات نشطة');
        }
    }

    async factoryReset() {
        // Warning: This physically deletes everything in the platform EXCEPT SUPER_ADMIN.
        await this.prisma.enrollment.deleteMany({});
        await this.prisma.quizResult.deleteMany({});
        await this.prisma.quiz.deleteMany({});
        await this.prisma.lessonProgress.deleteMany({});
        await this.prisma.walletTransaction.deleteMany({});
        await this.prisma.lesson.deleteMany({});
        await this.prisma.course.deleteMany({});
        await this.prisma.teacherRequest.deleteMany({});

        // Delete all users except SUPER_ADMIN
        await this.prisma.user.deleteMany({
            where: {
                role: { not: 'SUPER_ADMIN' }
            }
        });

        // Delete all tenants
        await this.prisma.tenant.deleteMany({});

        return { message: 'Platform data has been completely wiped, except for Super Admin.' };
    }
}

