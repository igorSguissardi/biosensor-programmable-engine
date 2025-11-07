import { Injectable, NotFoundException } from '@nestjs/common';
import { PostgresPrismaService } from 'src/prisma/postgres-prisma.service';
import { CreatePatientDTO } from './dto/createPatient.dto';
import { UpdatePatientDTO } from './dto/updatePatient.dto';

@Injectable()
export class PatientsService {
    constructor(private readonly prisma: PostgresPrismaService) {}

    async createPatient(userId: string, dto: CreatePatientDTO) {

        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new NotFoundException('User not found');

        console.log(dto)
        
        // Converter birthDate de string para Date se necessário
        const patientData = {
            ...dto,
            birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
            createdByUserId: userId
        };
        
        const patient = await this.prisma.patient.create({
            data: patientData
        });
        return patient;
    }

    async listAllPatients(userId: string, search?: string) {

        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new NotFoundException('User not found');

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

    async getPatientById(userId: string, id: string) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new NotFoundException('User not found');

        const patient = await this.prisma.patient.findUnique({ where: { id } });
        return patient;
    }

    async updatePatient(userId: string, id: string, dto: UpdatePatientDTO) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new NotFoundException('User not found');

        // Converter birthDate de string para Date se necessário
        const patientData = {
            ...dto,
            birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
        };

        const patient = await this.prisma.patient.update({
            where: { id },
            data: patientData,
        });
        return patient;
    }

    async deletePatient(userId: string, id: string) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) throw new NotFoundException('User not found');

        const patient = await this.prisma.patient.delete({
            where: { id },
        });
        return patient;
    }

}