import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePlanItemDto {
  @ApiPropertyOptional({ description: 'Order of the exercise in the plan', minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;

  @ApiPropertyOptional({ description: 'ID of the exercise definition' })
  @IsOptional()
  @IsString()
  exerciseDefId?: string;

  @ApiPropertyOptional({ description: 'Target force percentage', minimum: 0, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  targetForcePercent?: number;

  @ApiPropertyOptional({ description: 'Duration in seconds', minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  durationSec?: number;

  @ApiPropertyOptional({ description: 'Number of repetitions', minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  repetitions?: number;

  @ApiPropertyOptional({ description: 'Additional notes about the exercise' })
  @IsOptional()
  @IsString()
  notes?: string;
}
