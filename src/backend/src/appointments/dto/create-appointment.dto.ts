import { IsDateString, IsInt, IsOptional, IsString, Matches, Min } from 'class-validator';

export class CreateAppointmentDto {
  @IsString()
  patientId: string;

  // YYYY-MM-DD (data "do dia" da consulta)
  @IsDateString()
  date: string;

  // HH:mm (horário de início)
  @IsString()
  @Matches(/^\d{2}:\d{2}$/, { message: 'startTime deve estar no formato HH:mm' })
  startTime: string;

  @IsInt()
  @Min(1)
  durationMin: number;

  @IsString()
  type: string; // ex: "Sessão de terapia"

  @IsOptional()
  @IsString()
  notes?: string;
}
