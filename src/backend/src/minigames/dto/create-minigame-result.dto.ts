import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateMinigameResultDto {
  @ApiProperty({
    description: 'Paciente associado ao resultado',
  })
  @IsString()
  patientId: string;

  @ApiProperty({
    description: 'Minigame jogado',
  })
  @IsString()
  minigameId: string;

  @ApiProperty({
    description: 'Pontuação obtida pelo paciente',
    example: 750,
  })
  @IsInt()
  score: number;

  @ApiPropertyOptional({
    description: 'Pontuação máxima possível',
    example: 1000,
  })
  @IsOptional()
  @IsInt()
  maxScore?: number;

  @ApiPropertyOptional({
    description: 'Métrica de precisão ou coordenação (0-100)',
    example: 92,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  accuracyPct?: number;

  @ApiPropertyOptional({
    description: 'Duração da tentativa em segundos',
    example: 180,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  durationSec?: number;

  @ApiPropertyOptional({
    description: 'Nível ou dificuldade configurada',
    example: 'intermediário',
  })
  @IsOptional()
  @IsString()
  level?: string;

  @ApiPropertyOptional({
    description: 'Momento em que o minigame foi jogado',
    type: String,
    format: 'date-time',
  })
  @IsOptional()
  @IsDateString()
  playedAt?: string;

  @ApiPropertyOptional({
    description: 'Qualquer métrica adicional específica do minigame',
    type: Object,
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
