
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, User } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async create(data: Prisma.UserCreateInput): Promise<User> {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        return this.prisma.user.create({
            data: {
                ...data,
                password: hashedPassword,
            },
        });
    }

    async findOne(identifier: string): Promise<User | null> {
        if (!identifier) return null;
        const cleaned = identifier.trim();

        // Build search conditions
        const conditions: any[] = [
            { email: cleaned },
            { phone: cleaned },
        ];

        // If it looks like a phone number (digits only or starts with 0), also try the auto-email
        const looksLikePhone = /^[0-9+\s-]+$/.test(cleaned.replace(/[()]/g, ''));
        if (looksLikePhone) {
            const normalized = cleaned.replace(/^(\+2|002|00)/, '').replace(/\D/g, '');
            conditions.push({ email: `student_${normalized}@alshateracademy.com` });
            conditions.push({ phone: normalized });
        }

        // If it looks like a student auto-email, also try the phone extracted from it
        if (cleaned.startsWith('student_') && cleaned.endsWith('@alshateracademy.com')) {
            const phone = cleaned.replace('student_', '').replace('@alshateracademy.com', '');
            conditions.push({ phone });
        }

        return this.prisma.user.findFirst({
            where: { OR: conditions }
        });
    }

    async findById(id: string): Promise<User | null> {
        return this.prisma.user.findUnique({ where: { id } });
    }

    async findAll() {
        return this.prisma.user.findMany();
    }
}
