import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PostgresPrismaService } from 'src/prisma/postgres-prisma.service';
import { CreateMinigameDto } from './dto/create-minigame.dto';
import { CreateMinigameResultDto } from './dto/create-minigame-result.dto';
import { QueryMinigameResultsDto } from './dto/query-minigame-results.dto';

@Injectable()
export class MinigamesService {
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

  private async assertMinigame(minigameId: string) {
    const minigame = await this.prisma.minigame.findUnique({
      where: { id: minigameId },
    });
    if (!minigame) throw new NotFoundException('Minigame not found');
    return minigame;
  }

  async createMinigame(userId: string, dto: CreateMinigameDto) {
    await this.assertUser(userId);

    return this.prisma.minigame.create({
      data: {
        name: dto.name,
        description: dto.description ?? null,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async listMinigames(userId: string) {
    await this.assertUser(userId);

    return this.prisma.minigame.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async recordResult(userId: string, dto: CreateMinigameResultDto) {
    const user = await this.assertUser(userId);
    await this.assertPatient(dto.patientId);
    await this.assertMinigame(dto.minigameId);

    return this.prisma.minigameResult.create({
      data: {
        patientId: dto.patientId,
        minigameId: dto.minigameId,
        recordedByUserId: user.id,
        score: dto.score,
        maxScore: dto.maxScore ?? null,
        accuracyPct: dto.accuracyPct ?? null,
        durationSec: dto.durationSec ?? null,
        level: dto.level ?? null,
        // Prisma JSON aceita DbNull para representar null persistido
        metadata:
          dto.metadata !== undefined
            ? (dto.metadata as Prisma.InputJsonValue)
            : Prisma.DbNull,
        playedAt: dto.playedAt ? new Date(dto.playedAt) : undefined,
      },
      include: {
        patient: { select: { id: true, fullName: true } },
        minigame: { select: { id: true, name: true } },
        recordedByUser: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async getResults(userId: string, query: QueryMinigameResultsDto) {
    await this.assertUser(userId);

    if (query.patientId) {
      await this.assertPatient(query.patientId);
    }

    if (query.minigameId) {
      await this.assertMinigame(query.minigameId);
    }

    const where: Prisma.MinigameResultWhereInput = {
      ...(query.patientId ? { patientId: query.patientId } : {}),
      ...(query.minigameId ? { minigameId: query.minigameId } : {}),
    };

    if (query.from || query.to) {
      where.playedAt = {
        ...(query.from ? { gte: new Date(query.from) } : {}),
        ...(query.to ? { lte: new Date(query.to) } : {}),
      };
    }

    const page = query.page || 1;
    const pageSize = query.pageSize || 10;
    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      this.prisma.minigameResult.findMany({
        where,
        skip,
        take: Number(pageSize),
        orderBy: { playedAt: 'desc' },
        include: {
          patient: { select: { id: true, fullName: true } },
          minigame: { select: { id: true, name: true } },
          recordedByUser: { select: { id: true, name: true } },
        },
      }),
      this.prisma.minigameResult.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }
}
