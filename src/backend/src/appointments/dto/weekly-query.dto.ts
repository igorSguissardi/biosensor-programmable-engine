import { IsDateString, IsOptional, IsString } from 'class-validator';

export class WeeklyQueryDto {
  @IsDateString()
  from: string;

  // opcional: filtrar por patientId
  @IsOptional()
  @IsString()
  patientId?: string;
}
