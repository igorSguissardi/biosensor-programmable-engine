import { Injectable, NotFoundException } from '@nestjs/common';
import { PostgresPrismaService } from 'src/prisma/postgres-prisma.service';
import { CreatePatientDTO } from './dto/createPatient.dto';
import { UpdatePatientDTO } from './dto/updatePatient.dto';
import { SessionStatus } from '@prisma/client';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PostgresPrismaService) {}

  async createPatient(userId: string, dto: CreatePatientDTO) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    console.log(dto);

    // Converter birthDate de string para Date se necessário
    const patientData = {
      ...dto,
      birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
      createdByUserId: userId,
    };

    const patient = await this.prisma.patient.create({
      data: patientData,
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

  async getPatientSessionsSummary(userId: string, patientId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    // Buscar todas as sessões completadas do paciente
    const sessions = await this.prisma.session.findMany({
      where: {
        patientId,
        therapistId: userId,
        status: SessionStatus.COMPLETED,
      },
      include: {
        exercises: {
          include: {
            therapyPlanItem: {
              include: {
                exerciseDef: true,
              },
            },
          },
        },
      },
      orderBy: { endedAt: 'asc' },
    });

    // Agrupar dados por data para o gráfico de progresso
    const progressData = sessions.map((session) => {
      const avgForce =
        session.exercises.length > 0
          ? Math.round(
              session.exercises.reduce(
                (sum, ex) => sum + (ex.avgForcePct ?? 0),
                0,
              ) / session.exercises.length,
            )
          : 0;

      const coordination = session.successRatePct ?? 0;

      return {
        date: session.endedAt
          ? new Date(session.endedAt).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: '2-digit',
            })
          : '-',
        força: avgForce,
        coordenação: coordination,
        sessionId: session.id,
      };
    });

    // Calcular estatísticas gerais
    const totalSessions = sessions.length;
    const avgSuccessRate =
      totalSessions > 0
        ? Math.round(
            sessions.reduce((sum, s) => sum + (s.successRatePct ?? 0), 0) /
              totalSessions,
          )
        : 0;

    const totalDuration = sessions.reduce(
      (sum, s) => sum + (s.totalDurationSec ?? 0),
      0,
    );

    return {
      patientId,
      totalSessions,
      avgSuccessRate,
      totalDuration,
      progressData,
    };
  }
}
