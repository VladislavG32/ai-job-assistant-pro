import { IsOptional, IsString, MinLength } from 'class-validator';

export class GenerateResumeDto {
  @IsString()
  @MinLength(10)
  vacancyText!: string;

  @IsOptional()
  @IsString()
  baseResumeText?: string;

  @IsOptional()
  @IsString()
  style?: 'classic' | 'modern';
}
