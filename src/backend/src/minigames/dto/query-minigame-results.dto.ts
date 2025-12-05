import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class QueryMinigameResultsDto {
  @ApiPropertyOptional({
    description: 'Filtra pelo paciente',
  })
  @IsOptional()
  @IsString()
  patientId?: string;

  @ApiPropertyOptional({
    description: 'Filtra pelo minigame',
  })
  @IsOptional()
  @IsString()
  minigameId?: string;

  @ApiPropertyOptional({
    description: 'Considerar resultados a partir desta data (ISO)',
    type: String,
    format: 'date-time',
  })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({
    description: 'Considerar resultados até esta data (ISO)',
    type: String,
    format: 'date-time',
  })
  @IsOptional()
  @IsDateString()
  to?: string;

  @ApiPropertyOptional({
    description: 'Página da paginação',
    default: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    description: 'Quantidade de itens por página',
    default: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  pageSize?: number;
}
