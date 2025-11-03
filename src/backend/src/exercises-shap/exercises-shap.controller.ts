import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ExercisesService } from './exercises-shap.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { QueryExerciseDto } from './dto/query-exercise.dto';

@Controller('exercises')
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  //Rota para criar exercício
  @Post()
  create(@Body() dto: CreateExerciseDto) {
    return this.exercisesService.create(dto);
  }

  // Rota para listar todos os exercícios
  @Get()
  findAll(@Query() query: QueryExerciseDto) {
    return this.exercisesService.findAll(query);
  }

  // Retornar o exercício pelo id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.exercisesService.findOne(id);
  }

  // Atualizar o exercício pelo id
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateExerciseDto) {
    return this.exercisesService.update(id, dto);
  }

  // Deletar o exercício
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.exercisesService.remove(id);
  }

  // Rota para reativar
  @Post(':id/restore')
  restore(@Param('id') id: string) {
    return this.exercisesService.restore(id);
  }
}
