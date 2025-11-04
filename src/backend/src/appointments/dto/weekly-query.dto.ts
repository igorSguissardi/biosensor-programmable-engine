import { IsDateString, IsOptional, IsString } from 'class-validator';
                                                                                                                                                                                                                                                                                                        import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class WeeklyQueryDto {
  @ApiProperty({ 
    description: 'Start date for weekly view in YYYY-MM-DD format',
    example: '2025-11-03'
  })
  @IsDateString()                                                                               
  from: string;

  @ApiPropertyOptional({ 
    description: 'Filter appointments by patient ID',
  })
  @IsOptional()
  @IsString()
  patientId?: string;
}                                                                                                 
