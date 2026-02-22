import { Module } from '@nestjs/common';
import { VacanciesController } from './vacancies.controller';
import { VacanciesService } from './vacancies.service';
import { MockVacancyProvider } from './providers/mock-vacancy.provider';

@Module({
  controllers: [VacanciesController],
  providers: [VacanciesService, MockVacancyProvider],
  exports: [VacanciesService],
})
export class VacanciesModule {}
