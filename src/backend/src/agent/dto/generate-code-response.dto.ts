import { ApiProperty } from '@nestjs/swagger';

export class GenerateCodeResponseDto {
  @ApiProperty({ example: 'openai' })
  provider: string;

  @ApiProperty({ example: 'gpt-4o-mini' })
  model: string;

  @ApiProperty({
    description: 'Código principal retornado, sem marcação markdown.',
    example: "console.log('Hello, world!');",
  })
  code: string;

  @ApiProperty({
    description: 'Resposta completa conforme enviada pelo provedor.',
    example: '```typescript\nconsole.log("Hello, world!");\n```',
  })
  raw: string;

  @ApiProperty({
    description: 'Informações de uso/custos retornadas pelo provedor.',
    required: false,
    type: Object,
  })
  usage?: Record<string, unknown>;
}
