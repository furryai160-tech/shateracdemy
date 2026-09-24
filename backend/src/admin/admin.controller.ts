
import { Controller, Get, Post, Patch, Body, UseGuards, Query, Param, Req, Delete, ForbiddenException } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('SUPER_ADMIN', 'TEACHER', 'EMPLOYEE')
export class AdminController {
    constructor(private readonly adminService: AdminService) { }

    @Get('team')
    getTeamMembers(@Req() req: any) {
        if (req.user.role !== 'SUPER_ADMIN') {
            throw new ForbiddenException('فقط المدير العام يمكنه استعراض وإدارة فريق العمل');
        }
        return this.adminService.getTeamMembers();
    }

    @Get('stats')
    getStats(@Req() req: any) {
        return this.adminService.getStats(req.user);
    }

    @Get('users')
    getAllUsers(@Req() req: any) {
        return this.adminService.getAllUsers(req.user);
    }

    @Post('users')
    createUser(@Body() body: any, @Req() req: any) {
        return this.adminService.createUser(body, req.user);
    }

    @Delete('users/:id')
    deleteUser(@Param('id') id: string, @Req() req: any) {
        return this.adminService.deleteUser(id, req.user);
    }

    @Patch('users/:id/change-password')
    changeUserPassword(
        @Param('id') id: string,
        @Body('newPassword') newPassword: string,
        @Body('masterCode') masterCode: string,
        @Req() req: any
    ) {
        if (!newPassword || newPassword.length < 6) {
            throw new ForbiddenException('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        }
        if (masterCode !== '500500') {
            throw new ForbiddenException('رمز الحماية الرئيسي غير صحيح! لا يمكن إتمام التغيير');
        }
        return this.adminService.changeUserPassword(id, newPassword, req.user);
    }

    @Get('courses')
    getAllCourses(@Req() req: any) {
        return this.adminService.getAllCourses(req.user);
    }

    @Get('courses-with-parts')
    getCoursesWithParts(@Req() req: any) {
        return this.adminService.getCoursesWithParts(req.user);
    }

    @Post('enrollments')
    manageEnrollment(@Body() body: { userId: string; courseId: string; action: 'enroll' | 'unenroll' }) {
        return this.adminService.manageEnrollment(body.userId, body.courseId, body.action);
    }

    @Get('teacher-requests')
    getTeacherRequests() {
        return this.adminService.getTeacherRequests();
    }

    @Post('teacher-requests/:id/approve')
    approveTeacherRequest(@Param('id') id: string) {
        return this.adminService.approveTeacherRequest(id);
    }

    @Post('teacher-requests/:id/reject')
    rejectTeacherRequest(@Param('id') id: string, @Body('reason') reason: string) {
        return this.adminService.rejectTeacherRequest(id, reason);
    }

    @Post('tenants/:id/activate')
    activateTenant(@Param('id') id: string, @Body() body: { start?: string; end?: string }) {
        const start = body?.start ? new Date(body.start) : new Date();
        const end = body?.end ? new Date(body.end) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
        return this.adminService.activateTenant(id, start, end);
    }

    @Post('tenants/:id/deactivate')
    deactivateTenant(@Param('id') id: string) {
        return this.adminService.deactivateTenant(id);
    }

    @Post('tenants/:id/toggle-status')
    toggleTenantStatus(@Param('id') id: string) {
        return this.adminService.toggleTenantStatus(id);
    }

    @Get('tenants/:id/courses')
    getTenantCourses(@Param('id') id: string) {
        return this.adminService.getTenantCourses(id);
    }
    @Post('tenants/:id/delete')
    deleteTenant(@Param('id') id: string) {
        return this.adminService.deleteTenant(id);
    }

    @Get('tenants')
    getAllTenants() {
        return this.adminService.getAllTenants();
    }


    @Post('instructors')
    createInstructor(@Body() body: any) {
        return this.adminService.createInstructor(body);
    }

    @Post('send-sms')
    sendSms(@Body() body: { phone: string; message: string }) {
        return this.adminService.sendManualSms(body.phone, body.message);
    }

    @Delete('factory-reset')
    factoryReset(@Req() req: any) {
        if (req.user.role !== 'SUPER_ADMIN') {
            throw new ForbiddenException('Only SUPER_ADMIN can perform a factory reset');
        }
        return this.adminService.factoryReset();
    }
}
