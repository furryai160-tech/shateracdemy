import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBlogPostDto } from './dto/create-blog-post.dto';
import { UpdateBlogPostDto } from './dto/update-blog-post.dto';

@Injectable()
export class BlogService {
    constructor(private prisma: PrismaService) {}

    private get blogPostModel() {
        return (this.prisma as any).blogPost;
    }

    async create(authorId: string, tenantId: string | undefined, dto: CreateBlogPostDto) {
        return this.blogPostModel.create({
            data: {
                title: dto.title,
                content: dto.content,
                coverImage: dto.coverImage,
                images: dto.images || [],
                category: dto.category || 'نصائح وتفوق',
                isPinned: dto.isPinned || false,
                isPublished: dto.isPublished !== undefined ? dto.isPublished : true,
                authorId,
                tenantId: tenantId || null,
            },
            include: {
                author: {
                    select: { id: true, name: true, role: true },
                },
            },
        });
    }

    async findAll(params: {
        tenantId?: string;
        category?: string;
        search?: string;
        onlyPublished?: boolean;
    }) {
        const where: any = {};

        if (params.tenantId) {
            where.tenantId = params.tenantId;
        }

        if (params.category && params.category !== 'all') {
            where.category = params.category;
        }

        if (params.onlyPublished) {
            where.isPublished = true;
        }

        if (params.search) {
            where.OR = [
                { title: { contains: params.search, mode: 'insensitive' } },
                { content: { contains: params.search, mode: 'insensitive' } },
            ];
        }

        return this.blogPostModel.findMany({
            where,
            orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
            include: {
                author: {
                    select: { id: true, name: true, role: true },
                },
            },
        });
    }

    async findOne(id: string) {
        const post = await this.blogPostModel.findUnique({
            where: { id },
            include: {
                author: {
                    select: { id: true, name: true, role: true },
                },
                tenant: {
                    select: { id: true, name: true, subject: true, logoUrl: true },
                },
            },
        });

        if (!post) {
            throw new NotFoundException('المقال أو المنشور غير موجود');
        }

        // زيادة عداد المشاهدات
        await this.blogPostModel.update({
            where: { id },
            data: { viewsCount: { increment: 1 } },
        });

        return post;
    }

    async update(id: string, userId: string, userRole: string, dto: UpdateBlogPostDto) {
        const post = await this.blogPostModel.findUnique({ where: { id } });
        if (!post) throw new NotFoundException('المنشور غير موجود');

        if (post.authorId !== userId && userRole !== 'SUPER_ADMIN') {
            throw new ForbiddenException('غير مصرح لك بتعديل هذا المنشور');
        }

        return this.blogPostModel.update({
            where: { id },
            data: dto,
        });
    }

    async remove(id: string, userId: string, userRole: string) {
        const post = await this.blogPostModel.findUnique({ where: { id } });
        if (!post) throw new NotFoundException('المنشور غير موجود');

        if (post.authorId !== userId && userRole !== 'SUPER_ADMIN') {
            throw new ForbiddenException('غير مصرح لك بحذف هذا المنشور');
        }

        return this.blogPostModel.delete({ where: { id } });
    }

    async toggleLike(id: string) {
        const post = await this.blogPostModel.findUnique({ where: { id } });
        if (!post) throw new NotFoundException('المنشور غير موجود');

        return this.blogPostModel.update({
            where: { id },
            data: { likesCount: { increment: 1 } },
        });
    }
}
