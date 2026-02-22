import { IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class GenerateInterviewPrepDto {
  @IsString()
  @MinLength(10)
  vacancyText!: string;

  @IsOptional()
  @IsInt()
  @Min(3)
  @Max(14)
  durationDays?: number = 7;
}
