
import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EnrollmentsService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, courseId: string) {
        // Check if already enrolled
        const existing = await this.prisma.enrollment.findUnique({
            where: {
                userId_courseId: {
                    userId,
                    courseId,
                },
            },
        });

        if (existing) {
            throw new BadRequestException('User already enrolled in this course');
        }

        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        const course = await this.prisma.course.findUnique({ where: { id: courseId } });

        if (user && !user.tenantId && course && course.tenantId) {
            await this.prisma.user.update({
                where: { id: userId },
                data: { tenantId: course.tenantId }
            });
        }

        return this.prisma.enrollment.create({
            data: {
                userId,
                courseId,
            },
            include: {
                course: true,
            },
        });
    }

    async createPartEnrollment(userId: string, partId: string) {
        // Check if user and part exist
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new BadRequestException('المستخدم غير موجود');

        const part = await this.prisma.coursePart.findUnique({
            where: { id: partId },
            include: { course: true },
        });
        if (!part) throw new BadRequestException('الشهر (الجزء) غير موجود');

        // Set tenantId on user if not set
        if (!user.tenantId && part.course.tenantId) {
            await this.prisma.user.update({
                where: { id: userId },
                data: { tenantId: part.course.tenantId },
            });
        }

        // Check if already enrolled in this part
        const existing = await this.prisma.partEnrollment.findUnique({
            where: { userId_partId: { userId, partId } },
        });
        if (existing) {
            throw new BadRequestException('الطالب مشترك بالفعل في هذا الشهر');
        }

        return this.prisma.partEnrollment.create({
            data: { userId, partId },
            include: { part: { include: { course: true } } },
        });
    }

    async findMyEnrollments(userId: string) {
        const fullEnrollments = await this.prisma.enrollment.findMany({
            where: { userId },
            include: {
                course: true,
            },
            orderBy: { createdAt: 'desc' }
        });

        const partEnrollments = await this.prisma.partEnrollment.findMany({
            where: { userId },
            include: {
                part: {
                    include: { course: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        const courseMap = new Map<string, any>();

        fullEnrollments.forEach(e => {
            courseMap.set(e.course.id, { ...e, isFullEnrollment: true });
        });

        partEnrollments.forEach((pe: any) => {
            if (pe.part && pe.part.course) {
                if (!courseMap.has(pe.part.course.id)) {
                    courseMap.set(pe.part.course.id, {
                        id: pe.id,
                        userId: pe.userId,
                        courseId: pe.part.course.id,
                        course: pe.part.course,
                        createdAt: pe.createdAt,
                        isFullEnrollment: false
                    });
                }
            }
        });

        return Array.from(courseMap.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }

    async checkEnrollment(userId: string, courseId: string) {
        const enrollment = await this.prisma.enrollment.findUnique({
            where: {
                userId_courseId: { userId, courseId }
            }
        });
        
        const partEnrollments = await this.prisma.partEnrollment.findMany({
            where: {
                userId,
                part: {
                    courseId
                }
            }
        });

        return {
            enrolled: !!enrollment,
            enrollment,
            partEnrollments: partEnrollments.map(pe => pe.partId)
        };
    }

    // جلب المدرسين المسجل عندهم الطالب (لتطبيق الموبايل)
    async getMyTeachers(userId: string) {
        const teacherMap = new Map<string, any>();

        // 1. جلب المدرسين من الـ enrollments
        const enrollments = await this.prisma.enrollment.findMany({
            where: { userId },
            include: {
                course: {
                    include: {
                        tenant: {
                            select: {
                                id: true,
                                name: true,
                                subject: true,
                                mobileNumber: true,
                                subdomain: true,
                                logoUrl: true,
                            },
                        },
                    },
                },
            },
        });

        for (const enrollment of enrollments) {
            const t = enrollment.course?.tenant;
            if (t && !teacherMap.has(t.id)) {
                teacherMap.set(t.id, {
                    id: t.id,
                    name: t.name,
                    subject: t.subject || 'مدرس',
                    mobileNumber: t.mobileNumber,
                    subdomain: t.subdomain,
                    logoUrl: t.logoUrl,
                });
            }
        }

        // 2. Fallback: لو الطالب مرتبط بـ tenant مباشرة (user.tenantId)
        // دا بيحصل لو الطالب سجّل عبر subdomain مدرس معين
        if (teacherMap.size === 0) {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
                include: {
                    tenant: {
                        select: {
                            id: true,
                            name: true,
                            subject: true,
                            mobileNumber: true,
                            subdomain: true,
                            logoUrl: true,
                        },
                    },
                },
            });

            if (user?.tenant) {
                const t = user.tenant;
                teacherMap.set(t.id, {
                    id: t.id,
                    name: t.name,
                    subject: t.subject || 'مدرس',
                    mobileNumber: t.mobileNumber,
                    subdomain: t.subdomain,
                    logoUrl: t.logoUrl,
                });
            }
        }

        return Array.from(teacherMap.values());
    }
}

