import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
  ForbiddenException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AttendanceService } from './attendance.service';

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  // ─── POST /attendance/generate ───
  // المدرس يولد session جديدة (الـ Desktop App بيكلها كل 10 ث)
  @UseGuards(AuthGuard('jwt'))
  @Post('generate')
  async generateSession(@Request() req: any) {
    return this.attendanceService.generateSession(
      req.user.sub,
      req.user.tenantId,
    );
  }

  // ─── GET /attendance/current/:tenantId ───
  // Desktop App تجيب الـ token الحالي للمدرس (بدون auth لأن التطبيق بيكلها)
  @Get('current/:tenantId')
  async getCurrentSession(@Param('tenantId') tenantId: string) {
    const session = await this.attendanceService.getCurrentSession(tenantId);
    return session || { token: null, expired: true };
  }

  // ─── POST /attendance/scan ───
  // الطالب يسجل حضور عبر مسح الـ QR
  @UseGuards(AuthGuard('jwt'))
  @Post('scan')
  async scanAttendance(
    @Body() body: { token: string; tenantId: string },
    @Request() req: any,
  ) {
    return this.attendanceService.scanAttendance(
      req.user.sub,
      body.token,
      body.tenantId,
    );
  }

  // ─── GET /attendance/my ───
  // الطالب يشوف سجل حضوره
  @UseGuards(AuthGuard('jwt'))
  @Get('my')
  async getMyAttendance(@Request() req: any) {
    return this.attendanceService.getStudentAttendance(req.user.sub);
  }

  // ─── GET /attendance/student/:studentId/:tenantId ───
  // الأدمن يشوف حضور طالب عند مدرس معين
  @UseGuards(AuthGuard('jwt'))
  @Get('student/:studentId/:tenantId')
  async getStudentAttendance(
    @Param('studentId') studentId: string,
    @Param('tenantId') tenantId: string,
  ) {
    return this.attendanceService.getStudentAttendance(studentId, tenantId);
  }

  // ─── GET /attendance/teacher/:tenantId ───
  // جلب سجل حضور لمدرس معين
  @UseGuards(AuthGuard('jwt'))
  @Get('teacher/:tenantId')
  async getTeacherAttendance(@Param('tenantId') tenantId: string) {
    return this.attendanceService.getTeacherAttendance(tenantId);
  }

  // ─── GET /attendance/students/:tenantId ───
  // جلب طلاب مدرس مع إحصائيات كاملة
  @UseGuards(AuthGuard('jwt'))
  @Get('students/:tenantId')
  async getStudentsByTeacher(@Param('tenantId') tenantId: string) {
    return this.attendanceService.getStudentsByTeacher(tenantId);
  }

  // ─── GET /attendance/teachers ───
  // جلب كل المدرسين مع عدد طلابهم (للأدمن)
  @UseGuards(AuthGuard('jwt'))
  @Get('teachers')
  async getAllTeachers() {
    return this.attendanceService.getAllTeachersWithStudents();
  }

  // ─── GET /attendance/admin/students/:tenantId ───
  // الأدمن يجلب قائمة طلاب مدرس معين بالاسم
  @UseGuards(AuthGuard('jwt'))
  @Get('admin/students/:tenantId')
  async getStudentsForAdmin(
    @Param('tenantId') tenantId: string,
    @Request() req: any,
  ) {
    const role = (req.user.role || '').toUpperCase();
    if (role !== 'SUPER_ADMIN' && role !== 'TEACHER') {
      throw new ForbiddenException('غير مصرح لك بهذه العملية');
    }
    return this.attendanceService.getStudentsListForAdmin(tenantId);
  }

  // ─── POST /attendance/admin/manual ───
  // الأدمن يسجل حضور طالب يدوياً (للطلاب بدون موبايل)
  @UseGuards(AuthGuard('jwt'))
  @Post('admin/manual')
  async manualAttendance(
    @Body() body: { studentId: string; tenantId: string },
    @Request() req: any,
  ) {
    const role = (req.user.role || '').toUpperCase();
    if (role !== 'SUPER_ADMIN' && role !== 'TEACHER') {
      throw new ForbiddenException('غير مصرح لك بهذه العملية');
    }
    return this.attendanceService.recordManualAttendance(
      body.studentId,
      body.tenantId,
      req.user.sub,
    );
  }
}
