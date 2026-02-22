export type Seniority = 'junior' | 'middle' | 'senior';

export interface UserProfileDto {
  name?: string;
  profession?: string;
  targetRole?: string;
  seniority?: Seniority;
  region?: string;
  salaryTarget?: string;
  skills: string[];
  language?: string;
  goal?: string;
}

export interface VacancyCard {
  id: string;
  title: string;
  company: string;
  region?: string | null;
  salary?: string | null;
  remote?: boolean;
  description: string;
  sourceUrl: string;
  matchScore: number;
  matchReason: string;
}

export interface ResumeGenerationResult {
  summary: string;
  skills: string[];
  experienceBullets: string[];
  interviewPrepTopics: string[];
  whyFits: string[];
}
