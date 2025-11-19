import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import { GenerateCodeDto } from './dto/generate-code.dto';
import { GenerateCodeResponseDto } from './dto/generate-code-response.dto';

const DEFAULT_OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

@Injectable()
export class AgentService {
  private readonly endpoint = process.env.OPENAI_URL ?? DEFAULT_OPENAI_URL;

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

    const isToyaLanguage = dto.language?.toLowerCase() === 'toya' ||
                           dto.language?.toLowerCase() === 'custom';

    const systemPrompt = isToyaLanguage
      ? 'You are an AI pair programmer specialized in the TOYA language for rehabilitation therapy. You MUST follow the exact syntax: start with INICIA_SESSAO, end with FINALIZA_SESSAO. Only use valid TOYA commands. Produce only runnable code snippets without explanations.'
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
    const isToyaLanguage = dto.language?.toLowerCase() === 'toya' ||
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
}
