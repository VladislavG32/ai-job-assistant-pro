import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GenerateInterviewPrepDto } from './dto/generate-interview-prep.dto';

@Injectable()
export class InterviewPrepService {
  constructor(private readonly prisma: PrismaService) {}

  async generate(userId: string, dto: GenerateInterviewPrepDto) {
    const days = dto.durationDays || 7;
    const lower = dto.vacancyText.toLowerCase();

    const role =
      lower.includes('backend') ? 'Backend Developer' : lower.includes('frontend') ? 'Frontend Developer' : 'Specialist';

    const topics = [
      { topic: 'Разбор вакансии и ключевых требований', priority: 'HIGH' },
      { topic: 'Повторить стек вакансии (основные технологии)', priority: 'HIGH' },
      { topic: 'Подготовить ответы по проектам и достижениям', priority: 'HIGH' },
      { topic: 'Типовые HR вопросы и мотивация', priority: 'MEDIUM' },
      { topic: 'Практика задач/кейсов по роли', priority: 'HIGH' },
      { topic: 'Вопросы интервьюеру + финальный чеклист', priority: 'MEDIUM' },
    ];

    const planSteps = Array.from({ length: days }).map((_, i) => ({
      day: i + 1,
      focus: topics[i % topics.length].topic,
      tasks: [
        '30-60 мин теория',
        '30-60 мин практика / конспект',
        '15 мин повторение ответов по проектам',
      ],
      priority: topics[i % topics.length].priority,
    }));

    const result = await this.prisma.interviewPlan.create({
      data: {
        userId,
        role,
        planJson: {
          durationDays: days,
          planSteps,
          checklist: [
            'Обновить резюме и ссылки',
            'Подготовить 3 кейса из опыта (STAR)',
            'Проверить технику/звук/интернет',
            'Подготовить вопросы интервьюеру',
          ],
          commonQuestions: [
            'Расскажите о себе и релевантном опыте.',
            'Почему хотите эту роль/компанию?',
            'Какая была сложная задача и как вы ее решили?',
            'Как вы работаете с дедлайнами и приоритетами?',
          ],
        },
        resourcesJson: {
          note: 'Подключи curated catalog / внешние API ресурсов',
          suggested: [
            'Official docs по ключевым технологиям',
            'Статьи по системному дизайну (если роль требует)',
            'Практика SQL/алгоритмов/REST API',
          ],
        },
      },
    });

    return {
      ok: true,
      plan: result,
    };
  }

  list(userId: string) {
    return this.prisma.interviewPlan.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
