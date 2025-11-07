import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { DevicesService } from './devices.service';
import { CreateDeviceDto } from './dto/create-device.dto';

@ApiTags('devices')
@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar um novo dispositivo' })
  @ApiResponse({
    status: 201,
    description: 'Dispositivo registrado com sucesso',
    type: CreateDeviceDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  create(@Body() createDeviceDto: CreateDeviceDto) {
    return this.devicesService.create(createDeviceDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os dispositivos' })
  @ApiResponse({
    status: 200,
    description: 'Lista de dispositivos retornada com sucesso',
    type: [CreateDeviceDto],
  })
  findAll() {
    return this.devicesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar dispositivo por ID' })
  @ApiResponse({
    status: 200,
    description: 'Dispositivo encontrado',
    type: CreateDeviceDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Dispositivo não encontrado',
  })
  findOne(@Param('id') id: string) {
    return this.devicesService.findOne(id);
  }
}
