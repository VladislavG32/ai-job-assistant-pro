import { Injectable } from '@nestjs/common';
import { VacancyProvider, NormalizedVacancy } from './vacancy-provider.interface';

@Injectable()
export class MockVacancyProvider implements VacancyProvider {
  async searchByKeywords(keywords: string[]): Promise<NormalizedVacancy[]> {
    const data: NormalizedVacancy[] = [
      {
        provider: 'mock',
        externalId: '1',
        url: 'https://example.com/jobs/1',
        title: 'NestJS Backend Developer',
        company: 'TechFlow',
        region: 'Remote',
        salary: '€2500-3500',
        remote: true,
        description: 'TypeScript, NestJS, PostgreSQL, Redis, Docker',
        skills: ['typescript', 'nestjs', 'postgresql', 'redis', 'docker'],
      },
      {
        provider: 'mock',
        externalId: '2',
        url: 'https://example.com/jobs/2',
        title: 'Node.js API Engineer',
        company: 'DataBridge',
        region: 'Warsaw / Hybrid',
        salary: '€2200-3200',
        remote: false,
        description: 'Node.js, Express, PostgreSQL, REST API, Docker',
        skills: ['node', 'express', 'postgresql', 'docker'],
      },
      {
        provider: 'mock',
        externalId: '3',
        url: 'https://example.com/jobs/3',
        title: 'Backend Developer (TS + Prisma)',
        company: 'ProductHub',
        region: 'Remote EU',
        salary: null,
        remote: true,
        description: 'TypeScript, Prisma, PostgreSQL, Next.js APIs, Redis',
        skills: ['typescript', 'prisma', 'postgresql', 'redis', 'next.js'],
      },
    ];

    if (!keywords.length) return data;
    const lowerKeywords = keywords.map((k) => k.toLowerCase());
    return data.filter((v) => lowerKeywords.some((k) => v.description.toLowerCase().includes(k)));
  }
}
