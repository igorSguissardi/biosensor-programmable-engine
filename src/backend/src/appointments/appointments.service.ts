import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PostgresPrismaService } from 'src/prisma/postgres-prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { WeeklyQueryDto } from './dto/weekly-query.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';
import { Prisma } from '@prisma/client';

// Converte "YYYY-MM-DD" -> 00:00:00Z
function toUTCStartOfDay(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

// Soma dias em UTC
function addDays(date: Date, days: number): Date {
  const d = new Date(date.getTime());
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

// Combina data + hora (HH:mm) para um Date UTC, assumindo fuso -03:00
function combineDateAndTimeToUTC(dateStr: string, timeStr: string): Date {
  const hhmm = timeStr && /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : '00:00';
  return new Date(`${dateStr}T${hhmm}:00-03:00`);
}

// Verifica overlap entre [startA, endA) e [startB, endB)
function hasOverlap(
  startA: Date,
  durationMinA: number,
  startB: Date,
  durationMinB: number,
): boolean {
  const endA = new Date(startA.getTime() + durationMinA * 60_000);
  const endB = new Date(startB.getTime() + durationMinB * 60_000);
  return startA < endB && startB < endA;
}

// Retorna "YYYY-MM-DD" da data UTC
function dateToYMD(d: Date): string {
  return d.toISOString().substring(0, 10);
}

@Injectable()
export class AppointmentsService {
  constructor(private readonly pg: PostgresPrismaService) {}

  private async assertUser(userId: string) {
    const user = await this.pg.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  private async assertPatient(patientId: string) {
    const patient = await this.pg.patient.findUnique({
      where: { id: patientId },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  //  Cria consulta.
  async create(userId: string, dto: CreateAppointmentDto) {
    const therapist = await this.assertUser(userId);
    await this.assertPatient(dto.patientId);

    const startAt = combineDateAndTimeToUTC(dto.date, dto.startTime);
    const dayYMD = dateToYMD(startAt);
    const dayStart = toUTCStartOfDay(dayYMD);
    const dayEnd = addDays(dayStart, 1);

    // Busca consultas do mesmo dia para comparar overlap
    const sameDay = await this.pg.appointment.findMany({
      where: {
        therapistId: therapist.id,
        date: { gte: dayStart, lt: dayEnd },
      },
      select: { id: true, date: true, durationMin: true },
    });

    const clash = sameDay.some((a) =>
      hasOverlap(a.date, a.durationMin, startAt, dto.durationMin),
    );
    if (clash) {
      throw new BadRequestException(
        'Conflito de agenda: já existe consulta que colide nesse horário.',
      );
    }

    return this.pg.appointment.create({
      data: {
        patientId: dto.patientId,
        therapistId: therapist.id,
        date: startAt, // armazena data+hora
        durationMin: dto.durationMin,
        type: dto.type,
        status: 'SCHEDULED',
        notes: dto.notes ?? null,
      },
    });
  }

  /**
   * Lista a semana do "from" ([from, from+7))
   * Filtra por therapistId = userId, opcional patientId
   */
  async findWeekly(userId: string, query: WeeklyQueryDto) {
    const therapist = await this.assertUser(userId);
    const from = toUTCStartOfDay(query.from);
    const to = addDays(from, 7);

    const where: Prisma.AppointmentWhereInput = {
      therapistId: therapist.id,
      date: { gte: from, lt: to },
    };
    if (query.patientId) where.patientId = query.patientId;

    const items = await this.pg.appointment.findMany({
      where,
      orderBy: [{ date: 'asc' }],
      include: {
        patient: { select: { id: true, fullName: true } },
        session: { select: { id: true, status: true } },
      },
    });

    // Se quiser devolver também o "startTime" derivado (HH:mm):
    const mapped = items.map((it) => ({
      ...it,
      startTime: it.date.toISOString().substring(11, 16),
    }));

    return { from: query.from, days: 7, items: mapped };
  }

  async findOne(userId: string, id: string) {
    const therapist = await this.assertUser(userId);

    const appt = await this.pg.appointment.findFirst({
      where: { id, therapistId: therapist.id },
      include: {
        patient: { select: { id: true, fullName: true } },
      },
    });
    if (!appt) throw new NotFoundException('Appointment not found');

    // adiciona campo derivado "startTime" (HH:mm) se útil ao front
    return {
      ...appt,
      startTime: appt.date.toISOString().substring(11, 16),
    };
  }

  /**
   * Reagenda/edita.
   * Se alterar date/startTime/durationMin, checa overlap no mesmo dia.
   */
  async update(userId: string, id: string, dto: UpdateAppointmentDto) {
    const therapist = await this.assertUser(userId);

    const current = await this.pg.appointment.findFirst({
      where: { id, therapistId: therapist.id },
    });
    if (!current) throw new NotFoundException('Appointment not found');

    if (dto.patientId) {
      await this.assertPatient(dto.patientId);
    }

    // Calcula novo início
    const currentYMD = dateToYMD(current.date);
    const nextYMD = dto.date ?? currentYMD;
    const nextStart = combineDateAndTimeToUTC(
      nextYMD,
      dto.startTime ?? current.date.toISOString().substring(11, 16),
    );
    const nextDuration = dto.durationMin ?? current.durationMin;

    // Checa overlap (mesmo dia)
    const dayStart = toUTCStartOfDay(nextYMD);
    const dayEnd = addDays(dayStart, 1);
    const sameDay = await this.pg.appointment.findMany({
      where: {
        therapistId: therapist.id,
        date: { gte: dayStart, lt: dayEnd },
        NOT: { id }, // ignora o próprio
      },
      select: { id: true, date: true, durationMin: true },
    });

    const clash = sameDay.some((a) =>
      hasOverlap(a.date, a.durationMin, nextStart, nextDuration),
    );
    if (clash)
      throw new BadRequestException(
        'Conflito de agenda: já existe consulta que colide nesse horário.',
      );

    return this.pg.appointment.update({
      where: { id },
      data: {
        ...(dto.patientId !== undefined && { patientId: dto.patientId }),
        ...((dto.date !== undefined || dto.startTime !== undefined) && {
          date: nextStart,
        }),
        ...(dto.durationMin !== undefined && { durationMin: dto.durationMin }),
        ...(dto.type !== undefined && { type: dto.type }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
      },
    });
  }

  async findNextByPatient(userId: string, patientId: string) {
    const therapist = await this.assertUser(userId);
    await this.assertPatient(patientId);

    const now = new Date();

    const appt = await this.pg.appointment.findFirst({
      where: {
        therapistId: therapist.id,
        patientId,
        date: { gt: now },
      },
      orderBy: { date: 'asc' },
    });
    if (!appt) throw new NotFoundException('Appointment not found');

    return {
      ...appt,
      startTime: appt.date.toISOString().substring(11, 16),
    };
  }

  async updateStatus(
    userId: string,
    id: string,
    dto: UpdateAppointmentStatusDto,
  ) {
    const therapist = await this.assertUser(userId);

    const appt = await this.pg.appointment.findFirst({
      where: { id, therapistId: therapist.id },
    });
    if (!appt) throw new NotFoundException('Appointment not found');

    return this.pg.appointment.update({
      where: { id },
      data: { status: dto.status },
    });
  }

  async remove(userId: string, id: string) {
    const therapist = await this.assertUser(userId);

    const appt = await this.pg.appointment.findFirst({
      where: { id, therapistId: therapist.id },
      select: { id: true },
    });
    if (!appt) throw new NotFoundException('Appointment not found');

    await this.pg.appointment.delete({ where: { id } });
    return { ok: true };
  }

  async find(userId: string) {
    const user = await this.pg.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return this.pg.appointment.findMany({
      where: { therapistId: userId },
      include: {
        patient: { select: { id: true, fullName: true } },
      },
      orderBy: { date: 'asc' },
    });
  }
}
