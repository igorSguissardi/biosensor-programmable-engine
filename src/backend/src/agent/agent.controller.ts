import { Body, Controller, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AgentService } from './agent.service';
import { GenerateCodeDto } from './dto/generate-code.dto';
import { GenerateCodeResponseDto } from './dto/generate-code-response.dto';

@ApiTags('Agent')
@Controller('agent')
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Post('generate-code')
  @ApiOperation({
    summary: 'Solicita à IA a geração de um trecho de código',
    description:
      'Envia um prompt contextualizado para a API da OpenAI e retorna um snippet pronto para uso em IDEs.',
  })
  @ApiOkResponse({ type: GenerateCodeResponseDto })
  generateCode(@Body() dto: GenerateCodeDto): Promise<GenerateCodeResponseDto> {
    return this.agentService.generateCode(dto);
  }
}
