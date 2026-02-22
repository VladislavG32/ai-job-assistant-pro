import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ParseResumeDto } from './dto/parse-resume.dto';

@Injectable()
export class ResumesService {
  constructor(private readonly prisma: PrismaService) {}

  private extractSkills(text: string): string[] {
    const knownSkills = [
      'typescript',
      'javascript',
      'node',
      'nestjs',
      'express',
      'postgresql',
      'mysql',
      'redis',
      'docker',
      'kubernetes',
      'prisma',
      'react',
      'next.js',
      'sql',
      'aws',
      'git',
    ];

    const lower = text.toLowerCase();
    return knownSkills.filter((s) => lower.includes(s));
  }

  async parseAndSave(userId: string, dto: ParseResumeDto) {
    const parsed = {
      summary: dto.text.slice(0, 300),
      skills: this.extractSkills(dto.text),
      rawLength: dto.text.length,
    };

    const existingCount = await this.prisma.resume.count({ where: { userId } });

    const resume = await this.prisma.resume.create({
      data: {
        userId,
        title: dto.title || `Resume ${existingCount + 1}`,
        parsedDataJson: parsed,
        version: existingCount + 1,
        status: 'READY',
      },
    });

    return { ok: true, resume };
  }

  list(userId: string) {
    return this.prisma.resume.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOne(userId: string, id: string) {
    const item = await this.prisma.resume.findFirst({ where: { userId, id } });
    if (!item) throw new NotFoundException('Резюме не найдено');
    return item;
  }
}
