import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
// ajuste o caminho conforme o seu output do Prisma Postgres:
import { PrismaClient } from '../../node_modules/.prisma-postgres';

@Injectable()
export class PostgresPrismaService extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
