
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Query } from '@nestjs/common';
import { QuizzesService } from './quizzes.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('quizzes')
@UseGuards(AuthGuard('jwt'))
export class QuizzesController {
    constructor(private readonly quizzesService: QuizzesService) { }

    // ─── إنشاء امتحان (للمدرس) ────────────────────────────────
    @Post()
    create(@Body() createQuizDto: CreateQuizDto) {
        return this.quizzesService.create(createQuizDto);
    }

    // ─── جلب امتحانات المدرس المستقلة ────────────────────────
    @Get('standalone')
    findStandalone(@Query('tenantId') tenantId: string) {
        return this.quizzesService.findStandaloneByTenant(tenantId);
    }

    // ─── جلب الامتحانات المتاحة للطالب ───────────────────────
    @Get('available')
    findAvailable(@Query('tenantId') tenantId: string, @Req() req: any) {
        return this.quizzesService.findAvailableForStudent(tenantId, req.user.id);
    }

    // ─── جلب نتائج الطالب ────────────────────────────────────
    @Get('my-results')
    getMyResults(@Req() req: any) {
        return this.quizzesService.getStudentResults(req.user.id);
    }

    // ─── جلب نتيجة تفصيلية ───────────────────────────────────
    @Get('results/:resultId')
    getResultDetails(@Param('resultId') resultId: string, @Req() req: any) {
        return this.quizzesService.getResultDetails(resultId, req.user.id);
    }

    // ─── نتائج امتحان معين (للمدرس) ──────────────────────────
    @Get(':id/results')
    getQuizResults(@Param('id') id: string) {
        return this.quizzesService.getQuizResultsForTeacher(id);
    }

    // ─── تقرير شامل: كل الطلاب + مين امتحن ومين لا ──────────
    @Get(':id/report')
    getStudentReport(@Param('id') id: string) {
        return this.quizzesService.getQuizStudentReport(id);
    }

    @Get()
    findAll() {
        return this.quizzesService.findAll();
    }

    // ─── جلب امتحان للطالب (بدون إجابات) ────────────────────
    @Get(':id/take')
    findForStudent(@Param('id') id: string, @Req() req: any) {
        return this.quizzesService.findForStudent(id, req.user.id);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.quizzesService.findOne(id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateQuizDto: UpdateQuizDto) {
        return this.quizzesService.update(id, updateQuizDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.quizzesService.remove(id);
    }

    // ─── تسليم الامتحان ───────────────────────────────────────
    @Post(':id/submit')
    submitQuiz(
        @Param('id') quizId: string,
        @Body() body: { answers: Record<string, any> },
        @Req() req: any,
    ) {
        return this.quizzesService.submitQuiz({
            quizId,
            userId: req.user.id,
            answers: body.answers,
        });
    }
}
