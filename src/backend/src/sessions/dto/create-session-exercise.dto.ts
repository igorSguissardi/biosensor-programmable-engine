import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSessionExerciseDto {
  @ApiPropertyOptional({
    description:
      'ID of the therapy plan item (optional for TOYA-generated exercises)',
  })
  @IsOptional()
  @IsString()
  theraphyPlanItemId?: string;

  @ApiProperty({
    description: 'Order of the exercise in the session',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  order: number;

  @ApiProperty({
    description: 'Target force percentage',
    minimum: 0,
    maximum: 100,
  })
  @IsInt()
  @Min(0)
  @Max(100)
  targetForcePct: number;

  @ApiProperty({ description: 'Duration in seconds', minimum: 1 })
  @IsInt()
  @Min(1)
  durationSec: number;

  @ApiProperty({ description: 'Number of repetitions planned', minimum: 1 })
  @IsInt()
  @Min(1)
  repetitionsPlanned: number;

  @ApiPropertyOptional({ description: 'Additional notes about the exercise' })
  @IsOptional()
  @IsString()
  notes?: string;
}
