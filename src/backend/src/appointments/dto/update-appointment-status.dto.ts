import { IsIn } from 'class-validator';
                                                                    import { ApiProperty } from '@nestjs/swagger';

export const ALLOWED_STATUS = ['SCHEDULED', 'PRESENT', 'ABSENT', 'PENDING'] as const;
export type AppointmentStatusType = (typeof ALLOWED_STATUS)[number];

export class UpdateAppointmentStatusDto {
  @ApiProperty({ 
    description: 'Appointment status',
    enum: ALLOWED_STATUS,
    example: 'SCHEDULED'
  })
  @IsIn(ALLOWED_STATUS, { message: 'status inválido (use SCHEDULED|PRESENT|ABSENT|PENDING)' })
  status: AppointmentStatusType;
}
