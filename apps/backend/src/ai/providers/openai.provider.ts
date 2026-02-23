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
    code?: string;
  };
};

@Injectable()
export class OpenAiProvider implements AiProvider {
  private readonly logger = new Logger(OpenAiProvider.name);

  constructor(private readonly configService: ConfigService) {}

  async generateResume(input: ResumeGenerationAiInput): Promise<ResumeGenerationAiOutput> {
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

    const parsed = await this.chatJson({
      systemPrompt,
      userPayload: userPrompt,
      jsonModePreferred: true,
      logTag: 'resume.generate',
    });

    return this.normalizeOutput(parsed);
  }

  private async chatJson(params: {
    systemPrompt: string;
    userPayload: unknown;
    jsonModePreferred?: boolean;
    logTag: string;
  }): Promise<any> {
    const apiKey = this.getApiKey();
    const baseUrl = this.getBaseUrl();
    const model = this.getModel();
    const temperature = this.getTemperature();

    this.logger.log(
      `[${params.logTag}] provider=openai baseUrl=${baseUrl} model=${model} temp=${temperature}`,
    );

    const baseBody: Record<string, any> = {
      model,
      temperature,
      messages: [
        { role: 'system', content: params.systemPrompt },
        { role: 'user', content: JSON.stringify(params.userPayload) },
      ],
    };

    const bodyWithJsonMode = params.jsonModePreferred
      ? { ...baseBody, response_format: { type: 'json_object' } }
      : baseBody;

    try {
      const content = await this.requestCompletion({ apiKey, baseUrl, body: bodyWithJsonMode });
      return this.safeParseJson(content);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      const looksLikeJsonModeIssue =
        msg.toLowerCase().includes('response_format') ||
        msg.toLowerCase().includes('json_object') ||
        msg.toLowerCase().includes('unsupported');

      if (!params.jsonModePreferred || !looksLikeJsonModeIssue) {
        throw error;
      }

      this.logger.warn(
        `[${params.logTag}] response_format unsupported by provider/model, retrying without response_format`,
      );

      const content = await this.requestCompletion({ apiKey, baseUrl, body: baseBody });
      return this.safeParseJson(content);
    }
  }

  private async requestCompletion(params: {
    apiKey: string;
    baseUrl: string;
    body: Record<string, any>;
  }): Promise<string> {
    const timeoutMsRaw = this.configService.get<string>('OPENAI_TIMEOUT_MS');
    const timeoutMs = Number.isFinite(Number(timeoutMsRaw)) ? Number(timeoutMsRaw) : 60_000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${params.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${params.apiKey}`,
        },
        body: JSON.stringify(params.body),
        signal: controller.signal,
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

      return content;
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        throw new InternalServerErrorException(`AI provider timeout (${timeoutMs} ms)`);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  private getApiKey(): string {
    const apiKey =
      this.configService.get<string>('OPENAI_API_KEY') || this.configService.get<string>('AI_API_KEY');
    if (!apiKey) {
      throw new InternalServerErrorException(
        'OPENAI_API_KEY (или AI_API_KEY) не задан. Укажи ключ в apps/backend/.env',
      );
    }
    return apiKey;
  }

  private getBaseUrl(): string {
    return (this.configService.get<string>('OPENAI_BASE_URL') || 'https://api.openai.com/v1').replace(
      /\/$/,
      '',
    );
  }

  private getModel(): string {
    return this.configService.get<string>('OPENAI_MODEL') || 'gpt-4.1-mini';
  }

  private getTemperature(): number {
    const raw = this.configService.get<string>('OPENAI_TEMPERATURE');
    const num = raw ? Number(raw) : 0.2;
    return Number.isFinite(num) ? num : 0.2;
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
        typeof raw?.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Adapted Resume',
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
