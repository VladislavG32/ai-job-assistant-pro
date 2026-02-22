import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ResumesService } from './resumes.service';
import { ParseResumeDto } from './dto/parse-resume.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('resumes')
export class ResumesController {
  constructor(private readonly resumesService: ResumesService) {}

  @UseGuards(JwtAuthGuard)
  @Post('parse')
  parse(@CurrentUser() user: any, @Body() dto: ParseResumeDto) {
    return this.resumesService.parseAndSave(user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  list(@CurrentUser() user: any) {
    return this.resumesService.list(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  getOne(@CurrentUser() user: any, @Param('id') id: string) {
    return this.resumesService.getOne(user.id, id);
  }
}
