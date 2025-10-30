import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios';
import { ClientsModule, Transport } from '@nestjs/microservices';

// 1. Importe seu PrismaModule principal
import { PrismaModule } from '../prisma/prisma.module';

import { HealthController } from './health.controller';

@Module({
  imports: [
    TerminusModule,
    HttpModule,

    // 2. Adicione o PrismaModule aqui
    // Isso "expõe" seus serviços (PostgresPrismaService, MongoPrismaService)
    // para que o HealthModule possa usá-los.
    PrismaModule,

    // 3. Configuração do Redis (igual à anterior)
    ClientsModule.register([
      {
        name: 'REDIS_HEALTH_CLIENT', // Nome de registro (apenas para o Terminus)
        transport: Transport.REDIS,
        options: {
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT, 10) || 6379,
        },
      },
    ]),
  ],
  controllers: [HealthController],
})
export class HealthModule {}