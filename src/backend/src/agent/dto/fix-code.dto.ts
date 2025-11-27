import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CompilerErrorDto {
  @ApiProperty({
    description: 'Tipo do erro (léxico, sintático, semântico)',
    example: 'Erro Sintático',
  })
  @IsString()
  @IsNotEmpty()
  error: string;

  @ApiProperty({
    description: 'Mensagem de erro do compilador',
    example: 'Esperado FECHA_PARENTESES, encontrado T_IDENTIFICADOR',
  })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({
    description: 'Linha onde ocorreu o erro',
    example: 5,
  })
  @IsOptional()
  @IsNumber()
  linha?: number;

  @ApiPropertyOptional({
    description: 'Coluna onde ocorreu o erro',
    example: 12,
  })
  @IsOptional()
  @IsNumber()
  coluna?: number;
}

export class FixCodeDto {
  @ApiProperty({
    description: 'Código TOYA com erros a ser corrigido',
    maxLength: 10000,
    example: `INICIA_SESSAO "João" {
  x = 5
  mostrar x
} FINALIZA_SESSAO`,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10000)
  code: string;

  @ApiPropertyOptional({
    description: 'Lista de erros retornados pelo compilador',
    type: [CompilerErrorDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CompilerErrorDto)
  errors?: CompilerErrorDto[];

  @ApiPropertyOptional({
    description: 'Contexto adicional sobre o código ou o que se esperava',
    maxLength: 2000,
    example: 'Esqueci de declarar o tipo da variável',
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
