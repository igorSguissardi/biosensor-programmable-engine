import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateCodeDto {
  @ApiProperty({
    description: 'Prompt descrevendo o snippet desejado',
    maxLength: 2000,
    example:
      'Crie um hook React para buscar exercícios de um paciente e exibir loading state.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  prompt: string;

  @ApiPropertyOptional({
    description: 'Linguagem alvo na qual o snippet deve ser gerado',
    maxLength: 2000,
    example: 'typescript',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  language?: string;

  @ApiPropertyOptional({
    description: 'Contexto do projeto/paciente para orientar a IA',
    maxLength: 2000,
    example: 'Paciente com mobilidade reduzida usando app mobile.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  context?: string;

  @ApiPropertyOptional({
    description: 'Temperatura que controla criatividade (0 = determinístico)',
    minimum: 0,
    maximum: 1,
    example: 0.2,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1)
  temperature?: number;
}
