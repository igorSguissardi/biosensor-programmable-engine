import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { CreatePatientDTO } from './dto/createPatient.dto';
import { UpdatePatientDTO } from './dto/updatePatient.dto';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { CurrentUserPayload } from 'src/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@ApiTags('Pacientes')
@ApiBearerAuth()
@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @ApiOperation({
    summary: 'Criar novo paciente',
    description: 'Cadastra um novo paciente associado ao terapeuta autenticado',
  })
  @ApiResponse({
    status: 201,
    description: 'Paciente criado com sucesso',
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  @ApiResponse({
    status: 401,
    description: 'Usuário não autenticado',
  })
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() body: CreatePatientDTO,
  ) {
    return this.patientsService.createPatient(user.id, body);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar todos os pacientes',
    description:
      'Retorna todos os pacientes do terapeuta autenticado, com busca opcional por nome',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Termo de busca para filtrar pacientes por nome',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de pacientes retornada com sucesso',
  })
  @ApiResponse({
    status: 401,
    description: 'Usuário não autenticado',
  })
  async getAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query('search') search?: string,
  ) {
    console.log(user);
    return this.patientsService.listAllPatients(user.id, search);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Buscar paciente por ID',
    description: 'Retorna os detalhes de um paciente específico',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do paciente',
  })
  @ApiResponse({
    status: 200,
    description: 'Paciente encontrado com sucesso',
  })
  @ApiResponse({
    status: 401,
    description: 'Usuário não autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Usuário não tem permissão para acessar este paciente',
  })
  @ApiResponse({
    status: 404,
    description: 'Paciente não encontrado',
  })
  async getById(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    return this.patientsService.getPatientById(user.id, id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Atualizar paciente',
    description: 'Atualiza os dados de um paciente específico',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do paciente a ser atualizado',
  })
  @ApiResponse({
    status: 200,
    description: 'Paciente atualizado com sucesso',
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  @ApiResponse({
    status: 401,
    description: 'Usuário não autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Usuário não tem permissão para atualizar este paciente',
  })
  @ApiResponse({
    status: 404,
    description: 'Paciente não encontrado',
  })
  async update(
    @CurrentUser() user: CurrentUserPayload,
    @Body() body: UpdatePatientDTO,
    @Param('id') id: string,
  ) {
    return this.patientsService.updatePatient(user.id, id, body);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Deletar paciente',
    description: 'Remove um paciente do sistema',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do paciente a ser deletado',
  })
  @ApiResponse({
    status: 200,
    description: 'Paciente deletado com sucesso',
  })
  @ApiResponse({
    status: 401,
    description: 'Usuário não autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Usuário não tem permissão para deletar este paciente',
  })
  @ApiResponse({
    status: 404,
    description: 'Paciente não encontrado',
  })
  async delete(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    return this.patientsService.deletePatient(user.id, id);
  }

  @Get(':id/sessions-summary')
  @ApiOperation({
    summary: 'Obter resumo das sessões do paciente',
    description:
      'Retorna dados agregados de todas as sessões completadas do paciente (progresso ao longo do tempo, taxa de sucesso média, etc.)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do paciente',
  })
  @ApiResponse({
    status: 200,
    description: 'Resumo das sessões retornado com sucesso',
  })
  @ApiResponse({
    status: 401,
    description: 'Usuário não autenticado',
  })
  @ApiResponse({
    status: 404,
    description: 'Paciente não encontrado',
  })
  async getSessionsSummary(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
  ) {
    return this.patientsService.getPatientSessionsSummary(user.id, id);
  }
}
