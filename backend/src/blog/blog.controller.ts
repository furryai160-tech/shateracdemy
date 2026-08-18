import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BlogService } from './blog.service';
import { CreateBlogPostDto } from './dto/create-blog-post.dto';
import { UpdateBlogPostDto } from './dto/update-blog-post.dto';

@Controller('blog')
export class BlogController {
    constructor(private readonly blogService: BlogService) {}

    // Public / Student endpoint: get all published articles
    @Get()
    findAll(
        @Query('tenantId') tenantId?: string,
        @Query('category') category?: string,
        @Query('search') search?: string,
    ) {
        return this.blogService.findAll({
            tenantId,
            category,
            search,
            onlyPublished: true,
        });
    }

    // Teacher dashboard endpoint: get all articles including drafts
    @UseGuards(AuthGuard('jwt'))
    @Get('teacher')
    findTeacherPosts(
        @Req() req: any,
        @Query('category') category?: string,
        @Query('search') search?: string,
    ) {
        const tenantId = req.user.tenantId;
        return this.blogService.findAll({
            tenantId,
            category,
            search,
            onlyPublished: false,
        });
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.blogService.findOne(id);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post()
    create(@Body() dto: CreateBlogPostDto, @Req() req: any) {
        const authorId = req.user.userId || req.user.id;
        const tenantId = req.user.tenantId;
        return this.blogService.create(authorId, tenantId, dto);
    }

    @UseGuards(AuthGuard('jwt'))
    @Put(':id')
    update(
        @Param('id') id: string,
        @Body() dto: UpdateBlogPostDto,
        @Req() req: any,
    ) {
        const userId = req.user.userId || req.user.id;
        const userRole = req.user.role;
        return this.blogService.update(id, userId, userRole, dto);
    }

    @UseGuards(AuthGuard('jwt'))
    @Delete(':id')
    remove(@Param('id') id: string, @Req() req: any) {
        const userId = req.user.userId || req.user.id;
        const userRole = req.user.role;
        return this.blogService.remove(id, userId, userRole);
    }

    @Post(':id/like')
    like(@Param('id') id: string) {
        return this.blogService.toggleLike(id);
    }
}
