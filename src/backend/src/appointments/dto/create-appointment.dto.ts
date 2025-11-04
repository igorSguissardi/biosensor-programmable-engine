import { IsDateString, IsInt, IsOptional, IsString, Matches, Min } from 'class-validator';
                                                                                                                                                                                                                                                                                                                                                                    import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAppointmentDto {
  @ApiProperty({ description: 'ID of the patient' })
  @IsString()
  patientId: string;

  @ApiProperty({ description: 'Appointment date in YYYY-MM-DD format' })
  @IsDateString()
  date: string;

  @ApiProperty({ description: 'Start time in HH:mm format' })
  @IsString()
  @Matches(/^\d{2}:\d{2}$/, { message: 'startTime deve estar no formato HH:mm' })
  startTime: string;

  @ApiProperty({ description: 'Duration in minutes', minimum: 1 })
  @IsInt()
  @Min(1)
  durationMin: number;

  @ApiProperty({ description: 'Type of appointment (e.g., "Sessão de terapia")' })
  @IsString()
  type: string;
                                                                
  @ApiPropertyOptional({ description: 'Additional notes about the appointment' })
  @IsOptional()
  @IsString()
  notes?: string;
}
