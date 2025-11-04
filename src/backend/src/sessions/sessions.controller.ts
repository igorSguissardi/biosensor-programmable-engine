import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SessionsService } from './sessions.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { QuerySessionsDto } from './dto/query-sessions.dto';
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

  @Post()
  @ApiOperation({ summary: 'Create a new session with status CREATED' })
  @ApiResponse({ status: 201, description: 'Session successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  @ApiResponse({ status: 404, description: 'Patient, plan or appointment not found' })
  create(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreateSessionDto) {
    return this.sessionsService.create(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all sessions with pagination' })
  @ApiResponse({ status: 200, description: 'Returns paginated sessions' })
  findAll(@CurrentUser() user: CurrentUserPayload, @Query() query: QuerySessionsDto) {
    return this.sessionsService.findAll(user.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get session details by ID' })
  @ApiResponse({ status: 200, description: 'Returns session details with exercises and observations' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  findOne(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.sessionsService.findOne(user.id, id);
  }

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

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a session (only if status is CREATED)' })
  @ApiResponse({ status: 200, description: 'Session successfully deleted' })
  @ApiResponse({ status: 400, description: 'Cannot delete session that has already started' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  remove(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.sessionsService.remove(user.id, id);
  }
}
