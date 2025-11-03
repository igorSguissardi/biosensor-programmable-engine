import { Body, Controller, Delete, Get, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CreatePatientDTO } from './dto/createPatient.dto';
import { UpdatePatientDTO } from './dto/updatePatient.dto';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import type { CurrentUserPayload } from 'src/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  async create(@CurrentUser() user: CurrentUserPayload, @Body() body: CreatePatientDTO) {
    return this.patientsService.createPatient(user.id, body);
  }

  @Get()
  async getAll(@CurrentUser() user: CurrentUserPayload, @Query('search') search?: string ) {
    console.log(user)
    return this.patientsService.listAllPatients(user.id,search);
  } 

  @Get(':id')
  async getById(@CurrentUser() user: CurrentUserPayload, @Req() req: any) {
    const id = req.params.id;
    return this.patientsService.getPatientById(user.id, id);
  }

  @Patch(':id')
  async update(@CurrentUser() user: CurrentUserPayload, @Req() req: any, @Body() body: UpdatePatientDTO) {
    const id = req.params.id;
    return this.patientsService.updatePatient(user.id, id, body);
  }

  @Delete(':id')
  async delete(@CurrentUser() user: CurrentUserPayload, @Req() req: any) {
    const id = req.params.id;
    return this.patientsService.deletePatient(user.id, id);
  }

}
