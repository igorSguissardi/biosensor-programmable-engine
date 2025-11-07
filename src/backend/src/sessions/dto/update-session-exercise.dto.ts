import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSessionExerciseDto {
  @ApiPropertyOptional({ description: 'Number of repetitions done', minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  repetitionsDone?: number;

  @ApiPropertyOptional({ description: 'Average force percentage', minimum: 0, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  avgForcePct?: number;

  @ApiPropertyOptional({ description: 'Success rate percentage', minimum: 0, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  successRatePct?: number;

  @ApiPropertyOptional({ description: 'Additional notes about the exercise execution' })
  @IsOptional()
  @IsString()
  notes?: string;
}
