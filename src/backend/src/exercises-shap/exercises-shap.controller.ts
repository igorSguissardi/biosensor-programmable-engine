import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ExercisesService } from './exercises-shap.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { QueryExerciseDto } from './dto/query-exercise.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { CurrentUserPayload } from 'src/auth/decorators/current-user.decorator';


@Controller('exercises')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  //Rota para criar exercício
  @Post()
  create(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreateExerciseDto) {
    return this.exercisesService.create(user.id, dto);
  }

  // Rota para listar todos os exercícios
  @Get()
  findAll(@CurrentUser() user: CurrentUserPayload, @Query() query: QueryExerciseDto) {
    return this.exercisesService.findAll(user.id, query);
  }

  // Retornar o exercício pelo id
  @Get(':id')
  findOne(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.exercisesService.findOne(user.id, id);
  }

  // Atualizar o exercício pelo id
  @Patch(':id')
  update(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string, @Body() dto: UpdateExerciseDto) {
    return this.exercisesService.update(user.id, id, dto);
  }

  // Deletar o exercício
  @Delete(':id')
  remove(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.exercisesService.remove(user.id, id);
  }

  // Rota para reativar
  @Post(':id/restore')
  restore(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.exercisesService.restore(user.id, id);
  }
}
