import { IsBoolean, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateExerciseDto {
  @IsString()
  name: string;

  @IsString()
  grip: string;

  @IsString()
  description: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  defaultForcePct?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  defaultDurationSec?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  defaultRepetitions?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
