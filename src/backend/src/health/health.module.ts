import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios';

// 1. Importe seu PrismaModule principal
import { PrismaModule } from '../prisma/prisma.module';

import { HealthController } from './health.controller';

@Module({
  imports: [
    TerminusModule,
    HttpModule.register({
      timeout: 5000, // Define um timeout de 5 segundos
      maxRedirects: 5,
    }),

    // 2. Adicione o PrismaModule aqui
    // Isso "expõe" seus serviços (PostgresPrismaService, MongoPrismaService)
    // para que o HealthModule possa usá-los.
    PrismaModule,
  ],
  controllers: [HealthController],
})
export class HealthModule {}
