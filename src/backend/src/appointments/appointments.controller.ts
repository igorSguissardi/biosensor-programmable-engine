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
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';
import { WeeklyQueryDto } from './dto/weekly-query.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { CurrentUserPayload } from 'src/auth/decorators/current-user.decorator';

@ApiTags('appointments')
@ApiBearerAuth()
@Controller('appointments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new appointment' })
  @ApiResponse({ status: 201, description: 'Appointment successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateAppointmentDto,
  ) {
    return this.appointmentsService.create(user.id, dto);
  }

  @Get('weekly')
  @ApiOperation({
    summary: 'List appointments for a week starting from given date',
  })
  @ApiResponse({ status: 200, description: 'Returns weekly appointments' })
  findWeekly(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: WeeklyQueryDto,
  ) {
    return this.appointmentsService.findWeekly(user.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get appointment details by ID' })
  @ApiResponse({ status: 200, description: 'Returns appointment details' })
  @ApiResponse({ status: 404, description: 'Appointment not found' })
  findOne(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.appointmentsService.findOne(user.id, id);
  }

  @Get('patient/:patientId/next-appointment')
  @ApiOperation({
    summary: 'Get next appointment for the patient by patient ID',
  })
  @ApiResponse({ status: 200, description: 'Returns next appointment details' })
  @ApiResponse({ status: 404, description: 'Appointment not found' })
  findNextByPatient(
    @CurrentUser() user: CurrentUserPayload,
    @Param('patientId') patientId: string,
  ) {
    return this.appointmentsService.findNextByPatient(user.id, patientId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update appointment details' })
  @ApiResponse({ status: 200, description: 'Appointment successfully updated' })
  @ApiResponse({ status: 404, description: 'Appointment not found' })
  update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentDto,
  ) {
    return this.appointmentsService.update(user.id, id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update appointment status' })
  @ApiResponse({
    status: 200,
    description: 'Appointment status successfully updated',
  })
  @ApiResponse({ status: 400, description: 'Invalid status' })
  @ApiResponse({ status: 404, description: 'Appointment not found' })
  updateStatus(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentStatusDto,
  ) {
    return this.appointmentsService.updateStatus(user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an appointment' })
  @ApiResponse({ status: 200, description: 'Appointment successfully deleted' })
  @ApiResponse({ status: 404, description: 'Appointment not found' })
  remove(@CurrentUser() user: CurrentUserPayload, @Param('id') id: string) {
    return this.appointmentsService.remove(user.id, id);
  }

  @Get()
  @ApiOperation({ summary: 'Get an appointment' })
  @ApiResponse({ status: 200, description: 'Appointment successfully deleted' })
  @ApiResponse({ status: 404, description: 'Appointment not found' })
  getAll(@CurrentUser() user: CurrentUserPayload) {
    return this.appointmentsService.find(user.id);
  }
}
