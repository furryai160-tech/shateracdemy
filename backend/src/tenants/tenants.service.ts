
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Tenant } from '@prisma/client';
import { IndexingService } from '../indexing/indexing.service';

@Injectable()
export class TenantsService {
    constructor(
        private prisma: PrismaService,
        private indexing: IndexingService,
    ) { }

    async create(data: Prisma.TenantCreateInput): Promise<Tenant> {
        const tenant = await this.prisma.tenant.create({ data });
        // Auto-notify Google + Bing عند إنشاء مدرس جديد
        if (tenant.subdomain) {
            this.indexing.notifyTeacher(tenant.subdomain, tenant.id).catch(() => {});
        }
        return tenant;
    }

    async findAll(): Promise<Tenant[]> {
        return this.prisma.tenant.findMany();
    }

    async findOne(id: string): Promise<Tenant> {
        const tenant = await this.prisma.tenant.findUnique({ where: { id } });
        if (!tenant) throw new NotFoundException(`Tenant with ID ${id} not found`);
        return tenant;
    }

    async update(id: string, data: Prisma.TenantUpdateInput): Promise<Tenant> {
        const tenant = await this.prisma.tenant.update({
            where: { id },
            data,
        });
        // Auto-notify Google + Bing عند تعديل بيانات المدرس
        if (tenant.subdomain) {
            this.indexing.notifyTeacher(tenant.subdomain, tenant.id).catch(() => {});
        }
        return tenant;
    }

    async findBySubdomain(subdomain: string): Promise<Tenant & { courses: any[], teacher: any }> {
        const tenant = await this.prisma.tenant.findUnique({
            where: { subdomain },
            include: {
                courses: {
                    where: { isPublished: true },
                    select: { id: true, title: true, thumbnail: true, price: true, gradeLevel: true },
                    orderBy: { createdAt: 'desc' },
                    take: 6,
                },
                users: {
                    where: { role: 'TEACHER' },
                    select: { id: true, name: true, email: true },
                    take: 1,
                }
            }
        });
        if (!tenant) throw new NotFoundException(`Tenant with subdomain ${subdomain} not found`);
        const { users, ...rest } = tenant as any;
        return { ...rest, teacher: users?.[0] || null };
    }

    async findPublicTeachers() {
        return this.prisma.tenant.findMany({
            where: { isActive: true },
            select: {
                id: true,
                name: true,
                subdomain: true,
                logoUrl: true,
                subject: true,
                grades: true,
                primaryColor: true,
            },
            orderBy: { name: 'asc' },
        });
    }

    /**
     * بيرجع بيانات المدرس الكاملة للـ SEO بالـ ID الفريد بتاعه
     * بتستخدمه صفحة /teacher/id/[id] في الـ frontend
     */
    async findForSeo(id: string): Promise<Tenant & { courses: any[]; teacher: any }> {
        const tenant = await this.prisma.tenant.findUnique({
            where: { id },
            include: {
                courses: {
                    where: { isPublished: true },
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        thumbnail: true,
                        price: true,
                        gradeLevel: true,
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 12,
                },
                users: {
                    where: { role: 'TEACHER' },
                    select: { id: true, name: true, email: true },
                    take: 1,
                },
            },
        });
        if (!tenant) throw new NotFoundException(`Tenant with ID ${id} not found`);
        const { users, ...rest } = tenant as any;
        return { ...rest, teacher: users?.[0] || null };
    }
}
