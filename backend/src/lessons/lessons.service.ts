
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { NotificationsService } from '../scheduler/notifications.service';

@Injectable()
export class LessonsService {
    constructor(
        private prisma: PrismaService,
        private notifications: NotificationsService,
    ) { }

    async create(createLessonDto: CreateLessonDto) {
        // أنشئ الدرس في قاعدة البيانات
        const lesson = await this.prisma.lesson.create({
            data: createLessonDto,
            include: {
                course: {
                    include: { tenant: true },
                },
            },
        });

        // ابعت تنبيه للقناة بمحاضرة جديدة
        if (lesson.course) {
            const tenant = lesson.course.tenant;
            this.notifications.notifyNewLesson({
                lessonTitle: lesson.title,
                teacherName: tenant?.name || 'مدرس',
                subject: tenant?.subject || null,
                gradeLevel: lesson.course.gradeLevel || null,
                courseTitle: lesson.course.title,
            }).catch(() => {}); // عدم تعطيل الـ response لو الإرسال فشل
        }

        return lesson;
    }

    async findAll() {
        return this.prisma.lesson.findMany({
            include: {
                quizzes: true
            }
        });
    }

    async findOne(id: string) {
        const lesson = await this.prisma.lesson.findUnique({
            where: { id },
            include: {
                quizzes: true
            }
        });
        if (!lesson) {
            throw new NotFoundException(`Lesson #${id} not found`);
        }
        return lesson;
    }

    async update(id: string, updateLessonDto: UpdateLessonDto) {
        return this.prisma.lesson.update({
            where: { id },
            data: updateLessonDto,
        });
    }

    async remove(id: string) {
        // ── Cascade delete: remove all related records before deleting the lesson ──

        // 1. Delete lesson progress records
        await this.prisma.lessonProgress.deleteMany({
            where: { lessonId: id },
        });

        // 2. Get quizzes linked to this lesson, delete their results first
        const quizzes = await this.prisma.quiz.findMany({
            where: { lessonId: id },
            select: { id: true },
        });
        const quizIds = quizzes.map((q) => q.id);

        if (quizIds.length > 0) {
            await this.prisma.quizResult.deleteMany({
                where: { quizId: { in: quizIds } },
            });
            await this.prisma.quiz.deleteMany({
                where: { id: { in: quizIds } },
            });
        }

        // 3. Delete the lesson
        return this.prisma.lesson.delete({
            where: { id },
        });
    }

    async complete(lessonId: string, userIdArg: string) {
        const lesson = await this.prisma.lesson.findUnique({
            where: { id: lessonId }
        });

        if (!lesson) {
            throw new NotFoundException(`Lesson #${lessonId} not found`);
        }

        const progress = await this.prisma.lessonProgress.upsert({
            where: {
                userId_lessonId: {
                    userId: userIdArg,
                    lessonId
                }
            },
            update: { isCompleted: true },
            create: {
                userId: userIdArg,
                lessonId,
                isCompleted: true
            }
        });

        // Calculate and update Course progress for Enrollment table
        const totalCourseLessons = await this.prisma.lesson.count({
            where: { courseId: lesson.courseId }
        });

        if (totalCourseLessons > 0) {
            const completedLessons = await this.prisma.lessonProgress.count({
                where: {
                    userId: userIdArg,
                    isCompleted: true,
                    lesson: { courseId: lesson.courseId }
                }
            });

            const courseProgress = Math.round((completedLessons / totalCourseLessons) * 100);

            await this.prisma.enrollment.updateMany({
                where: {
                    userId: userIdArg,
                    courseId: lesson.courseId
                },
                data: {
                    progress: Math.min(courseProgress, 100)
                }
            });
        }

        return progress;
    }
}
