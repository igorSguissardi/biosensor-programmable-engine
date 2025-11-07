import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ExercisesService } from './exercises-shap.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { QueryExerciseDto } from './dto/query-exercise.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { CurrentUserPayload } from 'src/auth/decorators/current-user.decorator';


@ApiTags('exercises')
@ApiBearerAuth()
@Controller('exercises')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new exercise' })
  @ApiResponse({ status: 201, description: 'Exercise successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  create(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreateExerciseDto) {
    return this.exercisesService.create(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all exercises' })
  @ApiResponse({ status: 200, description: 'Return all exercises' })
  findAll(@CurrentUser() user: CurrentUserPayload, @Query() query: QueryExerciseDto) {
    return this.exercisesService.findAll(user.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get exercise by id' })
  @ApiResponse({ status: 200, description: 'Return the exercise' })
  @ApiResponse({ status: 404, description: 'Exercise not found' })
  findOne(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.exercisesService.findOne(user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update exercise by id' })
  @ApiResponse({ status: 200, description: 'Exercise successfully updated' })
  @ApiResponse({ status: 404, description: 'Exercise not found' })
  update(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string, @Body() dto: UpdateExerciseDto) {
    return this.exercisesService.update(user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete exercise by id' })
  @ApiResponse({ status: 200, description: 'Exercise successfully deleted' })
  @ApiResponse({ status: 404, description: 'Exercise not found' })
  remove(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.exercisesService.remove(user.id, id);
  }

  @Post(':id/restore')
  @ApiOperation({ summary: 'Restore deleted exercise' })
  @ApiResponse({ status: 200, description: 'Exercise successfully restored' })
  @ApiResponse({ status: 404, description: 'Exercise not found' })
  restore(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.exercisesService.restore(user.id, id);
  }
}
