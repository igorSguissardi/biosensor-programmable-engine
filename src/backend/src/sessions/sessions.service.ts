import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PostgresPrismaService } from 'src/prisma/postgres-prisma.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { QuerySessionsDto } from './dto/query-sessions.dto';

import { CreateSessionExerciseDto } from './dto/create-session-exercise.dto';
import { UpdateSessionExerciseDto } from './dto/update-session-exercise.dto';
import { CreateTelemetryDto } from './dto/create-telemetry.dto';
import { CreateObservationDto } from './dto/create-observation.dto';

import { SessionStatus } from '@prisma/client';

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PostgresPrismaService) {}

  private async assertUser(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  private async assertPatient(patientId: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id: patientId },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  private async assertSession(sessionId: string, therapistId: string) {
    const session = await this.prisma.session.findFirst({
      where: { id: sessionId, therapistId },
    });
    if (!session) throw new NotFoundException('Session not found');
    return session;
  }

  async create(userId: string, dto: CreateSessionDto) {
    const therapist = await this.assertUser(userId);
    await this.assertPatient(dto.patientId);

    // Validação: appointmentId e planId são obrigatórios
    if (!dto.appointmentId) {
      throw new BadRequestException(
        'Appointment is required to create a session',
      );
    }

    if (!dto.planId) {
      throw new BadRequestException(
        'Therapy plan is required to create a session',
      );
    }

    // Validar plano
    const plan = await this.prisma.therapyPlan.findFirst({
      where: { id: dto.planId, therapistId: therapist.id, isActive: true },
    });
    if (!plan) {
      throw new NotFoundException('Active therapy plan not found');
    }

    // Validar appointment
    const appointment = await this.prisma.appointment.findFirst({
      where: { id: dto.appointmentId, therapistId: therapist.id },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');

    // Verificar se já existe sessão para este appointment
    const existingSession = await this.prisma.session.findFirst({
      where: { appointmentId: dto.appointmentId },
    });
    if (existingSession) {
      throw new BadRequestException(
        'This appointment already has a session. Please create a new appointment to start another session.',
      );
    }

    return this.prisma.session.create({
      data: {
        patientId: dto.patientId,
        therapistId: therapist.id,
        planId: dto.planId ?? null,
        appointmentId: dto.appointmentId ?? null,
        status: SessionStatus.CREATED,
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
        take: Number(pageSize),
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
            therapyPlanItem: {
              include: {
                exerciseDef: true, // Incluir ExerciseDef para o frontend usar
              },
            },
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

    return this.prisma.session.update({
      where: { id },
      data: {
        ...(dto.patientId !== undefined && { patientId: dto.patientId }),
        ...(dto.planId !== undefined && { planId: dto.planId }),
        ...(dto.appointmentId !== undefined && {
          appointmentId: dto.appointmentId,
        }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.startedAt !== undefined && {
          startedAt: new Date(dto.startedAt),
        }),
        ...(dto.endedAt !== undefined && { endedAt: new Date(dto.endedAt) }),
        ...(dto.successRatePct !== undefined && {
          successRatePct: dto.successRatePct,
        }),
        ...(dto.totalDurationSec !== undefined && {
          totalDurationSec: dto.totalDurationSec,
        }),
      },
    });
  }

  async remove(userId: string, id: string) {
    const therapist = await this.assertUser(userId);
    const session = await this.assertSession(id, therapist.id);

    if (session.status !== SessionStatus.CREATED) {
      throw new BadRequestException(
        'Cannot delete session that has already started',
      );
    }

    await this.prisma.session.delete({ where: { id } });
    return { ok: true };
  }

  async start(userId: string, sessionId: string) {
    const therapist = await this.assertUser(userId);
    const session = await this.assertSession(sessionId, therapist.id);

    if (session.status !== SessionStatus.CREATED) {
      throw new BadRequestException('Session cannot be started');
    }

    const now = new Date();
    console.log('Starting session at:', now);
    return this.prisma.session.update({
      where: { id: sessionId },
      data: {
        status: SessionStatus.RUNNING,
        startedAt: now,
      },
    });
  }

  async nextExercise(userId: string, sessionId: string) {
    const therapist = await this.assertUser(userId);
    const session = await this.assertSession(sessionId, therapist.id);

    if (session.status !== SessionStatus.RUNNING) {
      throw new BadRequestException('Session must be running');
    }

    const exercises = await this.prisma.sessionExercise.findMany({
      where: { sessionId },
      orderBy: { order: 'asc' },
      include: {
        therapyPlanItem: true,
      },
    });

    const nextExercise = exercises.find(
      (ex) => ex.repetitionsDone < ex.repetitionsPlanned,
    );

    if (!nextExercise) {
      return {
        hasNext: false,
        message: 'All exercises completed',
        nextExercise: null,
      };
    }

    return {
      hasNext: true,
      message: 'Next exercise ready',
      nextExercise,
    };
  }

  async createExercise(
    userId: string,
    sessionId: string,
    dto: CreateSessionExerciseDto,
  ) {
    const therapist = await this.assertUser(userId);
    const session = await this.assertSession(sessionId, therapist.id);

    // Buscar o TherapyPlanItem correspondente ao exerciseDefId no plano da sessão
    if (!session.planId) {
      throw new BadRequestException('Session must have a plan to add exercises');
    }

    const therapyPlanItem = await this.prisma.therapyPlanItem.findFirst({
      where: {
        planId: session.planId,
        exerciseDefId: dto.exerciseDefId,
      },
    });

    if (!therapyPlanItem) {
      throw new NotFoundException(
        `Exercise ${dto.exerciseDefId} not found in therapy plan ${session.planId}`,
      );
    }

    return this.prisma.sessionExercise.create({
      data: {
        sessionId,
        theraphyPlanItemId: therapyPlanItem.id,
        order: dto.order,
        targetForcePct: dto.targetForcePct,
        durationSec: dto.durationSec,
        repetitionsPlanned: dto.repetitionsPlanned,
      },
      include: {
        therapyPlanItem: true,
      },
    });
  }

  async updateExercise(
    userId: string,
    sessionId: string,
    exerciseId: string,
    dto: UpdateSessionExerciseDto,
  ) {
    const therapist = await this.assertUser(userId);
    await this.assertSession(sessionId, therapist.id);

    const exercise = await this.prisma.sessionExercise.findFirst({
      where: { id: exerciseId, sessionId },
    });
    if (!exercise) {
      throw new NotFoundException(
        `Exercise not found in this session: ${exerciseId}`,
      );
    }

    return this.prisma.sessionExercise.update({
      where: { id: exerciseId },
      data: dto,
    });
  }

  async createTelemetry(
    userId: string,
    sessionId: string,
    dto: CreateTelemetryDto,
  ) {
    const therapist = await this.assertUser(userId);
    await this.assertSession(sessionId, therapist.id);

    // Prisma client bundle in the container misses the SessionReading delegate,
    // so we temporarily cast to access the runtime API without blocking builds.
    const prismaAny = this.prisma as unknown as {
      sessionReading: {
        createMany: typeof this.prisma.sessionExercise.createMany;
      };
    };

    await prismaAny.sessionReading.createMany({
      data: dto.readings.map((r) => ({
        sessionId,
        timestamp: new Date(r.timestamp),
        sensorId: r.sensorId ?? null,
        payload: r.payload,
      })),
    });

    return { success: true };
  }

  async complete(userId: string, sessionId: string) {
    const therapist = await this.assertUser(userId);
    const session = await this.assertSession(sessionId, therapist.id);

    if (session.status !== SessionStatus.RUNNING) {
      throw new BadRequestException('Only running sessions can be completed');
    }

    const endedAt = new Date();
    const totalDurationSec = Math.floor(
      (endedAt.getTime() - new Date(session.startedAt!).getTime()) / 1000,
    );

    const exercises = await this.prisma.sessionExercise.findMany({
      where: { sessionId },
    });

    const successRatePct =
      exercises.length > 0
        ? Math.round(
            exercises.reduce((sum, ex) => sum + (ex.successRatePct ?? 0), 0) /
              exercises.length,
          )
        : 0;

    return this.prisma.session.update({
      where: { id: sessionId },
      data: {
        status: SessionStatus.COMPLETED,
        endedAt,
        totalDurationSec,
        successRatePct,
      },
    });
  }

  async cancel(userId: string, sessionId: string) {
    const therapist = await this.assertUser(userId);
    await this.assertSession(sessionId, therapist.id);

    return this.prisma.session.update({
      where: { id: sessionId },
      data: {
        status: SessionStatus.CANCELLED,
        endedAt: new Date(),
      },
    });
  }

  async createObservation(
    userId: string,
    sessionId: string,
    dto: CreateObservationDto,
  ) {
    const therapist = await this.assertUser(userId);
    await this.assertSession(sessionId, therapist.id);

    return this.prisma.sessionObservation.create({
      data: {
        sessionId,
        authorId: therapist.id,
        text: dto.text,
      },
    });
  }

  async getSummary(userId: string, sessionId: string) {
    const therapist = await this.assertUser(userId);
    await this.assertSession(sessionId, therapist.id);

    return this.prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        patient: true,
        therapist: true,
        exercises: {
          orderBy: { order: 'asc' },
          include: { therapyPlanItem: true },
        },
        observations: true,
      },
    });
  }
}
