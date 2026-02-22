import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { GenerateResumeDto } from './dto/generate-resume.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @UseGuards(JwtAuthGuard)
  @Post('resume/generate')
  generateResume(@CurrentUser() user: any, @Body() dto: GenerateResumeDto) {
    return this.aiService.generateResume(user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('jobs/:jobId/status')
  getJobStatus(@CurrentUser() user: any, @Param('jobId') jobId: string) {
    return this.aiService.getJobStatus(user.id, jobId);
  }
}
