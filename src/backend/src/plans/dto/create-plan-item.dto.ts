import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePlanItemDto {
  @ApiProperty({ description: 'Order of the exercise in the plan', minimum: 1 })
  @IsInt()
  @Min(1)
  order: number;

  @ApiProperty({ description: 'ID of the exercise definition' })
  @IsString()
  @IsOptional()
  exerciseDefId?: string;

  @ApiProperty({
    description: 'Target force percentage',
    minimum: 0,
    maximum: 100,
  })
  @IsInt()
  @Min(0)
  @Max(100)
  targetForcePercent: number;

  @ApiProperty({ description: 'Duration in seconds', minimum: 1 })
  @IsInt()
  @Min(1)
  durationSec: number;

  @ApiProperty({ description: 'Weight in kilograms', minimum: 0 })
  @IsInt()
  @Min(0)
  weightKg: number;

  @ApiProperty({ description: 'Description of the exercise item' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Number of repetitions', minimum: 1 })
  @IsInt()
  @Min(1)
  repetitions: number;

  @ApiPropertyOptional({ description: 'Additional notes about the exercise' })
  @IsOptional()
  @IsString()
  notes?: string;
}
