import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { CurrentUserPayload } from 'src/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { CreateMinigameDto } from './dto/create-minigame.dto';
import { CreateMinigameResultDto } from './dto/create-minigame-result.dto';
import { QueryMinigameResultsDto } from './dto/query-minigame-results.dto';
import { MinigamesService } from './minigames.service';

@ApiTags('minigames')
@ApiBearerAuth()
@Controller('minigames')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MinigamesController {
  constructor(private readonly minigamesService: MinigamesService) {}

  @Post()
  @ApiOperation({ summary: 'Cadastrar um novo minigame' })
  createMinigame(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateMinigameDto,
  ) {
    return this.minigamesService.createMinigame(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar minigames disponíveis' })
  listMinigames(@CurrentUser() user: CurrentUserPayload) {
    return this.minigamesService.listMinigames(user.id);
  }

  @Post('results')
  @ApiOperation({ summary: 'Registrar desempenho do paciente em um minigame' })
  @ApiResponse({ status: 201, description: 'Resultado salvo' })
  recordResult(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateMinigameResultDto,
  ) {
    return this.minigamesService.recordResult(user.id, dto);
  }

  @Get('results')
  @ApiOperation({ summary: 'Recuperar histórico de minigames' })
  getResults(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: QueryMinigameResultsDto,
  ) {
    return this.minigamesService.getResults(user.id, query);
  }
}
