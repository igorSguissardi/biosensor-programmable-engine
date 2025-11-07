import { ApiProperty } from '@nestjs/swagger';

export class CreateDeviceDto {
  @ApiProperty({
    example: 'GL001',
    description: 'Número serial único do dispositivo',
  })
  serial: string;

  @ApiProperty({
    example: 'Luva Principal',
    description: 'Nome/identificador do dispositivo',
  })
  label: string;
}
