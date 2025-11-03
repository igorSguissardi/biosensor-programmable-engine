import { IsBoolean, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateExerciseDto {
  @ApiProperty({ description: 'Name of the exercise' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Type of grip used in the exercise' })
  @IsString()
  grip: string;

  @ApiProperty({ description: 'Detailed description of the exercise' })
  @IsString()
  description: string;

  @ApiPropertyOptional({ description: 'Default force percentage (0-100)', minimum: 0, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  defaultForcePct?: number;

  @ApiPropertyOptional({ description: 'Default duration in seconds', minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  defaultDurationSec?: number;

  @ApiPropertyOptional({ description: 'Default number of repetitions', minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  defaultRepetitions?: number;

  @ApiPropertyOptional({ description: 'Whether the exercise is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
