import { Controller, Get, Post, Body, Patch, Param, UseGuards, Request, Query } from '@nestjs/common';
import { HomeworkService } from './homework.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('homework')
@UseGuards(AuthGuard('jwt'))
export class HomeworkController {
  constructor(private readonly homeworkService: HomeworkService) {}

  @Post()
  submit(@Request() req: any, @Body() body: { lessonId: string, fileUrl: string }) {
    return this.homeworkService.submit(req.user.userId, body.lessonId, body.fileUrl);
  }

  @Get('submissions/:lessonId')
  getStudentSubmission(@Request() req: any, @Param('lessonId') lessonId: string) {
    return this.homeworkService.getStudentSubmission(req.user.userId, lessonId);
  }

  // Teacher endpoints
  @Get('teacher')
  getTeacherSubmissions(@Request() req: any, @Query('courseId') courseId?: string) {
    return this.homeworkService.getTeacherSubmissions(req.user.tenantId, courseId);
  }

  @Patch(':id/review')
  reviewSubmission(@Param('id') id: string, @Body() body: { status: string, feedback?: string }) {
    return this.homeworkService.reviewSubmission(id, body.status, body.feedback);
  }
}
