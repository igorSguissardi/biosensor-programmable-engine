import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
// ajuste o caminho conforme o seu output do Prisma Mongo:
import { PrismaClient } from '../../node_modules/.prisma-mongo';

@Injectable()
export class MongoPrismaService extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
