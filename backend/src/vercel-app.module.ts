import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { TenantsModule } from './tenants/tenants.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CoursesModule } from './courses/courses.module';
import { LessonsModule } from './lessons/lessons.module';
import { QuizzesModule } from './quizzes/quizzes.module';
import { EnrollmentsModule } from './enrollments/enrollments.module';
import { UploadsModule } from './uploads/uploads.module';
import { VideoModule } from './video/video.module';
import { CertificatesModule } from './certificates/certificates.module';
import { PaymentsModule } from './payments/payments.module';
import { AdminModule } from './admin/admin.module';
import { WalletModule } from './wallet/wallet.module';
import { PlansModule } from './plans/plans.module';
import { LiveSessionsModule } from './live-sessions/live-sessions.module';
import { IndexingModule } from './indexing/indexing.module';
import { AiModule } from './ai/ai.module';
import { AttendanceModule } from './attendance/attendance.module';
import { NotesModule } from './notes/notes.module';
import { HomeworkModule } from './homework/homework.module';
import { AppNotificationsModule } from './app-notifications/app-notifications.module';

// Vercel-compatible AppModule:
// Excludes WhatsappModule, BotsModule, SchedulerModule, ServeStaticModule
// because these require persistent processes, filesystem access, or native binaries
// that are incompatible with Vercel's serverless environment.

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    TenantsModule,
    AuthModule,
    UsersModule,
    CoursesModule,
    LessonsModule,
    QuizzesModule,
    EnrollmentsModule,
    UploadsModule,
    VideoModule,
    CertificatesModule,
    PaymentsModule,
    AdminModule,
    WalletModule,
    PlansModule,
    LiveSessionsModule,
    IndexingModule,
    AiModule,
    AttendanceModule,
    NotesModule,
    HomeworkModule,
    AppNotificationsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class VercelAppModule {}
