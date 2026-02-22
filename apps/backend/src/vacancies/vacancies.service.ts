import { Injectable } from '@nestjs/common';
import { SavedVacancyStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SearchVacanciesByResumeDto } from './dto/search-by-resume.dto';
import { MockVacancyProvider } from './providers/mock-vacancy.provider';

@Injectable()
export class VacanciesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mockProvider: MockVacancyProvider,
  ) {}

  private normalizeSavedVacancyStatus(status?: string): SavedVacancyStatus {
    if (!status) return SavedVacancyStatus.SAVED;

    const normalized = status.toUpperCase().trim();

    if ((Object.values(SavedVacancyStatus) as string[]).includes(normalized)) {
      return normalized as SavedVacancyStatus;
    }

    return SavedVacancyStatus.SAVED;
  }

  private extractKeywords(text: string): string[] {
    const list = [
      'typescript',
      'nestjs',
      'node',
      'postgresql',
      'prisma',
      'redis',
      'docker',
      'react',
      'next.js',
      'sql',
    ];

    const lower = text.toLowerCase();
    return list.filter((x) => lower.includes(x));
  }

  private scoreVacancy(resumeKeywords: string[], vacancySkills: string[]) {
    const setResume = new Set(resumeKeywords.map((x) => x.toLowerCase()));
    const matched = vacancySkills.filter((s) => setResume.has(s.toLowerCase()));
    const total = Math.max(vacancySkills.length, 1);
    const score = Math.round((matched.length / total) * 100);

    return {
      score,
      matched,
      reason: `Совпадение по ${matched.length} из ${total} навыков`,
    };
  }

  async searchByResume(userId: string, dto: SearchVacanciesByResumeDto) {
    const keywords = this.extractKeywords(dto.resumeText);
    const raw = await this.mockProvider.searchByKeywords(keywords);

    const normalized = raw.map((item) => {
      const scoring = this.scoreVacancy(keywords, item.skills);

      return {
        id: `${item.provider}:${item.externalId}`,
        title: item.title,
        company: item.company,
        region: item.region ?? null,
        salary: item.salary ?? null,
        remote: Boolean(item.remote),
        description: item.description,
        sourceUrl: item.url,
        matchScore: scoring.score,
        matchReason: scoring.reason,
        matchedSkills: scoring.matched,
        provider: item.provider,
        externalId: item.externalId,
        rawJson: item,
      };
    });

    normalized.sort((a, b) => b.matchScore - a.matchScore);

    // Cache/save latest search result snapshot (MVP)
    const searchLog = await this.prisma.auditLog.create({
      data: {
        userId,
        action: 'VACANCY_SEARCH',
        metaJson: {
          keywords,
          count: normalized.length,
        },
      },
    });

    return {
      ok: true,
      keywords,
      searchLogId: searchLog.id,
      vacancies: normalized,
      note: 'Сейчас используется mock provider. Подключи легальный API через adapter.',
    };
  }

  async saveVacancy(userId: string, vacancyCompositeId: string, status?: string) {
    const [provider, externalId] = vacancyCompositeId.split(':');
    const safeStatus = this.normalizeSavedVacancyStatus(status);

    let vacancy = await this.prisma.vacancy.findFirst({
      where: { provider, externalId },
    });

    if (!vacancy) {
      vacancy = await this.prisma.vacancy.create({
        data: {
          provider,
          externalId,
          url: `https://example.com/jobs/${externalId}`,
          title: 'Imported vacancy',
          company: 'Unknown',
          rawJson: {},
        },
      });
    }

    const saved = await this.prisma.savedVacancy.upsert({
      where: {
        userId_vacancyId: {
          userId,
          vacancyId: vacancy.id,
        },
      },
      create: {
        userId,
        vacancyId: vacancy.id,
        status: safeStatus,
      },
      update: {
        status: safeStatus,
      },
      include: {
        vacancy: true,
      },
    });

    return { ok: true, saved };
  }

  listSaved(userId: string) {
    return this.prisma.savedVacancy.findMany({
      where: { userId },
      include: { vacancy: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}