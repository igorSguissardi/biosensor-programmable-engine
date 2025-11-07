import { ApiProperty } from '@nestjs/swagger';

export class Device {
  @ApiProperty({
    description: 'ID único do dispositivo',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id: string;

  @ApiProperty({
    description: 'Nome/identificador do dispositivo',
    example: 'Luva 1',
  })
  name: string;

  @ApiProperty({
    description: 'Número serial único do dispositivo',
    example: 'GL001',
  })
  serial: string;

  @ApiProperty({
    description: 'Versão do firmware do dispositivo',
    example: '1.0.0',
    required: false,
  })
  firmwareVersion: string | null;

  @ApiProperty({
    description: 'Status da conexão do dispositivo',
    example: 'CONNECTED',
    enum: ['CONNECTED', 'DISCONNECTED', 'DEGRADED'],
  })
  connectionStatus: 'CONNECTED' | 'DISCONNECTED' | 'DEGRADED';

  @ApiProperty({
    description: 'Nível de bateria do dispositivo em porcentagem',
    example: 85,
    minimum: 0,
    maximum: 100,
    required: false,
  })
  batteryPercent: number | null;

  @ApiProperty({
    description: 'Qualidade do sinal do dispositivo em porcentagem',
    example: 95,
    minimum: 0,
    maximum: 100,
    required: false,
  })
  signalQuality: number | null;

  @ApiProperty({
    description: 'Data da última sincronização',
    example: '2025-11-05T10:30:00Z',
    required: false,
  })
  lastSyncAt: Date | null;

  @ApiProperty({
    description: 'Data de criação do registro',
    example: '2025-11-05T10:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Data da última atualização',
    example: '2025-11-05T10:00:00Z',
  })
  updatedAt: Date;
}
