import { IsIn } from 'class-validator';

export const ALLOWED_STATUS = ['SCHEDULED', 'PRESENT', 'ABSENT', 'PENDING'] as const;
export type AppointmentStatusType = (typeof ALLOWED_STATUS)[number];

export class UpdateAppointmentStatusDto {
  @IsIn(ALLOWED_STATUS, { message: 'status inválido (use SCHEDULED|PRESENT|ABSENT|PENDING)' })
  status: AppointmentStatusType;
}
