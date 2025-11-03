import { PartialType } from '@nestjs/mapped-types';
import { CreateExerciseDto} from './create-exercise.dto';
import { IsBoolean, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class UpdateExerciseDto extends PartialType(CreateExerciseDto) {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  grip?: string;

  @IsOptional()
  @IsString()
  description?: string;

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
