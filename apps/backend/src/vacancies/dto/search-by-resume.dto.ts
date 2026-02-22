import { IsString, MinLength } from 'class-validator';

export class SearchVacanciesByResumeDto {
  @IsString()
  @MinLength(10)
  resumeText!: string;
}
