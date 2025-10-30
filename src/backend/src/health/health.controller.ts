import { Controller, Get } from '@nestjs/common';
import { Transport } from '@nestjs/microservices';
import {
  HealthCheckService,
  HealthCheck,
  MicroserviceHealthIndicator,
  PrismaHealthIndicator, // 1. Indicador para o Prisma (PostgreSQL)
} from '@nestjs/terminus';

import { PostgresPrismaService } from '../prisma/postgres-prisma.service';
import { MongoPrismaService } from '../prisma/mongo-prisma.service';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private prismaIndicator: PrismaHealthIndicator,
    private microserviceIndicator: MicroserviceHealthIndicator,

    // 2. Injete seus DOIS serviços Prisma
    private postgresService: PostgresPrismaService,
    private mongoService: MongoPrismaService,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      // Verificação 1: PostgreSQL via Prisma
      () =>
        this.prismaIndicator.pingCheck(
          'postgres-database', // Chave da verificação
          this.postgresService as any,// O serviço a ser testado
        ),

      // Verificação 2: MongoDB via Prisma
      () =>
        this.prismaIndicator.pingCheck(
          'mongo-database', // Chave da verificação
          this.mongoService as any,// O serviço a ser testado
        ),

      // Verificação 3: Redis (conforme documento)
      () =>
        this.microserviceIndicator.pingCheck('redis-cache', {
          transport: Transport.REDIS,
          options: {
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT, 10) || 6379,
          },
      }),
    ]);
  }
}