import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { GenerateCodeDto } from './dto/generate-code.dto';
import { GenerateCodeResponseDto } from './dto/generate-code-response.dto';

const DEFAULT_OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

@Injectable()
export class AgentService {
  private readonly endpoint =
    process.env.OPENAI_URL ?? DEFAULT_OPENAI_URL;

  async generateCode(dto: GenerateCodeDto): Promise<GenerateCodeResponseDto> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new InternalServerErrorException(
        'OPENAI_API_KEY is not configured on the server.',
      );
    }

    if (!dto.prompt?.trim()) {
      throw new BadRequestException('A prompt describing the code is required.');
    }

    const payload = {
      model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
      temperature: dto.temperature ?? 0.2,
      messages: [
        {
          role: 'system',
          content:
            'You are an AI pair programmer that only produces runnable code snippets and short explanations when necessary.',
        },
        {
          role: 'user',
          content: this.buildPrompt(dto),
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

        throw new InternalServerErrorException(
          `OpenAI request failed (status ${response.status}): ${providerMessage}`,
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
      throw new InternalServerErrorException(
        err instanceof Error ? err.message : 'OpenAI request failed.',
      );
    }
  }

  private buildPrompt(dto: GenerateCodeDto) {
    const promptSections = [
      `### Tarefa\n${dto.prompt.trim()}`,
      dto.language ? `### Linguagem alvo\n${dto.language}` : undefined,
      dto.context ? `### Contexto do projeto\n${dto.context.trim()}` : undefined,
      '### Instruções\n- Retorne apenas o código essencial em um bloco markdown.\n- Evite explicações longas, foque no snippet pronto para uso.',
    ].filter(Boolean);

    return promptSections.join('\n\n');
  }

  private async safeJson(response: Response) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  private extractCodeSnippet(content: string) {
    if (!content) {
      return '';
    }

    const codeBlock = content.match(/```[a-zA-Z0-9+\-_.]*\n?([\s\S]*?)```/);
    if (codeBlock) {
      return codeBlock[1].trim();
    }

    return content.trim();
  }
}
