import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HttpModule } from '@nestjs/axios';

import { PrismaModule } from '../prisma/prisma.module';

import { HealthController } from './health.controller';

@Module({
  imports: [
    TerminusModule,
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),

    PrismaModule,
  ],
  controllers: [HealthController],
})
export class HealthModule {}
