export interface ResumeGenerationAiInput {
  vacancyText: string;
  baseResumeText?: string;
  style: 'classic' | 'modern';
}

export interface ResumeGenerationAiOutput {
  title: string;
  summary: string;
  extractedKeywords: string[];
  skills: string[];
  experienceBullets: string[];
  whyFits: string[];
  interviewPrepTopics: string[];
  warnings: string[];
}

export interface AiProvider {
  generateResume(input: ResumeGenerationAiInput): Promise<ResumeGenerationAiOutput>;
}
