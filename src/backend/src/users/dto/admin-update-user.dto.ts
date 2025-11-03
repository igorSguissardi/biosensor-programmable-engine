import { ApiPropertyOptional } from '@nestjs/swagger';

export class AdminUpdateUserDto {
  @ApiPropertyOptional({
    description: 'Papel do usuário no sistema',
    enum: ['ADMIN', 'THERAPIST'],
    example: 'THERAPIST',
  })
  role?: 'ADMIN' | 'THERAPIST';

  @ApiPropertyOptional({
    description: 'Status de ativação do usuário',
    example: true,
  })
  isActive?: boolean;
}
