import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AppNotificationsService } from '../app-notifications/app-notifications.service';
import { CreateExemptionDto, ExemptionTypeDto } from './dto/create-exemption.dto';
import { UpdateExemptionStatusDto, RequestStatusDto } from './dto/update-exemption-status.dto';

@Injectable()
export class ExemptionsService {
  constructor(
    private prisma: PrismaService,
    private appNotificationsService: AppNotificationsService,
  ) {}

  /**
   * تقديم طلب إعفاء أو تخفيض من قِبل الطالب
   */
  async create(userId: string, dto: CreateExemptionDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('المستخدم غير موجود');
    }

    // تحديد المدرس/المنصة المستهدفة
    let targetTenantId = dto.tenantId;

    if (!targetTenantId && dto.courseId) {
      const course = await this.prisma.course.findUnique({
        where: { id: dto.courseId },
      });
      if (course) {
        targetTenantId = course.tenantId;
      }
    }

    if (!targetTenantId && user.tenantId) {
      targetTenantId = user.tenantId;
    }

    // إذا تم تمرير ID لمعلم أو لم يتوفر tenantId
    if (targetTenantId) {
      const tenantExists = await this.prisma.tenant.findUnique({ where: { id: targetTenantId } });
      if (!tenantExists) {
        const teacherUser = await this.prisma.user.findUnique({ where: { id: targetTenantId } });
        if (teacherUser?.tenantId) {
          targetTenantId = teacherUser.tenantId;
        } else {
          const fallbackTenant = await this.prisma.tenant.findFirst();
          if (fallbackTenant) {
            targetTenantId = fallbackTenant.id;
          } else {
            const newTenant = await this.prisma.tenant.create({
              data: {
                name: teacherUser?.name || 'منصة المعلم',
                subdomain: 'teacher-' + Date.now().toString(36),
                isActive: true,
              },
            });
            targetTenantId = newTenant.id;
            if (teacherUser) {
              await this.prisma.user.update({ where: { id: teacherUser.id }, data: { tenantId: newTenant.id } });
            }
          }
        }
      }
    } else {
      const anyTenant = await this.prisma.tenant.findFirst();
      if (anyTenant) {
        targetTenantId = anyTenant.id;
      } else {
        const newTenant = await this.prisma.tenant.create({
          data: {
            name: 'منصة المعلم',
            subdomain: 'teacher-' + Date.now().toString(36),
            isActive: true,
          },
        });
        targetTenantId = newTenant.id;
      }
    }

    // إنشاء الطلب
    const request = await this.prisma.exemptionRequest.create({
      data: {
        userId,
        tenantId: targetTenantId,
        courseId: dto.courseId || null,
        type: (dto.type as any) || 'FULL_EXEMPTION',
        discountPercentage: dto.discountPercentage ? Number(dto.discountPercentage) : null,
        reason: dto.reason,
        fileUrl: dto.fileUrl || null,
        status: 'PENDING',
      },
      include: {
        course: true,
        tenant: true,
      },
    });

    // إرسال إشعار فوري للمعلم
    try {
      const studentName = user.name || user.email || 'طالب';
      const typeText = dto.type === ExemptionTypeDto.DISCOUNT ? 'تخفيض' : 'إعفاء كامل';
      await this.appNotificationsService.createNotification({
        title: 'طلب إعفاء/تخفيض جديد 📄',
        message: `قدم الطالب (${studentName}) طلب ${typeText}. اضغط للمراجعة واتخاذ الإجراء.`,
        tenantId: targetTenantId,
        link: '/dashboard/exemptions',
      });
    } catch (err) {
      console.error('Failed to send notification to teacher:', err);
    }

    return request;
  }

  /**
   * جلب طلبات الطالب الحالية والسابقة
   */
  async getMyRequests(userId: string) {
    return this.prisma.exemptionRequest.findMany({
      where: { userId },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            price: true,
            thumbnail: true,
            gradeLevel: true,
            subject: true,
          },
        },
        tenant: {
          select: {
            id: true,
            name: true,
            subject: true,
            mobileNumber: true,
            logoUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * جلب المدرسين والكورسات المتاحة ليختار منها الطالب عند تقديم طلب
   */
  async getTeachersAndCourses(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { tenantId: true, gradeLevel: true },
    });

    // جلب جميع المنصات بدون تقييد بـ isActive
    const tenants = await this.prisma.tenant.findMany({
      select: {
        id: true,
        name: true,
        subject: true,
        grades: true,
        logoUrl: true,
        users: {
          where: { role: 'TEACHER' },
          select: { id: true, name: true, email: true },
          take: 1,
        },
        courses: {
          select: {
            id: true,
            title: true,
            price: true,
            gradeLevel: true,
            subject: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    let formattedTeachers = tenants.map(t => ({
      id: t.id,
      name: t.users?.[0]?.name || t.name || 'معلم المنصة',
      subject: t.subject || 'جميع المواد',
      grades: t.grades || [],
      logoUrl: t.logoUrl,
      courses: t.courses || [],
    }));

    // لو مفيش tenants، نجيب المعلمين من جدول Users
    if (formattedTeachers.length === 0) {
      const teachers = await this.prisma.user.findMany({
        where: { role: 'TEACHER' },
        include: {
          tenant: {
            include: {
              courses: {
                select: {
                  id: true,
                  title: true,
                  price: true,
                  gradeLevel: true,
                  subject: true,
                },
              },
            },
          },
        },
      });

      formattedTeachers = teachers.map(t => ({
        id: t.tenantId || t.id,
        name: t.name || t.email || 'معلم المنصة',
        subject: t.tenant?.subject || 'جميع المواد',
        grades: t.tenant?.grades || [],
        logoUrl: t.tenant?.logoUrl || null,
        courses: t.tenant?.courses || [],
      }));
    }

    // تحديد المعلم الحالي للطالب
    const defaultTenantId = user?.tenantId || (formattedTeachers[0]?.id || null);

    return {
      currentTenantId: defaultTenantId,
      teachers: formattedTeachers,
    };
  }

  /**
   * جلب طلبات الإعفاء الخاصة بلوحة المعلم / الإدارة
   */
  async getTeacherExemptions(currentUser: any, status?: string, search?: string) {
    const where: any = {};

    if (currentUser.role === 'TEACHER') {
      where.tenantId = currentUser.tenantId;
    } else if (currentUser.role === 'EMPLOYEE' && currentUser.tenantId) {
      where.tenantId = currentUser.tenantId;
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { user: { name: { contains: q, mode: 'insensitive' } } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
        { user: { phone: { contains: q, mode: 'insensitive' } } },
        { reason: { contains: q, mode: 'insensitive' } },
      ];
    }

    return this.prisma.exemptionRequest.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            parentPhone: true,
            gradeLevel: true,
            governorate: true,
            createdAt: true,
            _count: {
              select: {
                enrollments: true,
              },
            },
          },
        },
        course: {
          select: {
            id: true,
            title: true,
            price: true,
          },
        },
        tenant: {
          select: {
            id: true,
            name: true,
            subject: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * تحديث حالة الطلب من قِبل المعلم (قبول أو رفض) مع الإجراءات التلقائية
   */
  async updateStatus(id: string, currentUser: any, dto: UpdateExemptionStatusDto) {
    const request = await this.prisma.exemptionRequest.findUnique({
      where: { id },
      include: {
        user: true,
        course: true,
        tenant: true,
      },
    });

    if (!request) {
      throw new NotFoundException('طلب الإعفاء غير موجود');
    }

    if (currentUser.role === 'TEACHER' && request.tenantId !== currentUser.tenantId) {
      throw new ForbiddenException('ليس لديك صلاحية لتعديل هذا الطلب');
    }

    // تحديث الطلب
    const updated = await this.prisma.exemptionRequest.update({
      where: { id },
      data: {
        status: dto.status as any,
        teacherNotes: dto.teacherNotes || null,
      },
      include: {
        user: true,
        course: true,
        tenant: true,
      },
    });

    // إذا تمت الموافقة وكان مطلوب التسجيل التلقائي في الكورس
    if (dto.status === RequestStatusDto.APPROVED) {
      if (dto.autoEnroll && request.courseId) {
        try {
          const existingEnrollment = await this.prisma.enrollment.findUnique({
            where: {
              userId_courseId: {
                userId: request.userId,
                courseId: request.courseId,
              },
            },
          });

          if (!existingEnrollment) {
            await this.prisma.enrollment.create({
              data: {
                userId: request.userId,
                courseId: request.courseId,
                progress: 0,
              },
            });
          }
        } catch (err) {
          console.error('Error auto-enrolling student:', err);
        }
      }

      // شحن رصيد المحفظة إن تم تحديده
      if (dto.grantWalletCredit && Number(dto.grantWalletCredit) > 0) {
        const credit = Number(dto.grantWalletCredit);
        try {
          await this.prisma.user.update({
            where: { id: request.userId },
            data: {
              walletBalance: { increment: credit },
            },
          });

          await this.prisma.walletTransaction.create({
            data: {
              userId: request.userId,
              tenantId: request.tenantId,
              amount: credit,
              type: 'DEPOSIT',
              status: 'APPROVED',
              adminNote: `منحة إعفاء/تخفيض معتمدة من المعلم (${request.tenant?.name || 'الإدارة'})`,
            },
          });
        } catch (err) {
          console.error('Error granting wallet credit:', err);
        }
      }

      // إرسال إشعار قبول للطالب
      try {
        const courseTitle = request.course ? ` في كورس "${request.course.title}"` : '';
        const notes = dto.teacherNotes ? ` - ملاحظات المعلم: ${dto.teacherNotes}` : '';
        await this.appNotificationsService.createNotification({
          title: 'تمت الموافقة على طلب الإعفاء/التخفيض! 🎉',
          message: `تهانينا، تمت الموافقة على طلبك من قِبل ${request.tenant?.name || 'المعلم'}${courseTitle}.${notes}`,
          userId: request.userId,
          link: '/student/exemption',
        });
      } catch (err) {
        console.error('Failed to notify student:', err);
      }
    } else if (dto.status === RequestStatusDto.REJECTED) {
      // إرسال إشعار رفض / اعتذار للطالب
      try {
        const notes = dto.teacherNotes ? ` سبب الرفض: ${dto.teacherNotes}` : '';
        await this.appNotificationsService.createNotification({
          title: 'تحديث بخصوص طلب الإعفاء ℹ️',
          message: `نعتذر منك، لم تتم الموافقة على طلب الإعفاء.${notes}`,
          userId: request.userId,
          link: '/student/exemption',
        });
      } catch (err) {
        console.error('Failed to notify student:', err);
      }
    }

    return updated;
  }

  /**
   * إحصائيات سريعة للمعلم
   */
  async getStats(currentUser: any) {
    const where: any = {};
    if (currentUser.role === 'TEACHER') {
      where.tenantId = currentUser.tenantId;
    } else if (currentUser.role === 'EMPLOYEE' && currentUser.tenantId) {
      where.tenantId = currentUser.tenantId;
    }

    const [total, pending, approved, rejected] = await Promise.all([
      this.prisma.exemptionRequest.count({ where }),
      this.prisma.exemptionRequest.count({ where: { ...where, status: 'PENDING' } }),
      this.prisma.exemptionRequest.count({ where: { ...where, status: 'APPROVED' } }),
      this.prisma.exemptionRequest.count({ where: { ...where, status: 'REJECTED' } }),
    ]);

    return { total, pending, approved, rejected };
  }
}
