import { Controller, Get, Post, Body, Param, UseGuards, Request, Req, Patch, NotFoundException } from '@nestjs/common';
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

        // Fetch real user name from DB for proper display in LiveKit chat
        const userId = req.user.userId || req.user.id;
        const userName = req.user.name || req.user.email || userId;

        const token = await this.liveSessionsService.generateLiveKitToken(roomId, userId, role, userName);

        return {
            token,
            roomId,
            uid: userId,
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
}
