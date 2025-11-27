import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateMinigameDto {
  @ApiProperty({
    description: 'Nome do minigame apresentado ao paciente',
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    description: 'Descrição ou objetivo do minigame',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Permite ativar/desativar o minigame',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
