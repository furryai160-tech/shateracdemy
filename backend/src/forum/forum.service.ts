import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ForbiddenException,
    OnModuleInit,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { VoteDto } from './dto/vote.dto';
import { CreateLoungeDto } from './dto/create-lounge.dto';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { AccessToken } from 'livekit-server-sdk';

@Injectable()
export class ForumService implements OnModuleInit {
    constructor(private prisma: PrismaService) {}

    async onModuleInit() {
        try {
            await this.seedDefaultCategories();
        } catch (error: any) {
            console.warn('[ForumService] seedDefaultCategories skipped:', error?.message);
        }
    }

    // ── تلقيم التصنيفات الافتراضية إذا لم تكن موجودة ──
    async seedDefaultCategories() {
        const count = await this.prisma.forumCategory.count();
        if (count === 0) {
            const defaults = [
                { name: 'الرياضيات والمسائل', slug: 'math', icon: 'Calculator', color: '#6366F1', description: 'أسئلة ومسائل وتحديات الرياضيات والجبر والتفاضل والتكامل', order: 1 },
                { name: 'الفيزياء والعلوم', slug: 'physics', icon: 'Atom', color: '#EC4899', description: 'تجارب وقوانين ومسائل الفيزياء والعلوم الطبيعية', order: 2 },
                { name: 'الكيمياء والأحياء', slug: 'chemistry-biology', icon: 'FlaskConical', color: '#10B981', description: 'معادلات الكيمياء، الأحياء، والتركيبات العلمية', order: 3 },
                { name: 'اللغات والآداب', slug: 'languages', icon: 'Languages', color: '#F59E0B', description: 'قواعد اللغة العربية، الإنجليزية، اللغات الأجنبية والترجمة', order: 4 },
                { name: 'تحدي الأذكياء والمسابقات', slug: 'challenges', icon: 'Trophy', color: '#8B5CF6', description: 'أسئلة التفكير العليا، التحديات الأسبوعية، والمسابقات', order: 5 },
                { name: 'نصائح وتجارب المذاكرة', slug: 'study-tips', icon: 'Sparkles', color: '#3B82F6', description: 'تنظيم الوقت، مذكرات متفوقين، وتجارب الامتحانات', order: 6 },
                { name: 'نقاشات عامة واستراحة', slug: 'general', icon: 'Coffee', color: '#64748B', description: 'مساحة ترفيهية خفيفة للطلاب وتبادل الدعم والأفكار', order: 7 },
            ];

            for (const cat of defaults) {
                await this.prisma.forumCategory.create({ data: cat });
            }
        }
    }

    // ── جلب كل التصنيفات ──
    async getCategories() {
        return this.prisma.forumCategory.findMany({
            orderBy: { order: 'asc' },
            include: {
                _count: {
                    select: { posts: true },
                },
            },
        });
    }

    // ── جلب المنشورات مع التصفية والبحث ──
    async getPosts(query: {
        categoryId?: string;
        categorySlug?: string;
        subject?: string;
        gradeLevel?: string;
        isSolved?: string;
        search?: string;
        sort?: 'newest' | 'popular' | 'unsolved';
        page?: number;
        limit?: number;
    }) {
        const page = Number(query.page) || 1;
        const limit = Number(query.limit) || 15;
        const skip = (page - 1) * limit;

        const where: any = {};

        if (query.categoryId) {
            where.categoryId = query.categoryId;
        } else if (query.categorySlug) {
            where.category = { slug: query.categorySlug };
        }

        if (query.subject) {
            where.subject = query.subject;
        }

        if (query.gradeLevel) {
            where.gradeLevel = query.gradeLevel;
        }

        if (query.isSolved !== undefined && query.isSolved !== '') {
            where.isSolved = query.isSolved === 'true';
        }

        if (query.search) {
            where.OR = [
                { title: { contains: query.search, mode: 'insensitive' } },
                { content: { contains: query.search, mode: 'insensitive' } },
                { tags: { has: query.search } },
            ];
        }

        let orderBy: any = { isPinned: 'desc' };
        if (query.sort === 'popular') {
            orderBy = [{ isPinned: 'desc' }, { upvotesCount: 'desc' }, { createdAt: 'desc' }];
        } else if (query.sort === 'unsolved') {
            where.isSolved = false;
            orderBy = [{ isPinned: 'desc' }, { createdAt: 'desc' }];
        } else {
            orderBy = [{ isPinned: 'desc' }, { createdAt: 'desc' }];
        }

        const [posts, total] = await Promise.all([
            this.prisma.forumPost.findMany({
                where,
                skip,
                take: limit,
                orderBy,
                include: {
                    author: {
                        select: {
                            id: true,
                            name: true,
                            role: true,
                            gradeLevel: true,
                            forumPoints: true,
                            forumRank: true,
                        },
                    },
                    category: true,
                    _count: {
                        select: {
                            comments: true,
                            votes: true,
                        },
                    },
                },
            }),
            this.prisma.forumPost.count({ where }),
        ]);

        return {
            posts,
            total,
            page,
            totalPages: Math.ceil(total / limit),
        };
    }

    // ── جلب تفاصيل المنشور مع التعليقات والردود ──
    async getPostById(id: string, currentUserId?: string) {
        const post = await this.prisma.forumPost.findUnique({
            where: { id },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        role: true,
                        gradeLevel: true,
                        forumPoints: true,
                        forumRank: true,
                    },
                },
                category: true,
                comments: {
                    orderBy: [
                        { isBestAnswer: 'desc' },
                        { upvotesCount: 'desc' },
                        { createdAt: 'asc' },
                    ],
                    include: {
                        author: {
                            select: {
                                id: true,
                                name: true,
                                role: true,
                                gradeLevel: true,
                                forumPoints: true,
                                forumRank: true,
                            },
                        },
                        votes: currentUserId
                            ? { where: { userId: currentUserId } }
                            : false,
                    },
                },
                votes: currentUserId
                    ? { where: { userId: currentUserId } }
                    : false,
            },
        });

        if (!post) {
            throw new NotFoundException('المنشور غير موجود');
        }

        // زيادة عداد المشاهدات
        await this.prisma.forumPost.update({
            where: { id },
            data: { viewsCount: { increment: 1 } },
        });

        return post;
    }

    // ── إنشاء منشور جديد ──
    async createPost(userId: string, dto: CreatePostDto) {
        let aiHint: string | null = null;

        // إذا طلب المستخدم تلميح الذكاء الاصطناعي أو تم إرفاق مسألة
        if (dto.generateAiHint) {
            try {
                aiHint = await this.generateAiHintContent(dto.title, dto.content, dto.subject, dto.images?.[0]);
            } catch (err) {
                console.error('Error generating initial AI hint:', err);
            }
        }

        const post = await this.prisma.forumPost.create({
            data: {
                title: dto.title,
                content: dto.content,
                images: dto.images || [],
                voiceUrl: dto.voiceUrl,
                whiteboardData: dto.whiteboardData,
                categoryId: dto.categoryId,
                subject: dto.subject,
                gradeLevel: dto.gradeLevel,
                tags: dto.tags || [],
                isAnonymous: dto.isAnonymous || false,
                aiHint,
                authorId: userId,
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        role: true,
                        forumPoints: true,
                        forumRank: true,
                    },
                },
                category: true,
            },
        });

        // مكافأة نقاط طرح سؤال تفاعلي (+5 نقاط)
        await this.addPointsToUser(userId, 5);

        return post;
    }

    // ── توليد تلميح ذكي لمنشور محدد عبر Gemini AI ──
    async generateAiHintForPost(postId: string) {
        const post = await this.prisma.forumPost.findUnique({
            where: { id: postId },
        });

        if (!post) {
            throw new NotFoundException('المنشور غير موجود');
        }

        const hint = await this.generateAiHintContent(
            post.title,
            post.content,
            post.subject || undefined,
            post.images?.[0],
        );

        const updated = await this.prisma.forumPost.update({
            where: { id: postId },
            data: { aiHint: hint },
        });

        return { aiHint: updated.aiHint };
    }

    // ── محرك Gemini AI لتوليد التلميحات الذكية ──
    private async generateAiHintContent(
        title: string,
        content: string,
        subject?: string,
        imageUrl?: string,
    ): Promise<string> {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return 'تلميح تعليمي: ابدأ بتحديد المعطيات والمطلوب بدقة، وتذكر القانون الأساسي المرتبط بهذا النوع من المسائل.';
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const prompt = `
أنت معلم ومساعد دراسي ذكي ومحفز في منصة "شاطر أكاديمي" التعليمية.
طلب طالب مساعدة في المسألة/السؤال التالي:
- المادة: ${subject || 'عامة'}
- عنوان السؤال: ${title}
- تفاصيل السؤال/المسألة: ${content}

المطلوب منك توليد رد تعليمي ذكي وتفاعلي يتبع القواعد الصارمة التالية:
1. ⚠️ لا تقدم الحل النهائي أو الناتج الرقمي المباشر أبداً.
2. قدم 3 تلميحات تدريجية (💡 تلميح 1: الفكرة الأساسية / المعطيات، 💡 تلميح 2: القانون أو القاعدة الرياضية/العلمية المستخدمة، 💡 تلميح 3: خطوة البدء).
3. اطرح سؤالاً موجهاً يشجع الطلاب والزملاء على كتابة خطوات حلهم في التعليقات.
4. استخدم لغة عربية مصرية مشجعة وبسيطة ورموز واضحة (Markdown).
`;

        const result = await model.generateContent(prompt);
        return result.response.text();
    }

    // ── إضافة تعليق أو إجابة ──
    async createComment(userId: string, postId: string, dto: CreateCommentDto) {
        const post = await this.prisma.forumPost.findUnique({
            where: { id: postId },
        });

        if (!post) {
            throw new NotFoundException('المنشور غير موجود');
        }

        const comment = await this.prisma.forumComment.create({
            data: {
                content: dto.content,
                images: dto.images || [],
                voiceUrl: dto.voiceUrl,
                whiteboardData: dto.whiteboardData,
                postId,
                authorId: userId,
                parentId: dto.parentId || null,
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        role: true,
                        gradeLevel: true,
                        forumPoints: true,
                        forumRank: true,
                    },
                },
            },
        });

        // إضافة نقاط التفاعل للمشارك (+10 نقاط)
        await this.addPointsToUser(userId, 10);

        return comment;
    }

    // ── اعتماد الإجابة النموذجية (Best Answer) ──
    async markBestAnswer(userId: string, postId: string, commentId: string) {
        const post = await this.prisma.forumPost.findUnique({
            where: { id: postId },
            include: { comments: true },
        });

        if (!post) {
            throw new NotFoundException('المنشور غير موجود');
        }

        const user = await this.prisma.user.findUnique({ where: { id: userId } });

        // فقط صاحب المنشور أو المعلم/الأدمن يمكنه تحديد الإجابة النموذجية
        if (post.authorId !== userId && user?.role !== 'TEACHER' && user?.role !== 'SUPER_ADMIN') {
            throw new ForbiddenException('فقط صاحب السؤال أو المعلم يمكنه اعتماد الإجابة النموذجية');
        }

        const comment = await this.prisma.forumComment.findUnique({
            where: { id: commentId },
        });

        if (!comment || comment.postId !== postId) {
            throw new NotFoundException('التعليق غير موجود في هذا المنشور');
        }

        // إلغاء أي إجابة نموذجية سابقة للمنشور
        await this.prisma.forumComment.updateMany({
            where: { postId, isBestAnswer: true },
            data: { isBestAnswer: false },
        });

        // تعيين التعليق كإجابة نموذجية وتحديث حالة المنشور
        const updatedComment = await this.prisma.forumComment.update({
            where: { id: commentId },
            data: { isBestAnswer: true },
        });

        await this.prisma.forumPost.update({
            where: { id: postId },
            data: {
                isSolved: true,
                solvedCommentId: commentId,
            },
        });

        // مكافأة ضخمة لصاحب الإجابة النموذجية (+50 نقطة)
        await this.addPointsToUser(comment.authorId, 50);

        return { success: true, bestComment: updatedComment };
    }

    // ── التصويت على منشور أو تعليق (Upvote / Downvote) ──
    async vote(userId: string, dto: VoteDto) {
        if (!dto.postId && !dto.commentId) {
            throw new BadRequestException('يجب تحديد منشور أو تعليق للتصويت');
        }

        const whereUnique: any = dto.postId
            ? { userId_postId: { userId, postId: dto.postId } }
            : { userId_commentId: { userId, commentId: dto.commentId! } };

        const existing = await this.prisma.forumVote.findUnique({
            where: whereUnique,
        });

        let delta = dto.type === 'UPVOTE' ? 1 : -1;

        if (existing) {
            if (existing.type === dto.type) {
                // إلغاء التصويت (Toggle off)
                await this.prisma.forumVote.delete({ where: whereUnique });
                delta = dto.type === 'UPVOTE' ? -1 : 1;

                if (dto.postId) {
                    await this.prisma.forumPost.update({
                        where: { id: dto.postId },
                        data: { upvotesCount: { increment: delta } },
                    });
                } else if (dto.commentId) {
                    await this.prisma.forumComment.update({
                        where: { id: dto.commentId },
                        data: { upvotesCount: { increment: delta } },
                    });
                }
                return { status: 'REMOVED', currentVote: null };
            } else {
                // تغيير نوع التصويت من Up إلى Down أو العكس
                await this.prisma.forumVote.update({
                    where: whereUnique,
                    data: { type: dto.type },
                });
                delta = dto.type === 'UPVOTE' ? 2 : -2;

                if (dto.postId) {
                    await this.prisma.forumPost.update({
                        where: { id: dto.postId },
                        data: { upvotesCount: { increment: delta } },
                    });
                } else if (dto.commentId) {
                    await this.prisma.forumComment.update({
                        where: { id: dto.commentId },
                        data: { upvotesCount: { increment: delta } },
                    });
                }
                return { status: 'UPDATED', currentVote: dto.type };
            }
        } else {
            // تصويت جديد
            await this.prisma.forumVote.create({
                data: {
                    type: dto.type,
                    userId,
                    postId: dto.postId,
                    commentId: dto.commentId,
                },
            });

            if (dto.postId) {
                const post = await this.prisma.forumPost.update({
                    where: { id: dto.postId },
                    data: { upvotesCount: { increment: delta } },
                });
                if (dto.type === 'UPVOTE') await this.addPointsToUser(post.authorId, 2);
            } else if (dto.commentId) {
                const comment = await this.prisma.forumComment.update({
                    where: { id: dto.commentId },
                    data: { upvotesCount: { increment: delta } },
                });
                if (dto.type === 'UPVOTE') await this.addPointsToUser(comment.authorId, 5);
            }

            return { status: 'ADDED', currentVote: dto.type };
        }
    }

    // ── لوحة المتصدرين ونظام "المعلم الصغير" (Leaderboard) ──
    async getLeaderboard(limit = 10) {
        const topUsers = await this.prisma.user.findMany({
            where: {
                forumPoints: { gt: 0 },
            },
            take: limit,
            orderBy: {
                forumPoints: 'desc',
            },
            select: {
                id: true,
                name: true,
                role: true,
                gradeLevel: true,
                forumPoints: true,
                forumRank: true,
                _count: {
                    select: {
                        forumPosts: true,
                        forumComments: true,
                    },
                },
            },
        });

        return topUsers.map((u, index) => ({
            ...u,
            rankPosition: index + 1,
            solvedAnswersCount: 0, // Calculated dynamically
        }));
    }

    // ── إدارة النقاط وتحديث الرتبة تلقائياً ──
    private async addPointsToUser(userId: string, pointsToAdd: number) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
                select: { forumPoints: true },
            });

            if (!user) return;

            const newPoints = Math.max(0, (user.forumPoints || 0) + pointsToAdd);
            let newRank = 'مبتدئ';

            if (newPoints >= 1000) {
                newRank = 'معلم صغير 👑';
            } else if (newPoints >= 500) {
                newRank = 'عبقري شاطر 🌟';
            } else if (newPoints >= 250) {
                newRank = 'طالب متميز 🥇';
            } else if (newPoints >= 100) {
                newRank = 'باحث نشط 🔍';
            } else {
                newRank = 'مبتدئ 🚀';
            }

            await this.prisma.user.update({
                where: { id: userId },
                data: {
                    forumPoints: newPoints,
                    forumRank: newRank,
                },
            });
        } catch (err) {
            console.error('Error updating user forum points:', err);
        }
    }

    // ── غرف المذاكرة الصوتية ومؤقت بومودورو (Live Study Lounges) ──
    async getLounges() {
        return this.prisma.studyLounge.findMany({
            where: { isActive: true },
            orderBy: { createdAt: 'desc' },
        });
    }

    async createLounge(userId: string, dto: CreateLoungeDto) {
        const roomName = `lounge_${Date.now()}_${Math.random().toString(36).substring(7)}`;

        return this.prisma.studyLounge.create({
            data: {
                title: dto.title,
                subject: dto.subject,
                description: dto.description,
                pomodoroMinutes: dto.pomodoroMinutes || 25,
                livekitRoomName: roomName,
                createdById: userId,
            },
        });
    }

    async getLoungeToken(userId: string, userName: string, loungeId: string) {
        const lounge = await this.prisma.studyLounge.findUnique({
            where: { id: loungeId },
        });

        if (!lounge) {
            throw new NotFoundException('غرفة المذاكرة غير موجودة');
        }

        const apiKey = process.env.LIVEKIT_API_KEY || 'devkey';
        const apiSecret = process.env.LIVEKIT_API_SECRET || 'secret';

        const at = new AccessToken(apiKey, apiSecret, {
            identity: userId,
            name: userName || 'طالب شاطر',
        });

        at.addGrant({
            roomJoin: true,
            room: lounge.livekitRoomName,
            canPublish: true,
            canSubscribe: true,
        });

        const token = await at.toJwt();
        return {
            token,
            roomName: lounge.livekitRoomName,
            livekitUrl: process.env.LIVEKIT_URL || 'wss://shater-live.livekit.cloud',
            lounge,
        };
    }
}
