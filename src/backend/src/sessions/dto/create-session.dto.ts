import { IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSessionDto {
  @ApiProperty({ description: 'ID of the patient' })
  @IsString()
  patientId: string;

  @ApiPropertyOptional({ description: 'ID of the therapy plan' })
  @IsOptional()
  @IsString()
  planId?: string;

  @ApiPropertyOptional({ description: 'ID of the appointment' })
  @IsOptional()
  @IsString()
  appointmentId?: string;
}
