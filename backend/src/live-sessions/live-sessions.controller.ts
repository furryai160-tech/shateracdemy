import { Controller, Get, Post, Body, Param, UseGuards, Req, Patch, NotFoundException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { LiveSessionsService } from './live-sessions.service';

@UseGuards(AuthGuard('jwt'))
@Controller('live-sessions')
export class LiveSessionsController {
    constructor(private readonly liveSessionsService: LiveSessionsService) { }

    @Post()
    create(@Body() body: { title: string; description?: string; courseId?: string; scheduledAt: string }, @Req() req: any) {
        const teacherId = req.user.userId || req.user.id;
        const tenantId = req.user.tenantId;
        return this.liveSessionsService.create({ ...body, teacherId, tenantId, scheduledAt: body.scheduledAt as any });
    }

    @Get()
    findAll(@Req() req: any) {
        const tenantId = req.user.tenantId;
        return this.liveSessionsService.findAll(tenantId);
    }

    // Student-facing: returns live + upcoming sessions for the student's tenant
    @Get('student')
    getStudentSessions(@Req() req: any) {
        const tenantId = req.user.tenantId;
        return this.liveSessionsService.getStudentSessions(tenantId);
    }

    @Get(':id')
    async findOne(@Param('id') id: string, @Req() req: any) {
        const tenantId = req.user.tenantId;
        return this.liveSessionsService.getSession(id, tenantId);
    }

    @Patch(':id')
    updateSession(@Param('id') id: string, @Body() body: any, @Req() req: any) {
        const tenantId = req.user.tenantId;
        return this.liveSessionsService.update(id, body, tenantId);
    }

    @Patch(':id/start')
    startSession(@Param('id') id: string, @Req() req: any) {
        const teacherId = req.user.userId || req.user.id;
        const tenantId = req.user.tenantId;
        const role = req.user.role;
        return this.liveSessionsService.startSession(id, teacherId, tenantId, role);
    }

    @Patch(':id/end')
    endSession(@Param('id') id: string, @Req() req: any) {
        const teacherId = req.user.userId || req.user.id;
        const tenantId = req.user.tenantId;
        const role = req.user.role;
        return this.liveSessionsService.endSession(id, teacherId, tenantId, role);
    }

    @Post(':id/token')
    async generateToken(@Param('id') id: string, @Req() req: any) {
        const tenantId = req.user.tenantId;
        const session = await this.liveSessionsService.getSession(id, tenantId);

        const role = (req.user.role === 'TEACHER' || req.user.userId === session.teacherId) ? 'publisher' : 'subscriber';
        const roomId = session.roomId || session.id;

        // جيب الاسم الحقيقي من DB عشان يظهر صح في LiveKit (بدل UUID)
        const userId = req.user.userId || req.user.id;
        const dbName = await this.liveSessionsService.getUserName(userId);
        const userName = dbName || req.user.name || req.user.email || userId;

        const token = await this.liveSessionsService.generateLiveKitToken(roomId, userId, role, userName);

        return {
            token,
            roomId,
            uid: userId,
            userName,
        };
    }

    @Post(':id/ingress')
    async generateIngress(@Param('id') id: string, @Req() req: any) {
        const tenantId = req.user.tenantId;
        const session = await this.liveSessionsService.getSession(id, tenantId);

        // Verify the user is the teacher or admin
        if (session.teacherId !== (req.user.userId || req.user.id) && req.user.role !== 'SUPER_ADMIN') {
            throw new NotFoundException('Only the teacher can generate a stream key');
        }

        const roomId = session.roomId || session.id;
        return this.liveSessionsService.generateIngress(roomId, req.user.userId || req.user.id);
    }

    /**
     * المدرس يفتح ميكروفون طالب معين
     * POST /live-sessions/:id/grant-mic
     * Body: { participantIdentity: string }
     */
    @Post(':id/grant-mic')
    async grantMic(
        @Param('id') id: string,
        @Body() body: { participantIdentity: string },
        @Req() req: any,
    ) {
        const tenantId = req.user.tenantId;
        const session = await this.liveSessionsService.getSession(id, tenantId);

        // فقط المدرس أو الـ SUPER_ADMIN يقدر يفتح الميك
        const userId = req.user.userId || req.user.id;
        if (session.teacherId !== userId && req.user.role !== 'SUPER_ADMIN') {
            throw new NotFoundException('Only the teacher can grant mic access');
        }

        const roomId = session.roomId || session.id;
        await this.liveSessionsService.grantMicAccess(roomId, body.participantIdentity);
        return { success: true, message: 'تم فتح الميكروفون للطالب' };
    }

    /**
     * المدرس يقفل ميكروفون طالب معين
     * POST /live-sessions/:id/revoke-mic
     * Body: { participantIdentity: string }
     */
    @Post(':id/revoke-mic')
    async revokeMic(
        @Param('id') id: string,
        @Body() body: { participantIdentity: string },
        @Req() req: any,
    ) {
        const tenantId = req.user.tenantId;
        const session = await this.liveSessionsService.getSession(id, tenantId);

        const userId = req.user.userId || req.user.id;
        if (session.teacherId !== userId && req.user.role !== 'SUPER_ADMIN') {
            throw new NotFoundException('Only the teacher can revoke mic access');
        }

        const roomId = session.roomId || session.id;
        await this.liveSessionsService.revokeMicAccess(roomId, body.participantIdentity);
        return { success: true, message: 'تم إغلاق الميكروفون' };
    }
}
