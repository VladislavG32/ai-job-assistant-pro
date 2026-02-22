import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { GenerateResumeDto } from './dto/generate-resume.dto';
import { MockAiProvider } from './providers/mock-ai.provider';
import { OpenAiProvider } from './providers/openai.provider';
import { resumeOutputSchema } from './validators/resume-output.schema';

@Injectable()
export class AiService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly mockAiProvider: MockAiProvider,
    private readonly openAiProvider: OpenAiProvider,
  ) {}

  async generateResume(userId: string, dto: GenerateResumeDto) {
    // MVP: synchronous generation. Prod: queue + status updates.
    const style = (dto.style as 'classic' | 'modern') || 'classic';

    const provider = this.resolveProvider();
    const aiResult = await provider.generateResume({
      vacancyText: dto.vacancyText,
      baseResumeText: dto.baseResumeText,
      style,
    });

    const validated = resumeOutputSchema.parse(aiResult);

    const generation = await this.prisma.resumeGeneration.create({
      data: {
        userId,
        requestJson: {
          vacancyText: dto.vacancyText,
          style,
          provider: this.currentProviderName(),
        },
        resultJson: validated,
        status: 'DONE',
      },
    });

    return {
      ok: true,
      jobId: generation.id,
      status: 'done',
      provider: this.currentProviderName(),
      result: validated,
      export: {
        pdf: null,
        docx: null,
        note: 'Подключи export_queue + шаблоны PDF/DOCX',
      },
    };
  }

  async getJobStatus(userId: string, jobId: string) {
    const job = await this.prisma.resumeGeneration.findFirst({
      where: { id: jobId, userId },
    });

    if (!job) throw new NotFoundException('AI job не найден');

    return {
      id: job.id,
      status: job.status,
      request: job.requestJson,
      result: job.resultJson,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
    };
  }

  private currentProviderName() {
    return (this.configService.get<string>('AI_PROVIDER') || 'mock').toLowerCase();
  }

  private resolveProvider() {
    const provider = this.currentProviderName();

    if (provider === 'openai') {
      return this.openAiProvider;
    }

    return this.mockAiProvider;
  }
}
