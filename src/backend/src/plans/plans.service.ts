import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PostgresPrismaService } from 'src/prisma/postgres-prisma.service';
import { Prisma } from '@prisma/client';
import { CreatePlanDto } from './dto/create-plan.dto';
import { QueryPlanDto } from './dto/query-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { CreatePlanItemDto } from './dto/create-plan-item.dto';
import { UpdatePlanItemDto } from './dto/update-plan-item.dto';

@Injectable()
export class PlansService {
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

  private async assertPlanOwnedByTherapist(
    planId: string,
    therapistId: string,
  ) {
    const plan = await this.pg.therapyPlan.findFirst({
      where: { id: planId, therapistId },
    });
    if (!plan) throw new NotFoundException('Therapy plan not found');
    return plan;
  }

  async create(userId: string, dto: CreatePlanDto) {
    const therapist = await this.assertUser(userId);
    await this.assertPatient(dto.patientId);

    try {
      await this.pg.therapyPlan.update({
        where: {
          one_active_plan_per_patient_per_therapist: {
            therapistId: therapist.id,
            patientId: dto.patientId,
            isActive: true,
          },
        },
        data: { isActive: false },
      });
    } catch (error: any) {
      // verifica se é erro de "not found" (nenhum plano ativo para desativar)
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        // nenhum plano ativo encontrado, ignora
      } else {
        throw error;
      }
    }

    return this.pg.therapyPlan.create({
      data: {
        patientId: dto.patientId,
        therapistId: therapist.id,
        title: dto.title,
        generatedJsCode: dto.generatedJsCode,
        isActive: true,
      },
    });
  }

  async createWithItems(
    userId: string,
    dto: CreatePlanDto & { items: CreatePlanItemDto[] },
  ) {
    const therapist = await this.assertUser(userId);
    await this.assertPatient(dto.patientId);

    // Busca plano ativo existente e deleta seus itens primeiro
    const existingPlan = await this.pg.therapyPlan.findUnique({
      where: {
        one_active_plan_per_patient_per_therapist: {
          therapistId: therapist.id,
          patientId: dto.patientId,
          isActive: true,
        },
      },
      select: { id: true, items: { select: { id: true } } },
    });

    if (existingPlan) {
      const itemIds = existingPlan.items.map((i) => i.id);

      // Deleta registros que referenciam os itens (ajuste o nome do modelo conforme seu schema)
      await this.pg.sessionExercise.deleteMany({
        where: { therapyPlanItemId: { in: itemIds } },
      });

      // Deleta itens primeiro, depois o plano
      await this.pg.therapyPlanItem.deleteMany({
        where: { planId: existingPlan.id },
      });
      await this.pg.therapyPlan.delete({
        where: { id: existingPlan.id },
      });
    }

    return this.pg.$transaction(async (tx) => {
      const plan = await tx.therapyPlan.create({
        data: {
          patientId: dto.patientId,
          therapistId: therapist.id,
          title: dto.title,
          generatedJsCode: dto.generatedJsCode,
          isActive: true,
        },
      });

      const itemsData = dto.items.map((item) => ({
        planId: plan.id,
        order: item.order,
        exerciseDefId: item.exerciseDefId,
        targetForcePct: item.targetForcePercent,
        durationSec: item.durationSec,
        repetitions: item.repetitions,
        notes: item.notes ?? null,
      }));

      await tx.therapyPlanItem.createMany({ data: itemsData });

      return plan;
    });
  }

  async findAll(userId: string, query: QueryPlanDto) {
    const therapist = await this.assertUser(userId);
    const { patientId, active, page = 1, pageSize = 10 } = query;
    const skip = (Number(page) - 1) * Number(pageSize);
    const take = Number(pageSize);

    const where: Prisma.TherapyPlanWhereInput = { therapistId: therapist.id };
    if (patientId) where.patientId = patientId;
    if (typeof active === 'string') where.isActive = active === 'true';
    if (typeof active === 'string') where.isActive = active === 'true';

    const [items, total] = await this.pg.$transaction([
      this.pg.therapyPlan.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take,
        include: {
          patient: { select: { id: true, fullName: true } },
          items: {
            orderBy: { order: 'asc' },
            include: {
              exerciseDef: { select: { id: true, name: true, grip: true } },
            },
          },
        },
      }),
      this.pg.therapyPlan.count({ where }),
    ]);

    return {
      items,
      total,
      page: Number(page),
      pageSize: take,
      totalPages: Math.ceil(total / take),
    };
  }

  async findOne(userId: string, id: string) {
    const therapist = await this.assertUser(userId);

    const plan = await this.pg.therapyPlan.findUnique({
      where: { id, therapistId: therapist.id },
      include: {
        patient: { select: { id: true, fullName: true } },
        items: {
          orderBy: { order: 'asc' },
          include: {
            exerciseDef: { select: { id: true, name: true, grip: true } },
          },
        },
      },
    });

    if (!plan) throw new NotFoundException('Therapy plan not found');
    return plan;
  }

  async findCurrentActive(userId: string, patientId: string) {
    const therapist = await this.assertUser(userId);
    await this.assertPatient(patientId);

    const plan = await this.pg.therapyPlan.findUnique({
      where: {
        one_active_plan_per_patient_per_therapist: {
          therapistId: therapist.id,
          patientId,
          isActive: true,
        },
      },
      include: {
        patient: { select: { id: true, fullName: true } },
        items: {
          orderBy: { order: 'asc' },
          include: {
            exerciseDef: { select: { id: true, name: true, grip: true } },
          },
        },
      },
    });

    if (!plan) throw new NotFoundException('Active therapy plan not found');
    return plan;
  }

  async update(userId: string, id: string, dto: UpdatePlanDto) {
    const therapist = await this.assertUser(userId);
    await this.assertPlanOwnedByTherapist(id, therapist.id);

    // somente campos permitidos (title, isActive)
    return this.pg.therapyPlan.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
  }

  async createItem(userId: string, planId: string, dto: CreatePlanItemDto) {
    const therapist = await this.assertUser(userId);
    await this.assertPlanOwnedByTherapist(planId, therapist.id);

    return this.pg.therapyPlanItem.create({
      data: {
        planId,
        order: dto.order,
        exerciseDefId: dto.exerciseDefId,
        targetForcePct: dto.targetForcePercent,
        durationSec: dto.durationSec,
        repetitions: dto.repetitions,
        notes: dto.notes ?? null,
      },
      include: {
        exerciseDef: { select: { id: true, name: true, grip: true } },
      },
    });
  }

  async createItems(userId: string, planId: string, dtos: CreatePlanItemDto[]) {
    const therapist = await this.assertUser(userId);
    await this.assertPlanOwnedByTherapist(planId, therapist.id);

    const createdItems = await this.pg.therapyPlanItem.createMany({
      data: dtos.map((dto) => ({
        planId,
        order: dto.order,
        exerciseDefId: dto.exerciseDefId,
        targetForcePct: dto.targetForcePercent,
        durationSec: dto.durationSec,
        repetitions: dto.repetitions,
        notes: dto.notes ?? null,
      })),
    });
    return createdItems;
  }

  async updateItem(
    userId: string,
    planId: string,
    itemId: string,
    dto: UpdatePlanItemDto,
  ) {
    const therapist = await this.assertUser(userId);
    await this.assertPlanOwnedByTherapist(planId, therapist.id);

    const item = await this.pg.therapyPlanItem.findFirst({
      where: { id: itemId, planId },
    });
    if (!item) throw new NotFoundException('Therapy plan item not found');

    // se trocar exercício, valida
    if (dto.exerciseDefId) {
      const ex = await this.pg.exerciseDef.findUnique({
        where: { id: dto.exerciseDefId },
      });
      if (!ex || !ex.isActive) {
        throw new BadRequestException('ExerciseDef inválido ou inativo');
      }
    }

    // se trocar "order", checa duplicidade
    if (dto.order && dto.order !== item.order) {
      const duplicateOrder = await this.pg.therapyPlanItem.findFirst({
        where: { planId, order: dto.order, NOT: { id: itemId } },
        select: { id: true },
      });
      if (duplicateOrder) {
        throw new BadRequestException(
          'Já existe um item com esse order no plano.',
        );
      }
    }

    return this.pg.therapyPlanItem.update({
      where: { id: itemId },
      data: {
        ...(dto.order !== undefined && { order: dto.order }),
        ...(dto.exerciseDefId !== undefined && {
          exerciseDefId: dto.exerciseDefId,
        }),
        ...(dto.targetForcePercent !== undefined && {
          targetForcePct: dto.targetForcePercent,
        }),
        ...(dto.durationSec !== undefined && { durationSec: dto.durationSec }),
        ...(dto.repetitions !== undefined && { repetitions: dto.repetitions }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
      },
      include: {
        exerciseDef: { select: { id: true, name: true, grip: true } },
      },
    });
  }

  async removeItem(userId: string, planId: string, itemId: string) {
    const therapist = await this.assertUser(userId);
    await this.assertPlanOwnedByTherapist(planId, therapist.id);

    const item = await this.pg.therapyPlanItem.findFirst({
      where: { id: itemId, planId },
      select: { id: true },
    });
    if (!item) throw new NotFoundException('Therapy plan item not found');

    await this.pg.therapyPlanItem.delete({ where: { id: itemId } });
    return { ok: true };
  }
}
