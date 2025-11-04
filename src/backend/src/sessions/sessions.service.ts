import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PostgresPrismaService } from 'src/prisma/postgres-prisma.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { QuerySessionsDto } from './dto/query-sessions.dto';

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PostgresPrismaService) {}

  private async assertUser(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  private async assertPatient(patientId: string) {
    const patient = await this.prisma.patient.findUnique({ where: { id: patientId } });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  async create(userId: string, dto: CreateSessionDto) {
    const therapist = await this.assertUser(userId);
    await this.assertPatient(dto.patientId);

    if (dto.planId) {
      const plan = await this.prisma.therapyPlan.findFirst({
        where: { id: dto.planId, therapistId: therapist.id },
      });
      if (!plan) throw new NotFoundException('Therapy plan not found');
    }

    if (dto.appointmentId) {
      const appointment = await this.prisma.appointment.findFirst({
        where: { id: dto.appointmentId, therapistId: therapist.id },
      });
      if (!appointment) throw new NotFoundException('Appointment not found');

      const existingSession = await this.prisma.session.findFirst({
        where: { appointmentId: dto.appointmentId },
      });
      if (existingSession) {
        throw new BadRequestException('Appointment already has a session');
      }
    }

    return this.prisma.session.create({
      data: {
        patientId: dto.patientId,
        therapistId: therapist.id,
        planId: dto.planId ?? null,
        appointmentId: dto.appointmentId ?? null,
        status: 'CREATED',
      },
      include: {
        patient: { select: { id: true, fullName: true } },
        plan: { select: { id: true, title: true } },
        appointment: { select: { id: true, date: true, type: true } },
      },
    });
  }

  async findAll(userId: string, query: QuerySessionsDto) {
    const therapist = await this.assertUser(userId);

    const page = query.page || 1;
    const pageSize = query.pageSize || 10;
    const skip = (page - 1) * pageSize;

    const where = { therapistId: therapist.id };

    const [items, total] = await Promise.all([
      this.prisma.session.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          patient: { select: { id: true, fullName: true } },
          plan: { select: { id: true, title: true } },
          appointment: { select: { id: true, date: true, type: true } },
        },
      }),
      this.prisma.session.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(userId: string, id: string) {
    const therapist = await this.assertUser(userId);

    const session = await this.prisma.session.findFirst({
      where: { id, therapistId: therapist.id },
      include: {
        patient: { select: { id: true, fullName: true } },
        plan: { select: { id: true, title: true } },
        appointment: { select: { id: true, date: true, type: true } },
        exercises: {
          include: {
            exerciseDef: { select: { id: true, name: true } },
          },
        },
        observations: true,
      },
    });

    if (!session) throw new NotFoundException('Session not found');

    return session;
  }

  async update(userId: string, id: string, dto: UpdateSessionDto) {
    const therapist = await this.assertUser(userId);

    const current = await this.prisma.session.findFirst({
      where: { id, therapistId: therapist.id },
    });
    if (!current) throw new NotFoundException('Session not found');

    if (dto.patientId) {
      await this.assertPatient(dto.patientId);
    }

    if (dto.planId) {
      const plan = await this.prisma.therapyPlan.findFirst({
        where: { id: dto.planId, therapistId: therapist.id },
      });
      if (!plan) throw new NotFoundException('Therapy plan not found');
    }

    if (dto.appointmentId) {
      const appointment = await this.prisma.appointment.findFirst({
        where: { id: dto.appointmentId, therapistId: therapist.id },
      });
      if (!appointment) throw new NotFoundException('Appointment not found');

      const existingSession = await this.prisma.session.findFirst({
        where: { appointmentId: dto.appointmentId, NOT: { id } },
      });
      if (existingSession) {
        throw new BadRequestException('Appointment already has a session');
      }
    }

    return this.prisma.session.update({
      where: { id },
      data: {
        ...(dto.patientId !== undefined && { patientId: dto.patientId }),
        ...(dto.planId !== undefined && { planId: dto.planId }),
        ...(dto.appointmentId !== undefined && { appointmentId: dto.appointmentId }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.startedAt !== undefined && { startedAt: new Date(dto.startedAt) }),
        ...(dto.endedAt !== undefined && { endedAt: new Date(dto.endedAt) }),
        ...(dto.successRatePct !== undefined && { successRatePct: dto.successRatePct }),
        ...(dto.totalDurationSec !== undefined && { totalDurationSec: dto.totalDurationSec }),
      },
      include: {
        patient: { select: { id: true, fullName: true } },
        plan: { select: { id: true, title: true } },
        appointment: { select: { id: true, date: true, type: true } },
      },
    });
  }

  async remove(userId: string, id: string) {
    const therapist = await this.assertUser(userId);

    const session = await this.prisma.session.findFirst({
      where: { id, therapistId: therapist.id },
    });
    if (!session) throw new NotFoundException('Session not found');

    if (session.status !== 'CREATED') {
      throw new BadRequestException('Cannot delete session that has already started');
    }

    await this.prisma.session.delete({ where: { id } });
    return { ok: true };
  }
}
