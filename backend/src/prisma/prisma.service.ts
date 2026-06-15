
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
        } catch (e) {
            console.error('Prisma connection bypassed for local testing', e.message);
        }
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }
}
