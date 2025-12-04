import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePlanDto {
  @ApiProperty({ description: 'ID of the patient' })
  @IsString()
  patientId: string;

  @ApiProperty({ description: 'Title of the plan' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ description: 'Generated JavaScript code for TOYA exercises' })
  @IsOptional()
  @IsString()
  generatedJsCode?: string;
}
