import { Injectable } from '@nestjs/common';
import { AiProvider, ResumeGenerationAiInput, ResumeGenerationAiOutput } from './ai-provider.interface';

@Injectable()
export class MockAiProvider implements AiProvider {
  async generateResume(input: ResumeGenerationAiInput): Promise<ResumeGenerationAiOutput> {
    const text = `${input.vacancyText}\n${input.baseResumeText || ''}`.toLowerCase();
    const skillPool = ['typescript', 'nestjs', 'node.js', 'postgresql', 'redis', 'docker', 'prisma', 'rest api'];
    const extractedKeywords = skillPool.filter((s) => text.includes(s.replace('.js', '')));
    const skills = Array.from(new Set(extractedKeywords.length ? extractedKeywords : ['typescript', 'nestjs', 'postgresql']));

    return {
      title: 'Backend Developer (Adapted Resume)',
      summary:
        'Backend developer with practical experience in TypeScript/Node.js, API design and database-driven applications. Resume adapted to vacancy requirements with focus on relevant stack and measurable impact.',
      extractedKeywords,
      skills,
      experienceBullets: [
        'Developed backend APIs on TypeScript/NestJS with validation, DTOs and modular architecture.',
        'Worked with PostgreSQL and Prisma for schema design, migrations and query optimization.',
        'Integrated Redis/queues for background jobs and improved responsiveness of heavy operations.',
        'Containerized services with Docker and standardized local/staging environments.',
      ],
      whyFits: [
        'Стек вакансии пересекается с вашим опытом (TypeScript/NestJS/PostgreSQL).',
        'Резюме акцентирует релевантные навыки и архитектурные задачи.',
        'Добавлены ключевые слова вакансии для ATS-совместимости.',
      ],
      interviewPrepTopics: [
        'NestJS modules, guards, interceptors, providers',
        'PostgreSQL indexing, joins, transactions',
        'Redis caching vs queues (BullMQ)',
        'Docker networking and production basics',
      ],
      warnings: [
        'Проверьте факты и цифры вручную перед отправкой работодателю.',
        'AI не должен выдумывать опыт — отредактируйте финальную версию.',
      ],
    };
  }
}
