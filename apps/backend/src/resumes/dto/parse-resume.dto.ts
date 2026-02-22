import { IsOptional, IsString } from 'class-validator';

export class ParseResumeDto {
  @IsString()
  text!: string;

  @IsOptional()
  @IsString()
  title?: string;
}
