import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyPrisma = any;

@Injectable()
export class AttendanceService {
  private db: AnyPrisma;

  constructor(private prisma: PrismaService) {
    this.db = prisma;
  }

  // ─────────────────────────────────────────────────────────
  // توليد session جديدة مع token للمدرس (كل 10 ثواني تتجدد)
  // ─────────────────────────────────────────────────────────
  async generateSession(teacherId: string, tenantId: string) {
    if (!tenantId) {
      throw new BadRequestException('حساب المدرس غير مرتبط بمنصة. تواصل مع الأدمن.');
    }

    // إبطال الـ sessions القديمة
    await this.db.attendanceSession.updateMany({
      where: { tenantId, isActive: true },
      data: { isActive: false },
    });

    const token = crypto.randomBytes(16).toString('hex');
    const expiresAt = new Date(Date.now() + 90 * 1000); // 90 ثانية (30+30+30 للـ Desktop)

    const session = await this.db.attendanceSession.create({
      data: {
        tenantId,
        teacherId,
        token,
        expiresAt,
        isActive: true,
      },
    });

    return {
      sessionId: session.id,
      token: session.token,
      expiresAt: session.expiresAt,
      tenantId,
    };
  }

  // ─────────────────────────────────────────────────────────
  // جلب الـ session الحالية للمدرس (يسحبها Desktop App كل 10 ث)
  // ─────────────────────────────────────────────────────────
  async getCurrentSession(tenantId: string) {
    const session = await this.db.attendanceSession.findFirst({
      where: {
        tenantId,
        isActive: true,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!session) {
      return null;
    }

    return {
      sessionId: session.id,
      token: session.token,
      expiresAt: session.expiresAt,
      tenantId,
    };
  }

  // ─────────────────────────────────────────────────────────
  // الطالب يسجل حضور عن طريق مسح الـ QR
  // ─────────────────────────────────────────────────────────
  async scanAttendance(studentId: string, token: string, tenantId: string) {
    // البحث عن الـ session بالـ token
    const whereClause: any = {
      token,
      isActive: true,
      expiresAt: { gt: new Date() },
    };
    // لو في tenantId نضيفه للبحث
    if (tenantId) whereClause.tenantId = tenantId;

    const session = await this.db.attendanceSession.findFirst({
      where: whereClause,
    });

    if (!session) {
      throw new BadRequestException(
        'الكود غير صالح أو منتهي الصلاحية. اطلب من المدرس تحديث الشاشة.',
      );
    }

    // تسجيل الحضور مباشرة بدون التحقق من الـ enrollment
    try {
      const attendance = await this.db.attendance.create({
        data: {
          sessionId: session.id,
          studentId,
          tenantId: session.tenantId,
        },
      });

      return {
        success: true,
        message: '✅ تم تسجيل حضورك بنجاح!',
        scannedAt: attendance.scannedAt,
      };
    } catch (err: any) {
      if (err.code === 'P2002') {
        throw new BadRequestException('تم تسجيل حضورك مسبقاً في هذه الجلسة.');
      }
      throw err;
    }
  }

  // ─────────────────────────────────────────────────────────
  // سجل حضور طالب معين
  // ─────────────────────────────────────────────────────────
  async getStudentAttendance(studentId: string, tenantId?: string) {
    const where: any = { studentId };
    if (tenantId) where.tenantId = tenantId;

    return this.db.attendance.findMany({
      where,
      include: {
        session: {
          include: {
            teacher: { select: { name: true } },
          },
        },
        tenant: { select: { name: true } },
      },
      orderBy: { scannedAt: 'desc' },
    });
  }

  // ─────────────────────────────────────────────────────────
  // سجل حضور لمدرس معين (لوحة الأدمن)
  // ─────────────────────────────────────────────────────────
  async getTeacherAttendance(tenantId: string) {
    return this.db.attendance.findMany({
      where: { tenantId },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            phone: true,
            parentPhone: true,
            gradeLevel: true,
          },
        },
        session: {
          select: { createdAt: true, expiresAt: true },
        },
      },
      orderBy: { scannedAt: 'desc' },
    });
  }

  // ─────────────────────────────────────────────────────────
  // جلب طلاب كل مدرس مع إحصائيات الحضور (للأدمن)
  // ─────────────────────────────────────────────────────────
  async getStudentsByTeacher(tenantId: string) {
    const tenant = await this.db.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) throw new NotFoundException('المدرس غير موجود');

    // جلب الطلاب عبر الـ enrollments
    const enrollments = await this.db.enrollment.findMany({
      where: { course: { tenantId } },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
            parentPhone: true,
            gradeLevel: true,
          },
        },
        course: { select: { title: true } },
      },
    });

    // تجميع البيانات per student
    const studentMap = new Map<string, any>();

    for (const e of enrollments) {
      const uid = e.user.id;
      if (!studentMap.has(uid)) {
        studentMap.set(uid, {
          ...e.user,
          courses: [],
          attendanceCount: 0,
          lastAttendance: null,
          quizResults: [],
        });
      }
      studentMap.get(uid).courses.push(e.course.title);
    }

    // جلب بيانات الحضور
    const attendances = await this.db.attendance.findMany({
      where: { tenantId },
      orderBy: { scannedAt: 'desc' },
    });

    for (const a of attendances) {
      if (studentMap.has(a.studentId)) {
        const s = studentMap.get(a.studentId);
        s.attendanceCount++;
        if (!s.lastAttendance) s.lastAttendance = a.scannedAt;
      }
    }

    // جلب درجات الاختبارات
    const quizResults = await this.db.quizResult.findMany({
      where: {
        user: { enrollments: { some: { course: { tenantId } } } },
      },
      include: {
        quiz: { select: { title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    for (const qr of quizResults) {
      if (studentMap.has(qr.userId)) {
        studentMap.get(qr.userId).quizResults.push({
          title: qr.quiz.title,
          score: qr.score,
          totalScore: 100,
          passed: qr.passed,
        });
      }
    }

    // جلب عدد sessions المدرس
    const totalSessions = await this.db.attendanceSession.count({
      where: { tenantId },
    });

    return {
      tenantId,
      teacherName: tenant.name,
      totalSessions,
      students: Array.from(studentMap.values()),
    };
  }

  // ─────────────────────────────────────────────────────────
  // جلب كل المدرسين مع عدد طلابهم (للأدمن)
  // ─────────────────────────────────────────────────────────
  async getAllTeachersWithStudents() {
    const tenants = await this.db.tenant.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { users: true },
        },
      },
    });

    return tenants.map((t: any) => ({
      id: t.id,
      name: t.name,
      subdomain: t.subdomain,
      subject: t.subject,
      mobileNumber: t.mobileNumber,
      studentCount: t._count?.users ?? 0,
      isActive: t.isActive,
    }));
  }

  // ─────────────────────────────────────────────────────────
  // جلب قائمة طلاب مدرس معين بالاسم (للأدمن - تسجيل يدوي)
  // ─────────────────────────────────────────────────────────
  async getStudentsListForAdmin(tenantId: string) {
    // 1. جلب الطلاب المسجلين مباشرة تحت هذا المدرس
    const directStudents = await this.db.user.findMany({
      where: { tenantId, role: 'STUDENT' },
      select: { id: true, name: true, phone: true, gradeLevel: true },
    });

    // 2. جلب الطلاب المسجلين في كورسات المدرس
    const enrollments = await this.db.enrollment.findMany({
      where: { course: { tenantId } },
      include: {
        user: {
          select: { id: true, name: true, phone: true, gradeLevel: true },
        },
      },
    });

    // إزالة التكرار بالـ userId
    const seen = new Set<string>();
    const students: any[] = [];
    
    // إضافة الطلاب المباشرين
    for (const student of directStudents) {
      if (!seen.has(student.id)) {
        seen.add(student.id);
        students.push(student);
      }
    }

    // إضافة طلاب الكورسات
    for (const e of enrollments) {
      if (e.user && !seen.has(e.user.id)) {
        seen.add(e.user.id);
        students.push(e.user);
      }
    }

    return students.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ar'));
  }

  // ─────────────────────────────────────────────────────────
  // تسجيل حضور يدوي بدون QR (للأدمن فقط)
  // ─────────────────────────────────────────────────────────
  async recordManualAttendance(studentId: string, tenantId: string, adminId: string) {
    // جلب آخر session نشطة أو نخلق واحدة مؤقتة للتسجيل اليدوي
    let session = await this.db.attendanceSession.findFirst({
      where: {
        tenantId,
        isActive: true,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    // لو مفيش session نشطة، ننشئ واحدة للتسجيل اليدوي
    if (!session) {
      const token = 'manual-' + crypto.randomBytes(8).toString('hex');
      session = await this.db.attendanceSession.create({
        data: {
          tenantId,
          teacherId: adminId,
          token,
          expiresAt: new Date(Date.now() + 60 * 1000),
          isActive: true,
        },
      });
    }

    try {
      const attendance = await this.db.attendance.create({
        data: {
          sessionId: session.id,
          studentId,
          tenantId,
        },
      });

      return {
        success: true,
        message: '✅ تم تسجيل الحضور يدوياً بنجاح!',
        scannedAt: attendance.scannedAt,
        manual: true,
      };
    } catch (err: any) {
      if (err.code === 'P2002') {
        throw new BadRequestException('تم تسجيل حضور هذا الطالب مسبقاً في هذه الجلسة.');
      }
      throw err;
    }
  }
}
