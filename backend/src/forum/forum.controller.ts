import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Query,
    UseGuards,
    Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ForumService } from './forum.service';
import { CreatePostDto } from './dto/create-post.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { VoteDto } from './dto/vote.dto';
import { CreateLoungeDto } from './dto/create-lounge.dto';

@Controller('forum')
export class ForumController {
    constructor(private readonly forumService: ForumService) {}

    // ── التصنيفات ──
    @Get('categories')
    getCategories() {
        return this.forumService.getCategories();
    }

    // ── قائمة المنشورات ──
    @Get('posts')
    getPosts(
        @Query('categoryId') categoryId?: string,
        @Query('categorySlug') categorySlug?: string,
        @Query('subject') subject?: string,
        @Query('gradeLevel') gradeLevel?: string,
        @Query('isSolved') isSolved?: string,
        @Query('search') search?: string,
        @Query('sort') sort?: 'newest' | 'popular' | 'unsolved',
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.forumService.getPosts({
            categoryId,
            categorySlug,
            subject,
            gradeLevel,
            isSolved,
            search,
            sort,
            page,
            limit,
        });
    }

    // ── لوحة المتصدرين ──
    @Get('leaderboard')
    getLeaderboard(@Query('limit') limit?: number) {
        return this.forumService.getLeaderboard(limit ? Number(limit) : 10);
    }

    // ── غرف المذاكرة الصوتية ──
    @Get('lounges')
    getLounges() {
        return this.forumService.getLounges();
    }

    // ── إنشاء غرفة مذاكرة ──
    @UseGuards(AuthGuard('jwt'))
    @Post('lounges')
    createLounge(@Body() dto: CreateLoungeDto, @Req() req: any) {
        const userId = req.user.userId || req.user.id;
        return this.forumService.createLounge(userId, dto);
    }

    // ── الانضمام لغرفة مذاكرة صوتية والحصول على Token ──
    @UseGuards(AuthGuard('jwt'))
    @Get('lounges/:id/token')
    getLoungeToken(@Param('id') loungeId: string, @Req() req: any) {
        const userId = req.user.userId || req.user.id;
        const userName = req.user.name || 'طالب شاطر';
        return this.forumService.getLoungeToken(userId, userName, loungeId);
    }

    // ── تفاصيل منشور محدد ──
    @Get('posts/:id')
    getPostById(@Param('id') id: string, @Req() req: any) {
        // إذا كان هناك توكن يتم استخراج الـ userId للتحقق من تصويتاته
        let currentUserId: string | undefined;
        try {
            if (req.user) {
                currentUserId = req.user.userId || req.user.id;
            }
        } catch {
            // Unauthenticated guest
        }
        return this.forumService.getPostById(id, currentUserId);
    }

    // ── إنشاء منشور جديد ──
    @UseGuards(AuthGuard('jwt'))
    @Post('posts')
    createPost(@Body() dto: CreatePostDto, @Req() req: any) {
        const userId = req.user.userId || req.user.id;
        return this.forumService.createPost(userId, dto);
    }

    // ── طلب توليد تلميح ذكي عبر الذكاء الاصطناعي ──
    @UseGuards(AuthGuard('jwt'))
    @Post('posts/:id/ai-hint')
    generateAiHint(@Param('id') postId: string) {
        return this.forumService.generateAiHintForPost(postId);
    }

    // ── إضافة تعليق / حل ──
    @UseGuards(AuthGuard('jwt'))
    @Post('posts/:id/comments')
    createComment(
        @Param('id') postId: string,
        @Body() dto: CreateCommentDto,
        @Req() req: any,
    ) {
        const userId = req.user.userId || req.user.id;
        return this.forumService.createComment(userId, postId, dto);
    }

    // ── اعتماد الإجابة النموذجية ──
    @UseGuards(AuthGuard('jwt'))
    @Post('posts/:id/best-answer/:commentId')
    markBestAnswer(
        @Param('id') postId: string,
        @Param('commentId') commentId: string,
        @Req() req: any,
    ) {
        const userId = req.user.userId || req.user.id;
        return this.forumService.markBestAnswer(userId, postId, commentId);
    }

    // ── التصويت (Upvote / Downvote) ──
    @UseGuards(AuthGuard('jwt'))
    @Post('vote')
    vote(@Body() dto: VoteDto, @Req() req: any) {
        const userId = req.user.userId || req.user.id;
        return this.forumService.vote(userId, dto);
    }
}
