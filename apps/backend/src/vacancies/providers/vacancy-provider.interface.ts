export interface NormalizedVacancy {
  provider: string;
  externalId: string;
  url: string;
  title: string;
  company: string;
  region?: string;
  salary?: string | null;
  description: string;
  remote?: boolean;
  skills: string[];
}

export interface VacancyProvider {
  searchByKeywords(keywords: string[]): Promise<NormalizedVacancy[]>;
}
