export class CreatePatientDTO {
    fullName: string
    birthDate?: Date
    cpf?: string
    email?: string
    phone?: string
    address?: string
    occupation?: string
    workActivities?: string
    dailyActivities?: string
    medicalConditions?: string
    notes?: string
    createdByUserId: string
}
