import { IsArray, IsDateString, IsNotEmpty, IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class TelemetryReadingDto {
  @ApiProperty({ description: 'Timestamp of the reading', example: '2025-01-15T10:30:00Z' })
  @IsDateString()
  timestamp: string;

  @ApiPropertyOptional({ description: 'Sensor ID (optional)' })
  @IsOptional()
  @IsString()
  sensorId?: string;

  @ApiProperty({ description: 'Payload with sensor data', example: { force: 50, angle: 90 } })
  @IsObject()
  @IsNotEmpty()
  payload: Record<string, any>;
}

export class CreateTelemetryDto {
  @ApiProperty({ description: 'Array of telemetry readings', type: [TelemetryReadingDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TelemetryReadingDto)
  readings: TelemetryReadingDto[];
}
