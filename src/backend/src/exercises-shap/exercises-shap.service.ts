import { Injectable, NotFoundException } from '@nestjs/common';
import { PostgresPrismaService } from '../prisma/postgres-prisma.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { QueryExerciseDto } from './dto/query-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';

@Injectable()
export class ExercisesService {
  constructor(private readonly pg: PostgresPrismaService) {}

  // Cria o Exercício
  async create(userId: string, dto: CreateExerciseDto) {
    const user = await this.pg.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return this.pg.exerciseDef.create({
      data: {
        name: dto.name,
        grip: dto.grip as any,
        description: dto.description,
        defaultForcePct: dto.defaultForcePct ?? null,
        defaultDurationSec: dto.defaultDurationSec ?? null,
        defaultRepetitions: dto.defaultRepetitions ?? null,
        isActive: dto.isActive ?? true,
      },
    });
  }

  // Retorna todos os exercícios
  async findAll(userId: string, query: QueryExerciseDto) {
    const user = await this.pg.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const { search, grip, active } = query;
    const page = query.page ? parseInt(String(query.page), 10) : 1;
    const pageSize = query.pageSize ? parseInt(String(query.pageSize), 10) : 10;
    const where: any = {};

    if (typeof active === 'string') {
      where.isActive = active === 'true';
    }
    if (grip) {
      where.grip = grip;
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await this.pg.$transaction([
      this.pg.exerciseDef.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.pg.exerciseDef.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  // Busca apenas um exercício
  async findOne(userId:string, id: string) {
    const user = await this.pg.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const found = await this.pg.exerciseDef.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Exercise not found');
    return found;
  }

  async update(userId: string, id: string, dto: UpdateExerciseDto) {
    const user = await this.pg.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    await this.findOne(userId, id);
    return this.pg.exerciseDef.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.grip !== undefined && { grip: dto.grip as any }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.defaultForcePct !== undefined && { defaultForcePct: dto.defaultForcePct }),
        ...(dto.defaultDurationSec !== undefined && { defaultDurationSec: dto.defaultDurationSec }),
        ...(dto.defaultRepetitions !== undefined && { defaultRepetitions: dto.defaultRepetitions }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
  }

  // Remove exercício
  async remove(userId: string, id: string) {
    const user = await this.pg.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    await this.findOne(userId, id);
    return this.pg.exerciseDef.update({
      where: { id },
      data: { isActive: false },
    });
  }

  // Restaura um exercício

  async restore(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.pg.exerciseDef.update({
      where: { id },
      data: { isActive: true },
    });
  }
}
