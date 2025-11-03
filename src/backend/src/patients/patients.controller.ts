import { Body, Controller, Delete, Get, Patch, Post, Query, Req } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CreatePatientDTO } from './dto/createPatient.dto';
import { UpdatePatientDTO } from './dto/updatePatient.dto';

@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  async create(@Body() body: CreatePatientDTO) {
    return this.patientsService.createPatient(body);
  }

  @Get()
  async getAll(@Query('search') search?: string ) {
    return this.patientsService.listAllPatients(search);
  } 

  @Get(':id')
  async getById(@Req() req: any) {
    const id = req.params.id;
    return this.patientsService.getPatientById(id);
  }

  @Patch(':id')
  async update(@Req() req: any, @Body() body: UpdatePatientDTO) {
    const id = req.params.id;
    return this.patientsService.updatePatient(id, body);
  }

  @Delete(':id')
  async delete(@Req() req: any) {
    const id = req.params.id;
    return this.patientsService.deletePatient(id);
  }

}
