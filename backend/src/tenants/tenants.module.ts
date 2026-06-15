
import { Module } from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { TenantsController } from './tenants.controller';
import { IndexingModule } from '../indexing/indexing.module';

@Module({
    imports: [IndexingModule],   // ← علشان TenantsService يقدر يستخدم IndexingService
    controllers: [TenantsController],
    providers: [TenantsService],
    exports: [TenantsService],
})
export class TenantsModule { }
