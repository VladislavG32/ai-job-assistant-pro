import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { VacanciesService } from './vacancies.service';
import { SearchVacanciesByResumeDto } from './dto/search-by-resume.dto';

@Controller('vacancies')
export class VacanciesController {
  constructor(private readonly vacanciesService: VacanciesService) {}

  @UseGuards(JwtAuthGuard)
  @Post('search-by-resume')
  searchByResume(@CurrentUser() user: any, @Body() dto: SearchVacanciesByResumeDto) {
    return this.vacanciesService.searchByResume(user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('save')
  save(@CurrentUser() user: any, @Body() body: { vacancyId: string; status?: string }) {
    return this.vacanciesService.saveVacancy(user.id, body.vacancyId, body.status);
  }

  @UseGuards(JwtAuthGuard)
  @Get('saved')
  listSaved(@CurrentUser() user: any) {
    return this.vacanciesService.listSaved(user.id);
  }
}
