import { Module } from '@nestjs/common';
import { IndexingService } from './indexing.service';
import { IndexingController } from './indexing.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [IndexingController],
    providers: [IndexingService],
    exports: [IndexingService],  // بيسمح لـ TenantsModule يستخدم الـ service
})
export class IndexingModule {}
