import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { GenerateInterviewPrepDto } from './dto/generate-interview-prep.dto';

type AiInterviewPlanRaw = {
  role?: string;
  durationDays?: number;
  planSteps?: Array<{
    day?: number;
    focus?: string;
    tasks?: string[];
    priority?: 'HIGH' | 'MEDIUM' | 'LOW' | string;
  }>;
  checklist?: string[];
  commonQuestions?: string[];
  suggestedResources?: string[];
  warnings?: string[];
};

type InterviewPlanGenerated = {
  role: string;
  durationDays: number;
  planSteps: Array<{
    day: number;
    focus: string;
    tasks: string[];
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
  }>;
  checklist: string[];
  commonQuestions: string[];
  suggestedResources: string[];
  warnings: string[];
};

@Injectable()
export class InterviewPrepService {
  private readonly logger = new Logger(InterviewPrepService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async generate(userId: string, dto: GenerateInterviewPrepDto) {
    const days = this.normalizeDays(dto.durationDays);
    const provider = (this.configService.get<string>('AI_PROVIDER') || 'mock').toLowerCase();

    let generated: InterviewPlanGenerated;
    let usedProvider = provider;

    if (provider === 'openai') {
      try {
        generated = await this.generateWithOpenAi(dto.vacancyText, days);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        this.logger.warn(`AI interview generation failed, fallback to local template: ${msg}`);
        generated = this.buildLocalInterviewPlan(dto.vacancyText, days);
        generated.warnings = [
          ...(generated.warnings || []),
          'AI-провайдер недоступен. Показан локальный шаблонный план.',
        ];
        usedProvider = 'openai_fallback_local';
      }
    } else {
      generated = this.buildLocalInterviewPlan(dto.vacancyText, days);
      usedProvider = 'mock';
    }

    const result = await this.prisma.interviewPlan.create({
      data: {
        userId,
        role: generated.role,
        planJson: {
          durationDays: generated.durationDays,
          planSteps: generated.planSteps,
          checklist: generated.checklist,
          commonQuestions: generated.commonQuestions,
          warnings: generated.warnings || [],
        },
        resourcesJson: {
          provider: usedProvider,
          suggested: generated.suggestedResources,
          note:
            usedProvider === 'openai_fallback_local'
              ? 'AI недоступен, использован локальный шаблонный план.'
              : usedProvider === 'openai'
                ? 'Сгенерировано через AI provider'
                : 'Локальный шаблон (MVP)',
        },
      },
    });

    return {
      ok: true,
      provider: usedProvider,
      plan: result,
    };
  }

  list(userId: string) {
    return this.prisma.interviewPlan.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  private normalizeDays(value?: number) {
    const days = Number(value || 7);
    if (!Number.isFinite(days)) return 7;
    return Math.min(14, Math.max(3, Math.floor(days)));
  }

  private async generateWithOpenAi(vacancyText: string, durationDays: number) {
    const apiKey =
      this.configService.get<string>('OPENAI_API_KEY') || this.configService.get<string>('AI_API_KEY');
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY (или AI_API_KEY) не задан');
    }

    const baseUrl = (this.configService.get<string>('OPENAI_BASE_URL') || 'https://api.openai.com/v1').replace(
      /\/$/,
      '',
    );
    const model = this.configService.get<string>('OPENAI_MODEL') || 'gpt-4.1-mini';
    const temperatureRaw = this.configService.get<string>('OPENAI_TEMPERATURE');
    const temperature = Number.isFinite(Number(temperatureRaw)) ? Number(temperatureRaw) : 0.2;

    const systemPrompt = [
      'Ты senior interviewer coach и карьерный консультант.',
      'Составь план подготовки к собеседованию по вакансии.',
      'Ответ ДОЛЖЕН быть строго JSON без markdown.',
      'Не выдумывай стек, если его нет в вакансии — пиши общие темы и добавляй предупреждения.',
      'Язык ответа: русский (технические термины можно на английском).',
    ].join(' ');

    const userPayload = {
      task: 'Сгенерировать план подготовки к собеседованию',
      durationDays,
      vacancyText,
      requiredJsonSchema: {
        role: 'string',
        durationDays: 'number',
        planSteps: [
          {
            day: 'number',
            focus: 'string',
            tasks: ['string'],
            priority: 'HIGH | MEDIUM | LOW',
          },
        ],
        checklist: ['string'],
        commonQuestions: ['string'],
        suggestedResources: ['string'],
        warnings: ['string'],
      },
      qualityRules: [
        'planSteps: ровно durationDays элементов',
        'каждый день: 2-5 конкретных задач',
        'checklist: 4-10 пунктов',
        'commonQuestions: 6-15 вопросов',
        'suggestedResources: 3-10 ресурсов/типов ресурсов',
      ],
    };

    const parsed = await this.chatJson({
      apiKey,
      baseUrl,
      body: {
        model,
        temperature,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: JSON.stringify(userPayload) },
        ],
      },
      retryWithoutJsonMode: true,
    });

    return this.normalizeAiPlan(parsed, vacancyText, durationDays);
  }

  private async chatJson(params: {
    apiKey: string;
    baseUrl: string;
    body: Record<string, any>;
    retryWithoutJsonMode?: boolean;
  }): Promise<any> {
    try {
      const content = await this.requestCompletion(params.apiKey, params.baseUrl, params.body);
      return this.safeParseJson(content);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      const looksLikeJsonModeIssue =
        msg.toLowerCase().includes('response_format') ||
        msg.toLowerCase().includes('json_object') ||
        msg.toLowerCase().includes('unsupported');

      if (!params.retryWithoutJsonMode || !looksLikeJsonModeIssue) throw e;

      const bodyNoJsonMode = { ...params.body };
      delete bodyNoJsonMode.response_format;
      this.logger.warn('interview-prep: response_format unsupported, retry without response_format');
      const content = await this.requestCompletion(params.apiKey, params.baseUrl, bodyNoJsonMode);
      return this.safeParseJson(content);
    }
  }

  private async requestCompletion(apiKey: string, baseUrl: string, body: Record<string, any>): Promise<string> {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    const json = (await res.json()) as any;
    if (!res.ok) {
      throw new Error(json?.error?.message || `HTTP ${res.status}`);
    }

    const rawContent = json?.choices?.[0]?.message?.content;
    if (typeof rawContent === 'string') return rawContent;
    if (Array.isArray(rawContent)) {
      return rawContent.map((p: any) => p?.text || '').join('\n');
    }

    throw new Error('AI provider вернул пустой ответ');
  }

  private safeParseJson(content: string) {
    try {
      return JSON.parse(content);
    } catch {
      const match = content.match(/\{[\s\S]*\}/);
      if (match) return JSON.parse(match[0]);
      throw new Error('Не удалось распарсить JSON из ответа AI');
    }
  }

  private normalizeAiPlan(raw: AiInterviewPlanRaw, vacancyText: string, durationDays: number): InterviewPlanGenerated {
    const fallback = this.buildLocalInterviewPlan(vacancyText, durationDays);

    const normalizeStrArr = (value: unknown) =>
      Array.isArray(value)
        ? value
            .map((v) => (typeof v === 'string' ? v.trim() : String(v ?? '').trim()))
            .filter(Boolean)
        : [];

    const role = typeof raw?.role === 'string' && raw.role.trim() ? raw.role.trim() : fallback.role;

    let planSteps = Array.isArray(raw?.planSteps) ? raw!.planSteps! : [];
    planSteps = planSteps.slice(0, durationDays);

    const normalizedPlanSteps = Array.from({ length: durationDays }).map((_, index) => {
      const src = (planSteps[index] || {}) as { focus?: string; tasks?: string[]; priority?: string };
      const tasks = normalizeStrArr(src?.tasks);
      const priority: 'HIGH' | 'MEDIUM' | 'LOW' =
        ['HIGH', 'MEDIUM', 'LOW'].includes(String(src?.priority || '').toUpperCase())
          ? (String(src?.priority).toUpperCase() as 'HIGH' | 'MEDIUM' | 'LOW')
          : index < Math.ceil(durationDays / 2)
            ? 'HIGH'
            : 'MEDIUM';

      return {
        day: index + 1,
        focus:
          typeof src?.focus === 'string' && src.focus.trim()
            ? src.focus.trim()
            : fallback.planSteps[index]?.focus || `Подготовка — день ${index + 1}`,
        tasks: tasks.length ? tasks.slice(0, 5) : fallback.planSteps[index]?.tasks || ['Повторить ключевые темы вакансии'],
        priority,
      };
    });

    const checklist = normalizeStrArr(raw?.checklist);
    const commonQuestions = normalizeStrArr(raw?.commonQuestions);
    const suggestedResources = normalizeStrArr(raw?.suggestedResources);
    const warnings = normalizeStrArr(raw?.warnings);

    if (!warnings.length) {
      warnings.push('Проверьте релевантность плана под конкретную компанию и формат интервью.');
    }

    return {
      role,
      durationDays,
      planSteps: normalizedPlanSteps,
      checklist: checklist.length ? checklist.slice(0, 12) : fallback.checklist,
      commonQuestions: commonQuestions.length ? commonQuestions.slice(0, 15) : fallback.commonQuestions,
      suggestedResources: suggestedResources.length ? suggestedResources.slice(0, 10) : fallback.suggestedResources,
      warnings,
    };
  }

  private buildLocalInterviewPlan(vacancyText: string, days: number): InterviewPlanGenerated {
    const lower = vacancyText.toLowerCase();

    const role = lower.includes('backend')
      ? 'Backend Developer'
      : lower.includes('frontend')
        ? 'Frontend Developer'
        : lower.includes('qa')
          ? 'QA Engineer'
          : 'Specialist';

    const topics = [
      { topic: 'Разбор вакансии и ключевых требований', priority: 'HIGH' },
      { topic: 'Повторить стек вакансии (основные технологии)', priority: 'HIGH' },
      { topic: 'Подготовить ответы по проектам и достижениям', priority: 'HIGH' },
      { topic: 'Типовые HR вопросы и мотивация', priority: 'MEDIUM' },
      { topic: 'Практика задач/кейсов по роли', priority: 'HIGH' },
      { topic: 'Вопросы интервьюеру + финальный чеклист', priority: 'MEDIUM' },
    ] as const;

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

    return {
      role,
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
      suggestedResources: [
        'Official docs по ключевым технологиям',
        'Практика SQL/алгоритмов/REST API',
        'Список типовых вопросов по роли',
      ],
      warnings: [] as string[],
    };
  }
}
