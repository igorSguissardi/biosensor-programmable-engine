import { Injectable } from '@nestjs/common';
import { PostgresPrismaService } from 'src/prisma/postgres-prisma.service';
import { CreatePatientDTO } from './dto/createPatient.dto';
import { UpdatePatientDTO } from './dto/updatePatient.dto';

@Injectable()
export class PatientsService {
    constructor(private readonly prisma: PostgresPrismaService) {}

    async createPatient(dto: CreatePatientDTO) {
        console.log(dto)
        const patient = await this.prisma.patient.create({
            data: dto
        });
        return patient;
    }

    async listAllPatients(search?: string) {
        if (!search || !search.trim()) {
            return this.prisma.patient.findMany();
        }

        return this.prisma.patient.findMany({
            where: {
            OR: [
                { fullName: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search, mode: 'insensitive' } },
            ],
            },
        });
    }

    async getPatientById(id: string) {
        const patient = await this.prisma.patient.findUnique({ where: { id } });
        return patient;
    }

    async updatePatient(id: string, dto: UpdatePatientDTO) {
        const patient = await this.prisma.patient.update({
            where: { id },
            data: dto,
        });
        return patient;
    }

    async deletePatient(id: string) {
        const patient = await this.prisma.patient.delete({
            where: { id },
        });
        return patient;
    }

}