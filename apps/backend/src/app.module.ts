import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { ResumesModule } from './resumes/resumes.module';
import { VacanciesModule } from './vacancies/vacancies.module';
import { AiModule } from './ai/ai.module';
import { InterviewPrepModule } from './interview-prep/interview-prep.module';
import { PaymentsModule } from './payments/payments.module';
import { FilesModule } from './files/files.module';
import { QueuesModule } from './queues/queues.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    HealthModule,
    ResumesModule,
    VacanciesModule,
    AiModule,
    InterviewPrepModule,
    PaymentsModule,
    FilesModule,
    QueuesModule,
  ],
})
export class AppModule {}
