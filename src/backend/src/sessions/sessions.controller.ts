import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SessionsService } from './sessions.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { QuerySessionsDto } from './dto/query-sessions.dto';
import { CreateSessionExerciseDto } from './dto/create-session-exercise.dto';
import { UpdateSessionExerciseDto } from './dto/update-session-exercise.dto';
import { CreateTelemetryDto } from './dto/create-telemetry.dto';
import { CreateObservationDto } from './dto/create-observation.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { CurrentUserPayload } from 'src/auth/decorators/current-user.decorator';

@ApiTags('sessions')
@ApiBearerAuth()
@Controller('sessions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  /**
   * POST /sessions
   * Creates a session
   */
  @Post()
  @ApiOperation({ summary: 'Create a new session with status CREATED' })
  @ApiResponse({ status: 201, description: 'Session successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Patient, plan or appointment not found' })
  create(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreateSessionDto) {
    return this.sessionsService.create(user.id, dto);
  }

  /**
   * GET /sessions
   */
  @Get()
  @ApiOperation({ summary: 'List all sessions with pagination' })
  @ApiResponse({ status: 200, description: 'Returns paginated sessions' })
  findAll(@CurrentUser() user: CurrentUserPayload, @Query() query: QuerySessionsDto) {
    return this.sessionsService.findAll(user.id, query);
  }

  /**
   * GET /sessions/:id
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get session details by ID' })
  @ApiResponse({ status: 200, description: 'Returns session details with exercises and observations' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  findOne(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.sessionsService.findOne(user.id, id);
  }

  /**
   * PATCH /sessions/:id
   */
  @Patch(':id')
  @ApiOperation({ summary: 'Update session details' })
  @ApiResponse({ status: 200, description: 'Session successfully updated' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateSessionDto,
  ) {
    return this.sessionsService.update(user.id, id, dto);
  }

  /**
   * DELETE /sessions/:id
   */
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a session (only if status is CREATED)' })
  @ApiResponse({ status: 200, description: 'Session successfully deleted' })
  @ApiResponse({ status: 400, description: 'Cannot delete session that has already started' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  remove(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.sessionsService.remove(user.id, id);
  }

  /**
   * POST /sessions/:id/start
   */
  @Post(':id/start')
  @ApiOperation({ summary: 'Start a rehabilitation session' })
  @ApiResponse({ status: 200, description: 'Session started successfully' })
  @ApiResponse({ status: 400, description: 'Session cannot be started' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  start(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.sessionsService.start(user.id, id);
  }

  /**
   * POST /sessions/:id/next-exercise
   */
  @Post(':id/next-exercise')
  @ApiOperation({ summary: 'Get next exercise to perform' })
  nextExercise(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.sessionsService.nextExercise(user.id, id);
  }

  /**
   * POST /sessions/:id/exercises
   */
  @Post(':id/exercises')
  @ApiOperation({ summary: 'Add an exercise to the session' })
  createExercise(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') sessionId: string,
    @Body() dto: CreateSessionExerciseDto,
  ) {
    return this.sessionsService.createExercise(user.id, sessionId, dto);
  }

  /**
   * PATCH /sessions/:id/exercises/:exerciseId
   */
  @Patch(':id/exercises/:exerciseId')
  @ApiOperation({ summary: 'Update exercise execution metrics' })
  updateExercise(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') sessionId: string,
    @Param('exerciseId') exerciseId: string,
    @Body() dto: UpdateSessionExerciseDto,
  ) {
    return this.sessionsService.updateExercise(user.id, sessionId, exerciseId, dto);
  }

  /**
   * POST /sessions/:id/telemetry
   */
  @Post(':id/telemetry')
  @ApiOperation({ summary: 'Store telemetry data batch' })
  createTelemetry(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') sessionId: string,
    @Body() dto: CreateTelemetryDto,
  ) {
    return this.sessionsService.createTelemetry(user.id, sessionId, dto);
  }

  /**
   * POST /sessions/:id/complete
   */
  @Post(':id/complete')
  @ApiOperation({ summary: 'Complete a session' })
  complete(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.sessionsService.complete(user.id, id);
  }

  /**
   * POST /sessions/:id/cancel
   */
  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel a session' })
  cancel(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.sessionsService.cancel(user.id, id);
  }

  /**
   * POST /sessions/:id/observations
   */
  @Post(':id/observations')
  @ApiOperation({ summary: 'Add an observation to the session' })
  createObservation(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') sessionId: string,
    @Body() dto: CreateObservationDto,
  ) {
    return this.sessionsService.createObservation(user.id, sessionId, dto);
  }

  /**
   * GET /sessions/:id/summary
   */
  @Get(':id/summary')
  @ApiOperation({ summary: 'Get session summary' })
  getSummary(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.sessionsService.getSummary(user.id, id);
  }
}
