import { ApiProperty } from '@nestjs/swagger';

export class BugFoundDto {
  @ApiProperty({
    description: 'Linha onde o bug foi encontrado',
    example: 2,
  })
  line: number;

  @ApiProperty({
    description: 'Tipo do bug (lexical, syntactic, semantic)',
    example: 'semantic',
  })
  type: 'lexical' | 'syntactic' | 'semantic';

  @ApiProperty({
    description: 'Descrição do bug encontrado',
    example: "Variável 'x' declarada sem tipo",
  })
  description: string;

  @ApiProperty({
    description: 'Sugestão de como corrigir',
    example: "Adicionar tipo 'numero' antes do identificador",
  })
  suggestion: string;
}

export class FixCodeResponseDto {
  @ApiProperty({ example: 'openai' })
  provider: string;

  @ApiProperty({ example: 'gpt-4o-mini' })
  model: string;

  @ApiProperty({
    description: 'Lista de bugs encontrados no código',
    type: [BugFoundDto],
  })
  bugsFound: BugFoundDto[];

  @ApiProperty({
    description: 'Código corrigido sem erros',
    example: `INICIA_SESSAO "João" {
  numero x = 5
  mostrar x
} FINALIZA_SESSAO`,
  })
  fixedCode: string;

  @ApiProperty({
    description: 'Explicação detalhada das correções realizadas',
    example:
      'O código foi corrigido adicionando a declaração de tipo "numero" na linha 2...',
  })
  explanation: string;

  @ApiProperty({
    description: 'Informações de uso/custos retornadas pelo provedor',
    required: false,
    type: Object,
  })
  usage?: Record<string, unknown>;
}
