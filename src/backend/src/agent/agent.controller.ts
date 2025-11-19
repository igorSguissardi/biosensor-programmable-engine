import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  ApiBody,
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AgentService } from './agent.service';
import { GenerateCodeDto } from './dto/generate-code.dto';
import { GenerateCodeResponseDto } from './dto/generate-code-response.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { AgentRateLimitGuard } from './guards/agent-rate-limit.guard';

@ApiTags('Agent')
@ApiBearerAuth()
@Controller('agent')
@UseGuards(JwtAuthGuard, RolesGuard, AgentRateLimitGuard)
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Post('generate-code')
  @Roles('THERAPIST', 'ADMIN')
  @ApiOperation({
    summary: 'Solicita à IA a geração de um trecho de código',
    description:
      'Envia um prompt contextualizado para a API da OpenAI e retorna um snippet pronto para uso em IDEs.',
  })
  @ApiBody({
    type: GenerateCodeDto,
    description: 'Parâmetros aceitos para geração do snippet',
    examples: {
      reactExample: {
        summary: 'Hook React',
        value: {
          prompt:
            'Monte um hook React que liste exercícios e trate loading state.',
          language: 'typescript',
          context: 'Aplicativo mobile do paciente João Silva',
          temperature: 0.2,
        },
      },
    },
  })
  @ApiOkResponse({ type: GenerateCodeResponseDto })
  generateCode(@Body() dto: GenerateCodeDto): Promise<GenerateCodeResponseDto> {
    return this.agentService.generateCode(dto);
  }
}
