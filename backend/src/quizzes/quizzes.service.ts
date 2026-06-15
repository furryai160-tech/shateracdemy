
import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { WhatsappService } from '../whatsapp/whatsapp.service';

@Injectable()
export class QuizzesService {
    constructor(
        private prisma: PrismaService,
        private whatsapp: WhatsappService,
    ) { }

    // ─── إنشاء امتحان ────────────────────────────────────────
    async create(createQuizDto: CreateQuizDto) {
        const { tenantId, lessonId, ...rest } = createQuizDto;
        return this.prisma.quiz.create({
            data: {
                ...rest,
                ...(tenantId ? { tenant: { connect: { id: tenantId } } } : {}),
                ...(lessonId ? { lesson: { connect: { id: lessonId } } } : {}),
            },
        });
    }

    // ─── جلب كل امتحانات المدرس المستقلة ─────────────────────
    async findStandaloneByTenant(tenantId: string) {
        return this.prisma.quiz.findMany({
            where: { tenantId, isStandalone: true },
            include: {
                _count: { select: { results: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    // ─── جلب كل الامتحانات المتاحة للطالب (مستقلة) ──────────
    async findAvailableForStudent(tenantId: string, userId: string) {
        const quizzes = await this.prisma.quiz.findMany({
            where: { tenantId, isStandalone: true },
            include: {
                results: {
                    where: { userId },
                    select: { id: true, score: true, totalScore: true, passed: true, createdAt: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return quizzes.map((q) => {
            const attemptsUsed = q.results.length;
            const maxAttempts = q.maxAttempts;
            const canAttempt = maxAttempts === 0 || attemptsUsed < maxAttempts;
            const lastResult = q.results[attemptsUsed - 1] || null;
            return {
                id: q.id,
                title: q.title,
                description: q.description,
                maxAttempts,
                attemptsUsed,
                canAttempt,
                showResults: q.showResults,
                questionCount: Array.isArray(q.questions) ? (q.questions as any[]).length : 0,
                lastResult: lastResult ? {
                    score: lastResult.score,
                    totalScore: lastResult.totalScore,
                    passed: lastResult.passed,
                    date: lastResult.createdAt,
                } : null,
            };
        });
    }

    // ─── جلب امتحان واحد (للحل) ───────────────────────────────
    async findOne(id: string) {
        const quiz = await this.prisma.quiz.findUnique({
            where: { id },
            include: {
                lesson: { include: { course: { include: { tenant: { select: { name: true } } } } } },
            },
        });
        if (!quiz) throw new NotFoundException(`Quiz #${id} not found`);
        return quiz;
    }

    // ─── جلب امتحان للطالب (بدون الإجابات الصحيحة) ──────────
    async findForStudent(id: string, userId: string) {
        const quiz = await this.prisma.quiz.findUnique({
            where: { id },
        });
        if (!quiz) throw new NotFoundException(`Quiz #${id} not found`);

        // تحقق من عدد المحاولات
        const attemptsUsed = await this.prisma.quizResult.count({
            where: { quizId: id, userId },
        });
        if (quiz.maxAttempts > 0 && attemptsUsed >= quiz.maxAttempts) {
            throw new ForbiddenException('لقد استنفدت عدد المحاولات المسموح بها لهذا الامتحان');
        }

        // أرجع الأسئلة بدون correctAnswer
        const questions = Array.isArray(quiz.questions) ? quiz.questions : [];
        const sanitized = questions.map((q: any) => ({
            id: q.id,
            text: q.text,
            options: q.options,
            // correctAnswer مش بيترسل للطالب
        }));

        return {
            id: quiz.id,
            title: quiz.title,
            description: quiz.description,
            maxAttempts: quiz.maxAttempts,
            attemptsUsed,
            questions: sanitized,
        };
    }

    async findAll() {
        return this.prisma.quiz.findMany();
    }

    async update(id: string, updateQuizDto: UpdateQuizDto) {
        return this.prisma.quiz.update({
            where: { id },
            data: updateQuizDto,
        });
    }

    async remove(id: string) {
        return this.prisma.quiz.delete({ where: { id } });
    }

    // ─────────────────────────────────────────────────────────
    // تسليم الامتحان
    // ─────────────────────────────────────────────────────────
    async submitQuiz(params: {
        quizId: string;
        userId: string;
        answers: Record<string, any>;
    }) {
        const { quizId, userId, answers } = params;

        try {
            const quiz = await this.prisma.quiz.findUnique({
                where: { id: quizId },
                include: {
                    lesson: {
                        include: {
                            course: {
                                include: {
                                    tenant: { select: { name: true } },
                                },
                            },
                        },
                    },
                    tenant: { select: { name: true } },
                },
            });
            if (!quiz) throw new NotFoundException(`Quiz #${quizId} not found`);

            // ── تحقق من المحاولات ────────────────────────────────
            const attemptsUsed = await this.prisma.quizResult.count({
                where: { quizId, userId },
            });
            if (quiz.maxAttempts > 0 && attemptsUsed >= quiz.maxAttempts) {
                throw new ForbiddenException('لقد استنفدت عدد المحاولات المسموح بها');
            }

            // ── جيب بيانات الطالب ────────────────────────────────
            const student = await this.prisma.user.findUnique({
                where: { id: userId },
                select: { id: true, name: true, parentPhone: true },
            });
            if (!student) throw new NotFoundException(`User #${userId} not found`);

            // ── احسب الدرجة (مع درجة كل سؤال) ──────────────────
            const questions: any[] = Array.isArray(quiz.questions) ? quiz.questions : [];
            let score = 0;
            // totalScore = مجموع درجات كل الأسئلة (الافتراضي 1 لكل سؤال)
            // لو مفيش أسئلة نحط 1 للامان
            const totalScore = Math.max(
                questions.reduce((sum, q) => sum + (Number(q.points) || 1), 0),
                1
            );

            const safeAnswers = answers && typeof answers === 'object' ? answers : {};

            const detailedAnswers: any[] = questions.map((question: any) => {
                const userAnswer = safeAnswers[question.id];
                const isCorrect = userAnswer !== undefined && userAnswer === question.correctAnswer;
                const questionPoints = Number(question.points) || 1;
                const earnedPoints = isCorrect ? questionPoints : 0;
                if (isCorrect) score += questionPoints;
                return {
                    questionId: question.id,
                    questionText: question.text,
                    userAnswer: userAnswer ?? null,
                    correctAnswer: question.correctAnswer,
                    isCorrect,
                    points: questionPoints,
                    earnedPoints,
                };
            });

            const passed = score / totalScore >= 0.5;

            // ── احفظ النتيجة ─────────────────────────────────────
            const result = await this.prisma.quizResult.create({
                data: {
                    quizId,
                    userId,
                    score,
                    totalScore,
                    passed,
                    answers: detailedAnswers as any,
                },
            });

            // ── أرسل إشعار واتساب لولي الأمر (fire-and-forget) ──
            if (student.parentPhone) {
                const teacherName = quiz.tenant?.name || quiz.lesson?.course?.tenant?.name || 'الأكاديمية';
                const courseName = quiz.lesson?.course?.['title'] || 'امتحان مستقل';

                this.whatsapp.notifyExamResult({
                    parentPhone: student.parentPhone,
                    studentName: student.name || 'الطالب',
                    teacherName,
                    courseName,
                    examName: quiz.title,
                    score,
                    totalScore,
                }).catch((err) => console.error('WhatsApp notify failed:', err));
            }

            const percentage = Math.round((score / totalScore) * 100);

            // ── اعمل رد بناءً على إعدادات المدرس ─────────────────
            if (!quiz.showResults) {
                return {
                    resultId: result.id,
                    message: 'تم تسليم الامتحان بنجاح. سيتم إعلانك بالنتيجة لاحقاً.',
                };
            }

            const response: any = {
                resultId: result.id,
                score,
                totalScore,
                passed,
                percentage,
                attemptsUsed: attemptsUsed + 1,
            };

            if (quiz.showCorrectAnswers) {
                response.detailedAnswers = detailedAnswers;
            }

            return response;

        } catch (err) {
            // إعادة رمي الأخطاء المعروفة كما هي
            if (
                err instanceof NotFoundException ||
                err instanceof ForbiddenException ||
                err instanceof BadRequestException
            ) {
                throw err;
            }
            // سجل الخطأ الغير متوقع بالتفصيل
            console.error(`[submitQuiz] Unexpected error for quiz=${quizId}, user=${userId}:`, err);
            throw new BadRequestException(
                `حدث خطأ أثناء تسليم الامتحان: ${err?.message || 'خطأ غير متوقع'}`
            );
        }
    }

    // ─── جلب نتائج طالب معين ─────────────────────────────────
    async getStudentResults(userId: string) {
        return this.prisma.quizResult.findMany({
            where: { userId },
            include: {
                quiz: {
                    select: {
                        id: true,
                        title: true,
                        showResults: true,
                        showCorrectAnswers: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    // ─── جلب نتيجة تفصيلية واحدة ─────────────────────────────
    async getResultDetails(resultId: string, userId: string) {
        const result = await this.prisma.quizResult.findFirst({
            where: { id: resultId, userId },
            include: {
                quiz: {
                    select: {
                        id: true,
                        title: true,
                        showResults: true,
                        showCorrectAnswers: true,
                    },
                },
            },
        });
        if (!result) throw new NotFoundException('النتيجة غير موجودة');
        if (!result.quiz.showResults) throw new ForbiddenException('النتائج غير متاحة لهذا الامتحان');

        const response: any = {
            id: result.id,
            score: result.score,
            totalScore: result.totalScore,
            passed: result.passed,
            percentage: result.totalScore > 0 ? Math.round((result.score / result.totalScore) * 100) : 0,
            quizTitle: result.quiz.title,
            createdAt: result.createdAt,
        };

        if (result.quiz.showCorrectAnswers && result.answers) {
            response.detailedAnswers = result.answers;
        }

        return response;
    }

    // ─── جلب كل نتائج امتحان معين (للمدرس) ──────────────────
    async getQuizResultsForTeacher(quizId: string) {
        return this.prisma.quizResult.findMany({
            where: { quizId },
            include: {
                user: { select: { id: true, name: true, phone: true, gradeLevel: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    // ─────────────────────────────────────────────────────────
    // تقرير شامل: كل الطلاب + مين امتحن ومين لا
    // ─────────────────────────────────────────────────────────
    async getQuizStudentReport(quizId: string) {
        // 1) جيب بيانات الامتحان + الـ tenantId
        const quiz = await this.prisma.quiz.findUnique({
            where: { id: quizId },
            select: {
                id: true, title: true, tenantId: true,
                maxAttempts: true,
                questions: true,
            },
        });
        if (!quiz) throw new NotFoundException(`Quiz #${quizId} not found`);

        // 2) جيب كل طلاب المدرس
        const students = await this.prisma.user.findMany({
            where: { tenantId: quiz.tenantId, role: 'STUDENT' },
            select: { id: true, name: true, phone: true, gradeLevel: true },
            orderBy: [{ gradeLevel: 'asc' }, { name: 'asc' }],
        });

        // 3) جيب كل النتائج للامتحان ده (آخر محاولة لكل طالب + عدد المحاولات)
        const results = await this.prisma.quizResult.findMany({
            where: { quizId },
            orderBy: { createdAt: 'desc' },
        });

        // بناء map: userId → {best result, attemptsCount}
        const resultMap = new Map<string, { best: typeof results[0]; count: number }>();
        for (const r of results) {
            const existing = resultMap.get(r.userId);
            if (!existing) {
                resultMap.set(r.userId, { best: r, count: 1 });
            } else {
                existing.count++;
                // احتفظ بأعلى درجة
                if (r.score > existing.best.score) existing.best = r;
            }
        }

        // احسب الدرجة الكلية من الأسئلة
        const questions: any[] = Array.isArray(quiz.questions) ? quiz.questions : [];
        const totalPossible = questions.reduce((s, q) => s + (Number(q.points) || 1), 0);

        // 4) دمج الطلاب مع النتائج
        const report = students.map(student => {
            const entry = resultMap.get(student.id);
            if (entry) {
                const pct = totalPossible > 0
                    ? Math.round((entry.best.score / totalPossible) * 100)
                    : 0;
                return {
                    student,
                    attempted: true,
                    attemptsCount: entry.count,
                    score: entry.best.score,
                    totalScore: totalPossible,
                    percentage: pct,
                    passed: entry.best.passed,
                    lastAttempt: entry.best.createdAt,
                };
            }
            return {
                student,
                attempted: false,
                attemptsCount: 0,
                score: null,
                totalScore: totalPossible,
                percentage: null,
                passed: null,
                lastAttempt: null,
            };
        });

        const attempted = report.filter(r => r.attempted).length;

        return {
            quizId,
            quizTitle: quiz.title,
            totalStudents: students.length,
            attempted,
            notAttempted: students.length - attempted,
            totalPossible,
            students: report,
        };
    }
}

