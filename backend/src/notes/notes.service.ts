import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotesService {
    constructor(private readonly prisma: PrismaService) {}

    async create(data: any, tenantId: string) {
        return this.prisma.note.create({
            data: { ...data, tenantId },
        });
    }

    async findAll(tenantId?: string) {
        return this.prisma.note.findMany({
            where: tenantId ? { tenantId } : undefined,
            orderBy: { createdAt: 'desc' },
        });
    }

    async findAvailableNotes(tenantId: string, gradeLevel: string) {
        return this.prisma.note.findMany({
            where: { tenantId, gradeLevel, isPublished: true },
            orderBy: { createdAt: 'desc' }
        });
    }

    async findOne(id: string) {
        const note = await this.prisma.note.findUnique({
            where: { id },
            include: { tenant: { select: { id: true, name: true } } }
        });
        if (!note) throw new NotFoundException('Note not found');
        return note;
    }

    async update(id: string, data: any) {
        return this.prisma.note.update({
            where: { id },
            data,
        });
    }

    async remove(id: string) {
        await this.prisma.notePurchase.deleteMany({ where: { noteId: id } });
        return this.prisma.note.delete({
            where: { id },
        });
    }

    async getMyPurchasedNotes(userId: string) {
        const purchases = await this.prisma.notePurchase.findMany({
            where: { userId },
            include: { note: true },
            orderBy: { createdAt: 'desc' }
        });
        return purchases.map(p => ({
            ...p.note,
            purchaseDate: p.createdAt
        }));
    }
}
