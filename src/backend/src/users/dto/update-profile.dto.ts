import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({
    description: 'Telefone do usuário',
    example: '(11) 98765-4321',
  })
  phone?: string;

  @ApiPropertyOptional({
    description: 'Especialidade do terapeuta',
    example: 'Fisioterapia Ortopédica',
  })
  specialty?: string;

  @ApiPropertyOptional({
    description: 'Número de registro profissional',
    example: 'CREFITO-123456',
  })
  registryNumber?: string;

  @ApiPropertyOptional({
    description: 'URL do avatar do usuário',
    example: 'https://example.com/avatar.jpg',
  })
  avatarUrl?: string;
}
