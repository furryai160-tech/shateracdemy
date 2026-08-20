
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';



@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor(config: ConfigService) {
        super();
    }

    async onModuleInit() {
        try {
            await this.$connect();
            try {
                // Ensure EMPLOYEE role value is present in PostgreSQL enum
                await this.$executeRawUnsafe(`ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'EMPLOYEE'`);
            } catch (enumErr) {
                // Ignore if already present or not PostgreSQL
            }
        } catch (e: any) {
            console.error('Prisma connection bypassed for local testing', e?.message);
        }
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }
}
