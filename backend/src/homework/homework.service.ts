import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

import { AppNotificationsService } from '../app-notifications/app-notifications.service';

@Injectable()
export class HomeworkService {
  constructor(
      private prisma: PrismaService,
      private notificationsService: AppNotificationsService
  ) {}

  async submit(userId: string, lessonId: string, fileUrl: string) {
    // Upsert so if student resubmits, it updates the previous one
    const existing = await this.prisma.homeworkSubmission.findFirst({
        where: { userId, lessonId }
    });

    if (existing) {
        return this.prisma.homeworkSubmission.update({
            where: { id: existing.id },
            data: { fileUrl, status: 'PENDING', feedback: null }
        });
    }

    const submission = await this.prisma.homeworkSubmission.create({
      data: {
        userId,
        lessonId,
        fileUrl,
      },
      include: {
          user: true,
          lesson: { include: { course: true } }
      }
    });

    if (submission.lesson.course.tenantId) {
        await this.notificationsService.createNotification({
            title: 'تم تسليم واجب جديد',
            message: `الطالب ${submission.user.name} قام بتسليم واجب درس ${submission.lesson.title}`,
            tenantId: submission.lesson.course.tenantId,
            link: '/dashboard/homework'
        });
    }

    return submission;
  }

  async getStudentSubmission(userId: string, lessonId: string) {
    return this.prisma.homeworkSubmission.findFirst({
      where: { userId, lessonId }
    });
  }

  async getTeacherSubmissions(tenantId: string, courseId?: string) {
    const whereClause: any = {
      lesson: {
        course: {
          tenantId
        }
      }
    };

    if (courseId) {
        whereClause.lesson.courseId = courseId;
    }

    return this.prisma.homeworkSubmission.findMany({
      where: whereClause,
      include: {
        user: { select: { name: true, phone: true } },
        lesson: { select: { title: true, course: { select: { title: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async reviewSubmission(id: string, status: string, feedback?: string) {
    return this.prisma.homeworkSubmission.update({
      where: { id },
      data: { status, feedback }
    });
  }
}
