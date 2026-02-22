import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { InterviewPrepService } from './interview-prep.service';
import { GenerateInterviewPrepDto } from './dto/generate-interview-prep.dto';

@Controller('interview-prep')
export class InterviewPrepController {
  constructor(private readonly interviewPrepService: InterviewPrepService) {}

  @UseGuards(JwtAuthGuard)
  @Post('generate')
  generate(@CurrentUser() user: any, @Body() dto: GenerateInterviewPrepDto) {
    return this.interviewPrepService.generate(user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  list(@CurrentUser() user: any) {
    return this.interviewPrepService.list(user.id);
  }
}
