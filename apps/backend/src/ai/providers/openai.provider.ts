import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiProvider, ResumeGenerationAiInput, ResumeGenerationAiOutput } from './ai-provider.interface';

type OpenAiChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string | Array<{ type?: string; text?: string }>;
    };
  }>;
  error?: {
    message?: string;
    type?: string;
  };
};

@Injectable()
export class OpenAiProvider implements AiProvider {
  private readonly logger = new Logger(OpenAiProvider.name);

  constructor(private readonly configService: ConfigService) {}

  async generateResume(input: ResumeGenerationAiInput): Promise<ResumeGenerationAiOutput> {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY') || this.configService.get<string>('AI_API_KEY');
    if (!apiKey) {
      throw new InternalServerErrorException(
        'OPENAI_API_KEY (или AI_API_KEY) не задан. Укажи ключ в apps/backend/.env',
      );
    }

    const baseUrl = (this.configService.get<string>('OPENAI_BASE_URL') || 'https://api.openai.com/v1').replace(/\/$/, '');
    const model = this.configService.get<string>('OPENAI_MODEL') || 'gpt-4.1-mini';
    const temperatureRaw = this.configService.get<string>('OPENAI_TEMPERATURE');
    const temperature = temperatureRaw ? Number(temperatureRaw) : 0.2;

    const systemPrompt = [
      'Ты карьерный AI-ассистент и опытный tech recruiter.',
      'Твоя задача: адаптировать резюме под вакансию и вернуть строго JSON.',
      'Нельзя выдумывать факты, технологии или опыт, которых нет в исходном резюме.',
      'Если данных недостаточно — добавляй предупреждения в warnings, а не придумывай.',
      'Ответ ДОЛЖЕН быть валидным JSON без markdown, без ``` и без дополнительных комментариев.',
      'Пиши summary, whyFits и warnings на русском языке.',
      'Технические названия и skills можно оставлять на английском.',
      'Соблюдай структуру полей точно по схеме.',
    ].join(' ');

    const userPrompt = {
      task: 'Сгенерируй адаптированное резюме в JSON формате',
      style: input.style,
      vacancyText: input.vacancyText,
      baseResumeText: input.baseResumeText || '',
      requiredJsonSchema: {
        title: 'string',
        summary: 'string',
        extractedKeywords: ['string'],
        skills: ['string'],
        experienceBullets: ['string'],
        whyFits: ['string'],
        interviewPrepTopics: ['string'],
        warnings: ['string'],
      },
      qualityRules: [
        'skills: 5-12 релевантных навыков',
        'experienceBullets: 4-8 буллетов, по делу, без выдуманных цифр',
        'whyFits: 3-6 пунктов',
        'interviewPrepTopics: 4-8 тем для подготовки',
        'warnings: минимум 1 предупреждение про ручную проверку фактов',
      ],
    };

    const body = {
      model,
      temperature: Number.isFinite(temperature) ? temperature : 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: JSON.stringify(userPrompt) },
      ],
    };

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    const json = (await response.json()) as OpenAiChatCompletionResponse;

    if (!response.ok) {
      const apiError = json?.error?.message || `HTTP ${response.status}`;
      this.logger.error(`OpenAI error: ${apiError}`);
      throw new InternalServerErrorException(`Ошибка AI provider (OpenAI): ${apiError}`);
    }

    const content = this.normalizeContent(json.choices?.[0]?.message?.content);
    if (!content) {
      throw new InternalServerErrorException('AI provider вернул пустой ответ');
    }

    const parsed = this.safeParseJson(content);
    return this.normalizeOutput(parsed);
  }

  private normalizeContent(
    content: string | Array<{ type?: string; text?: string }> | undefined,
  ): string {
    if (!content) return '';
    if (typeof content === 'string') return content.trim();

    return content
      .map((part) => part?.text || '')
      .join('\n')
      .trim();
  }

  private safeParseJson(content: string): any {
    try {
      return JSON.parse(content);
    } catch {
      const match = content.match(/\{[\s\S]*\}/);
      if (match) {
        return JSON.parse(match[0]);
      }
      throw new InternalServerErrorException('Не удалось распарсить JSON из ответа AI provider');
    }
  }

  private normalizeStringArray(value: unknown): string[] {
    if (!Array.isArray(value)) return [];
    return value
      .map((v) => (typeof v === 'string' ? v.trim() : String(v ?? '').trim()))
      .filter(Boolean);
  }

  private normalizeOutput(raw: any): ResumeGenerationAiOutput {
    const warnings = this.normalizeStringArray(raw?.warnings);
    if (!warnings.length) {
      warnings.push('Проверьте факты и формулировки вручную перед отправкой работодателю.');
    }

    return {
      title:
        typeof raw?.title === 'string' && raw.title.trim()
          ? raw.title.trim()
          : 'Adapted Resume',
      summary:
        typeof raw?.summary === 'string' && raw.summary.trim()
          ? raw.summary.trim()
          : 'AI подготовил адаптацию резюме. Проверьте формулировки вручную.',
      extractedKeywords: this.normalizeStringArray(raw?.extractedKeywords),
      skills: this.normalizeStringArray(raw?.skills),
      experienceBullets: this.normalizeStringArray(raw?.experienceBullets),
      whyFits: this.normalizeStringArray(raw?.whyFits),
      interviewPrepTopics: this.normalizeStringArray(raw?.interviewPrepTopics),
      warnings,
    };
  }
}
