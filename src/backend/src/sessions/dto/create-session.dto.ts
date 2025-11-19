import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSessionDto {
  @ApiProperty({ description: 'ID of the patient' })
  @IsString()
  patientId: string;

  @ApiProperty({ description: 'ID of the therapy plan (required)' })
  @IsString()
  planId: string;

  @ApiProperty({ description: 'ID of the appointment (required)' })
  @IsString()
  appointmentId: string;
}
