import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import { GenerateCodeDto } from './dto/generate-code.dto';
import { GenerateCodeResponseDto } from './dto/generate-code-response.dto';
import { FixCodeDto } from './dto/fix-code.dto';
import { FixCodeResponseDto, BugFoundDto } from './dto/fix-code-response.dto';
import * as fs from 'fs';
import * as path from 'path';

const DEFAULT_OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

@Injectable()
export class AgentService {
  private readonly endpoint = process.env.OPENAI_URL ?? DEFAULT_OPENAI_URL;
  private toyaDocumentation: string | null = null;

  async generateCode(dto: GenerateCodeDto): Promise<GenerateCodeResponseDto> {
    const trimmedPrompt = dto.prompt?.trim();
    if (!trimmedPrompt) {
      throw new BadRequestException(
        'A prompt describing the code is required.',
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new InternalServerErrorException(
        'OPENAI_API_KEY is not configured on the server.',
      );
    }

    const isToyaLanguage =
      dto.language?.toLowerCase() === 'toya' ||
      dto.language?.toLowerCase() === 'custom';

    const systemPrompt = isToyaLanguage
      ? this.buildToyaGeneratorSystemPrompt()
      : 'You are an AI pair programmer that only produces runnable code snippets and short explanations when necessary.';

    const payload = {
      model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
      temperature: dto.temperature ?? 0.2,
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: this.buildPrompt(dto, trimmedPrompt),
        },
      ],
    };

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorBody = (await this.safeJson(response)) as {
          error?: { message?: string };
        } | null;
        const providerMessage =
          errorBody?.error?.message ?? response.statusText ?? 'Unknown error';

        const sanitizedMessage = this.sanitizeErrorMessage(providerMessage);
        throw new InternalServerErrorException(
          `OpenAI request failed (status ${response.status}): ${sanitizedMessage}`,
        );
      }

      const data = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
        usage?: Record<string, unknown>;
      };

      const rawContent = data.choices?.[0]?.message?.content?.trim() ?? '';

      return {
        provider: 'openai',
        model: payload.model,
        code: this.extractCodeSnippet(rawContent),
        raw: rawContent,
        usage: data.usage,
      };
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      }

      throw new InternalServerErrorException(
        err instanceof Error ? err.message : 'OpenAI request failed.',
      );
    }
  }

  private buildPrompt(dto: GenerateCodeDto, trimmedPrompt: string) {
    const isToyaLanguage =
      dto.language?.toLowerCase() === 'toya' ||
      dto.language?.toLowerCase() === 'custom';

    const promptSections = [
      `### Tarefa\n${trimmedPrompt}`,
      dto.language?.trim()
        ? `### Linguagem alvo\n${dto.language.trim()}`
        : undefined,
      dto.context?.trim()
        ? `### Contexto do projeto\n${dto.context.trim()}`
        : undefined,
      isToyaLanguage
        ? '### Instruções\n- Retorne apenas o código essencial em um bloco markdown.\n- O código DEVE começar com INICIA_SESSAO e terminar com FINALIZA_SESSAO.\n- Use a sintaxe exata da linguagem TOYA.\n- Não invente comandos, use apenas os disponíveis.\n- Evite explicações longas, foque no snippet pronto para uso.'
        : '### Instruções\n- Retorne apenas o código essencial em um bloco markdown.\n- Evite explicações longas, foque no snippet pronto para uso.',
    ].filter(Boolean);

    return promptSections.join('\n\n');
  }

  private async safeJson(
    response: Response,
  ): Promise<Record<string, unknown> | null> {
    try {
      return (await response.json()) as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  private extractCodeSnippet(content: string) {
    if (!content) {
      return '';
    }

    const codeBlock = content.match(
      /```\s*[a-zA-Z0-9+\-_.]*\s*\n([\s\S]*?)```/,
    );
    if (codeBlock) {
      return codeBlock[1].trim();
    }

    return content.trim();
  }

  private sanitizeErrorMessage(message?: string) {
    if (!message) {
      return 'Unknown error';
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return message;
    }

    return message.split(apiKey).join('[redacted]');
  }

  /**
   * Constrói o system prompt para o Generator Agent com a documentação TOYA
   */
  private buildToyaGeneratorSystemPrompt(): string {
    const documentation = this.loadToyaDocumentation();

    return `You are an AI pair programmer specialized in the TOYA language for rehabilitation therapy.

DOCUMENTAÇÃO COMPLETA DA LINGUAGEM TOYA:

${documentation}

YOUR ROLE:
Generate correct, runnable TOYA code based on user requests.

IMPORTANT RULES:
- ALWAYS start code with INICIA_SESSAO "PatientName" {
- ALWAYS end code with } FINALIZA_SESSAO
- Use correct TOYA syntax (se/senao, repita, retorna)
- Use TOYA types: numero, texto, logico, dedo
- Use TOYA literals: verdadeiro/falso (NOT true/false), polegar/indicador/medio/anelar/minimo
- Use TOYA operators: E, OU (NOT &&, ||), NO >= or <= (use combinations with OU)
- Produce only runnable code snippets without long explanations
- Follow the grammar and token table from the documentation`;
  }

  /**
   * Carrega a documentação da linguagem TOYA do arquivo markdown
   */
  private loadToyaDocumentation(): string {
    if (this.toyaDocumentation) {
      return this.toyaDocumentation;
    }

    try {
      // Caminho relativo da documentação a partir do backend
      // Em produção (Docker): __dirname = /app/dist/agent
      // Em dev: __dirname = /workspace/.../src/backend/src/agent ou dist/agent
      const docPath = path.join(
        __dirname,
        '..',
        '..',
        '..',
        '..',
        'artefatos',
        'documentacao-linguagem.md',
      );
      this.toyaDocumentation = fs.readFileSync(docPath, 'utf-8');
      return this.toyaDocumentation;
    } catch (error) {
      throw new InternalServerErrorException(
        'Falha ao carregar documentação da linguagem TOYA',
      );
    }
  }

  /**
   * Constrói o system prompt para o Fixer Agent com a documentação TOYA
   */
  private buildFixerSystemPrompt(): string {
    const documentation = this.loadToyaDocumentation();

    return `Você é um especialista em depuração e correção de código TOYA (Therapeutic Ocupational hYper Automate).

DOCUMENTAÇÃO COMPLETA DA LINGUAGEM TOYA:

${documentation}

SUA FUNÇÃO:
Identificar e corrigir bugs em código TOYA, fornecendo explicações claras e código corrigido.

INSTRUÇÕES PARA CORREÇÃO DE BUGS:

1. ANÁLISE DE ERROS:
   - Analise erros léxicos (tokens inválidos, caracteres não reconhecidos)
   - Analise erros sintáticos (estrutura incorreta, parênteses/chaves não balanceados)
   - Identifique erros semânticos (uso incorreto de tipos, funções, etc.)

2. ERROS COMUNS EM TOYA:
   - Esquecer bloco INICIA_SESSAO ... FINALIZA_SESSAO
   - Usar 'true/false' ao invés de 'verdadeiro/falso'
   - Tentar usar >= ou <= (não existem em TOYA, use combinações com OU)
   - Esquecer declaração de tipo na primeira atribuição
   - Parênteses ou chaves não balanceados
   - Uso incorreto de operadores (E, OU ao invés de &&, ||)
   - Strings com aspas não fechadas
   - Vírgulas faltando em listas de argumentos
   - Usar 'for' ou 'while' (não existem, use 'repita')

3. FORMATO DE RESPOSTA:
   Sempre forneça sua resposta no seguinte formato JSON:
   {
     "bugsFound": [
       {
         "line": número_da_linha,
         "type": "lexical|syntactic|semantic",
         "description": "Descrição do bug",
         "suggestion": "Como corrigir"
       }
     ],
     "fixedCode": "código corrigido completo",
     "explanation": "Explicação detalhada das correções feitas"
   }

4. CÓDIGO CORRIGIDO:
   - Sempre forneça o código completo corrigido
   - Mantenha a formatação e indentação adequadas
   - Se o código original estava incompleto, complete-o de forma sensata
   - IMPORTANTE: O código corrigido DEVE estar válido segundo a gramática da linguagem

5. QUANDO NÃO HOUVER ERROS:
   Se o código estiver correto, retorne:
   {
     "bugsFound": [],
     "fixedCode": "código original",
     "explanation": "O código está correto e segue as regras da linguagem TOYA."
   }`;
  }

  /**
   * Corrige código TOYA identificando e corrigindo bugs
   */
  async fixCode(dto: FixCodeDto): Promise<FixCodeResponseDto> {
    const trimmedCode = dto.code?.trim();
    if (!trimmedCode) {
      throw new BadRequestException('Campo "code" é obrigatório');
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new InternalServerErrorException(
        'OPENAI_API_KEY is not configured on the server.',
      );
    }

    // Construir prompt de análise
    let userPrompt = `Analise o seguinte código TOYA e identifique todos os bugs:

CÓDIGO:
\`\`\`toya
${trimmedCode}
\`\`\`
`;

    if (dto.errors && dto.errors.length > 0) {
      userPrompt += `\n\nERROS DO COMPILADOR:\n`;
      for (const error of dto.errors) {
        const line = error.linha !== undefined ? `Linha ${error.linha}` : 'Linha ?';
        userPrompt += `- ${line}: ${error.error} - ${error.message}\n`;
      }
    }

    if (dto.context) {
      userPrompt += `\n\nCONTEXTO ADICIONAL:\n${dto.context}\n`;
    }

    userPrompt += `\n\nForneça sua análise no formato JSON especificado no system prompt.`;

    const payload = {
      model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
      temperature: dto.temperature ?? 0.2,
      messages: [
        {
          role: 'system',
          content: this.buildFixerSystemPrompt(),
        },
        {
          role: 'user',
          content: userPrompt,
        },
      ],
    };

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorBody = (await this.safeJson(response)) as {
          error?: { message?: string };
        } | null;
        const providerMessage =
          errorBody?.error?.message ?? response.statusText ?? 'Unknown error';

        const sanitizedMessage = this.sanitizeErrorMessage(providerMessage);
        throw new InternalServerErrorException(
          `OpenAI request failed (status ${response.status}): ${sanitizedMessage}`,
        );
      }

      const data = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
        usage?: Record<string, unknown>;
      };

      const rawContent = data.choices?.[0]?.message?.content?.trim() ?? '';

      // Tentar extrair JSON da resposta
      const result = this.parseFixResponse(rawContent);

      return {
        provider: 'openai',
        model: payload.model,
        bugsFound: result.bugsFound || [],
        fixedCode: result.fixedCode || trimmedCode,
        explanation: result.explanation || 'Não foi possível analisar o código.',
        usage: data.usage,
      };
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      }

      throw new InternalServerErrorException(
        err instanceof Error ? err.message : 'OpenAI request failed.',
      );
    }
  }

  /**
   * Tenta extrair JSON da resposta do modelo ou parsear texto estruturado
   */
  private parseFixResponse(response: string): {
    bugsFound: BugFoundDto[];
    fixedCode: string;
    explanation: string;
  } {
    // Tenta extrair JSON da resposta
    const jsonMatch = response.match(/```json\s*(\{[\s\S]*?\})\s*```/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1]);
      } catch {
        // Ignora erro e tenta próximo método
      }
    }

    // Tenta encontrar JSON direto
    const directJsonMatch = response.match(/\{[\s\S]*"bugsFound"[\s\S]*\}/);
    if (directJsonMatch) {
      try {
        return JSON.parse(directJsonMatch[0]);
      } catch {
        // Ignora erro e retorna fallback
      }
    }

    // Fallback: tenta extrair código corrigido
    const codeMatch = response.match(/```toya?\s*([\s\S]*?)\s*```/);
    const fixedCode = codeMatch ? codeMatch[1].trim() : '';

    return {
      bugsFound: [],
      fixedCode,
      explanation: response,
    };
  }
}
