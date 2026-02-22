import { z } from 'zod';

export const resumeOutputSchema = z.object({
  title: z.string(),
  summary: z.string(),
  extractedKeywords: z.array(z.string()),
  skills: z.array(z.string()),
  experienceBullets: z.array(z.string()),
  whyFits: z.array(z.string()),
  interviewPrepTopics: z.array(z.string()),
  warnings: z.array(z.string()),
});

export type ResumeOutputSchema = z.infer<typeof resumeOutputSchema>;
