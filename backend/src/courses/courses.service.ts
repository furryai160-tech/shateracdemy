
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CoursesService {
    constructor(private prisma: PrismaService) { }

    async create(createCourseDto: CreateCourseDto, userId?: string) {
        if (!createCourseDto.tenantId && userId) {
            const user = await this.prisma.user.findUnique({ where: { id: userId } });
            if (user?.tenantId) {
                createCourseDto.tenantId = user.tenantId;
            }
        }

        return this.prisma.course.create({
            data: renderData(createCourseDto),
        });
    }

    async findAll(tenantId?: string) {
        const where = tenantId ? { tenantId } : {};
        return this.prisma.course.findMany({
            where,
            include: {
                lessons: {
                    orderBy: { order: 'asc' }
                },
                parts: {
                    orderBy: { order: 'asc' },
                    include: { 
                        lessons: {
                            orderBy: { order: 'asc' }
                        }
                    }
                }
            }
        });
    }

    async findOne(id: string) {
        const course = await this.prisma.course.findUnique({
            where: { id },
            include: {
                lessons: {
                    orderBy: { order: 'asc' },
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        order: true,
                        dripDelay: true,
                        isFree: true,
                        partId: true,
                        // ⚠️ videoId & videoProvider are EXCLUDED for public view
                    }
                },
                parts: {
                    orderBy: { order: 'asc' },
                    include: {
                        lessons: {
                            orderBy: { order: 'asc' },
                            select: {
                                id: true,
                                title: true,
                                description: true,
                                order: true,
                                dripDelay: true,
                                isFree: true,
                                partId: true
                            }
                        }
                    }
                }
            }
        });
        if (!course) {
            throw new NotFoundException(`Course #${id} not found`);
        }
        return course;
    }

    /**
     * Returns full course data WITH videoIds — only for enrolled students.
     * Called by GET /courses/:id/player (JWT protected + enrollment check)
     */
    async findOneForPlayer(courseId: string, userId: string) {
        console.log(`[Player] userId=${userId}, courseId=${courseId}`);

        // 1. Verify course exists
        const course = await this.prisma.course.findUnique({
            where: { id: courseId },
            include: { 
                lessons: {
                    orderBy: { order: 'asc' }
                },
                parts: {
                    orderBy: { order: 'asc' },
                    include: { 
                        lessons: {
                            orderBy: { order: 'asc' }
                        } 
                    }
                }
            }
        });
        if (!course) {
            throw new NotFoundException(`Course #${courseId} not found`);
        }

        // 2. Check enrollment — use Number() to safely convert Prisma Decimal
        const coursePrice = Number(course.price ?? 0);
        console.log(`[Player] coursePrice=${coursePrice}`);

        if (coursePrice > 0) {
            // Find enrollment for THIS exact user
            const enrollment = await this.prisma.enrollment.findUnique({
                where: {
                    userId_courseId: { userId, courseId }
                }
            });
            console.log(`[Player] enrollment found:`, enrollment ? 'YES' : 'NO');

            if (!enrollment) {
                // Check part enrollments to determine which parts are unlocked
                const partEnrollments = await this.prisma.partEnrollment.findMany({
                    where: { userId, part: { courseId } }
                });
                const purchasedPartIds = partEnrollments.map(pe => pe.partId);

                if (purchasedPartIds.length === 0) {
                    // Check if there are any free parts or lessons
                    const hasFreeParts = course.parts.some(p => Number(p.price || 0) <= 0);
                    const hasFreeLessons = course.lessons.some(l => l.isFree);
                    
                    if (!hasFreeParts && !hasFreeLessons) {
                        // DEBUG: Show all enrollments for this course to detect userId mismatch
                        const allEnrollments = await this.prisma.enrollment.findMany({
                            where: { courseId },
                            select: { userId: true, createdAt: true }
                        });
                        console.log(`[Player] All enrollments for this course:`, JSON.stringify(allEnrollments));

                        throw new ForbiddenException('You must be enrolled in this course to access its content.');
                    }
                }
            }
        }

        // Fetch part enrollments again if it was a free course (or just use the ones we fetched)
        const partEnrollments = await this.prisma.partEnrollment.findMany({
            where: { userId, part: { courseId } }
        });
        const purchasedPartIds = partEnrollments.map(pe => pe.partId);

        const rawEnrollment = await this.prisma.enrollment.findUnique({
            where: { userId_courseId: { userId, courseId } }
        });

        const hasPaidParts = course.parts && course.parts.some(p => Number(p.price || 0) > 0);
        let isFullyEnrolled = false;

        if (rawEnrollment) {
            if (coursePrice > 0) {
                isFullyEnrolled = true; // They bought the full paid course
            } else if (!hasPaidParts) {
                isFullyEnrolled = true; // Free course with no paid parts
            } else {
                isFullyEnrolled = false; // Free course WITH paid parts -> they must buy parts
            }
        }

        // Pre-calculate which parts are free
        const freePartIds = course.parts.filter(p => Number(p.price || 0) <= 0).map(p => p.id);

        course.lessons = course.lessons.map(lesson => {
            const isFreeLesson = lesson.isFree;
            const isFreePart = lesson.partId && freePartIds.includes(lesson.partId);
            
            if (!isFullyEnrolled && !isFreeLesson && !isFreePart && lesson.partId && !purchasedPartIds.includes(lesson.partId)) {
                return {
                    ...lesson,
                    videoId: null,
                    videoProvider: null,
                    pdfUrl: null
                } as any;
            }
            return lesson;
        });

        course.parts = course.parts.map(part => {
            const isFreePart = Number(part.price || 0) <= 0;
            if (!isFullyEnrolled && !isFreePart && !purchasedPartIds.includes(part.id)) {
                part.lessons = part.lessons.map(lesson => {
                    if (lesson.isFree) return lesson;
                    return {
                        ...lesson,
                        videoId: null,
                        videoProvider: null,
                        pdfUrl: null
                    } as any;
                });
            }
            return part;
        });

        return { ...course, purchasedPartIds, isFullyEnrolled };
    }

    async update(id: string, updateCourseDto: UpdateCourseDto) {
        return this.prisma.course.update({
            where: { id },
            data: renderData(updateCourseDto),
        });
    }

    async remove(id: string) {
        // ── Cascade delete: remove all related records before deleting the course ──
        // 1. Get all lesson IDs in this course
        const lessons = await this.prisma.lesson.findMany({
            where: { courseId: id },
            select: { id: true },
        });
        const lessonIds = lessons.map((l) => l.id);

        if (lessonIds.length > 0) {
            // 2. Delete LessonProgress for those lessons
            await this.prisma.lessonProgress.deleteMany({
                where: { lessonId: { in: lessonIds } },
            });

            // 3. Get quizzes attached to those lessons & delete their results first
            const quizzes = await this.prisma.quiz.findMany({
                where: { lessonId: { in: lessonIds } },
                select: { id: true },
            });
            const quizIds = quizzes.map((q) => q.id);

            if (quizIds.length > 0) {
                await this.prisma.quizResult.deleteMany({
                    where: { quizId: { in: quizIds } },
                });
                // 4. Delete the quizzes themselves
                await this.prisma.quiz.deleteMany({
                    where: { id: { in: quizIds } },
                });
            }

            // 5. Delete lessons
            await this.prisma.lesson.deleteMany({
                where: { courseId: id },
            });
        }

        // 5.5 Delete Part Enrollments & Parts
        const parts = await this.prisma.coursePart.findMany({
            where: { courseId: id }
        });
        const partIds = parts.map(p => p.id);
        if (partIds.length > 0) {
            await this.prisma.partEnrollment.deleteMany({
                where: { partId: { in: partIds } }
            });
            await this.prisma.coursePart.deleteMany({
                where: { id: { in: partIds } }
            });
        }

        // 6. Delete enrollments
        await this.prisma.enrollment.deleteMany({
            where: { courseId: id },
        });

        // 7. Delete live sessions linked to this course
        await this.prisma.liveSession.deleteMany({
            where: { courseId: id },
        });

        // 8. Finally delete the course
        return this.prisma.course.delete({
            where: { id },
        });
    }
    async getProgress(courseId: string, userId: string) {
        // Fetch all lesson progress for this user in this course
        // First get all lesson IDs in the course
        const course = await this.prisma.course.findUnique({
            where: { id: courseId },
            include: { lessons: { select: { id: true } } }
        });

        if (!course) return [];

        const lessonIds = course.lessons.map((l: { id: string }) => l.id);

        const progress = await this.prisma.lessonProgress.findMany({
            where: {
                userId,
                lessonId: { in: lessonIds },
                isCompleted: true
            }
        });

        return progress;
    }

    async createPart(courseId: string, data: any) {
        return this.prisma.coursePart.create({
            data: {
                ...data,
                courseId
            }
        });
    }

    async updatePart(partId: string, data: any) {
        return this.prisma.coursePart.update({
            where: { id: partId },
            data
        });
    }

    async deletePart(partId: string) {
        // First delete enrollments
        await this.prisma.partEnrollment.deleteMany({
            where: { partId }
        });
        return this.prisma.coursePart.delete({
            where: { id: partId }
        });
    }
}


function renderData(dto: any): any {
    // Helper to format decimal or other specific types if needed
    return dto;
}
