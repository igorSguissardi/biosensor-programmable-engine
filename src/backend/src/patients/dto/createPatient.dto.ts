import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePatientDTO {
    @ApiProperty({
        description: 'Nome completo do paciente',
        example: 'Maria Santos',
    })
    fullName: string

    @ApiPropertyOptional({
        description: 'Data de nascimento do paciente',
        example: '1990-05-15',
        type: Date,
    })
    birthDate?: Date

    @ApiPropertyOptional({
        description: 'CPF do paciente',
        example: '123.456.789-00',
    })
    cpf?: string

    @ApiPropertyOptional({
        description: 'Email do paciente',
        example: 'maria.santos@example.com',
    })
    email?: string

    @ApiPropertyOptional({
        description: 'Telefone do paciente',
        example: '(11) 91234-5678',
    })
    phone?: string

    @ApiPropertyOptional({
        description: 'Endereço do paciente',
        example: 'Rua das Flores, 123 - São Paulo, SP',
    })
    address?: string

    @ApiPropertyOptional({
        description: 'Ocupação profissional do paciente',
        example: 'Programador',
    })
    occupation?: string

    @ApiPropertyOptional({
        description: 'Atividades laborais do paciente',
        example: 'Trabalha sentado por longas horas no computador',
    })
    workActivities?: string

    @ApiPropertyOptional({
        description: 'Atividades diárias do paciente',
        example: 'Caminhada matinal, leitura, academia 3x por semana',
    })
    dailyActivities?: string

    @ApiPropertyOptional({
        description: 'Condições médicas pré-existentes',
        example: 'Hipertensão controlada, histórico de lesão no joelho direito',
    })
    medicalConditions?: string

    @ApiPropertyOptional({
        description: 'Observações adicionais sobre o paciente',
        example: 'Paciente apresenta sensibilidade a anti-inflamatórios',
    })
    notes?: string

    @ApiProperty({
        description: 'ID do usuário que está criando o paciente',
        example: 'uuid-do-usuario',
    })
    createdByUserId: string
}
