import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateObservationDto {
  @ApiProperty({ description: 'Observation text', minLength: 1 })
  @IsString()
  @MinLength(1)
  text: string;
}
