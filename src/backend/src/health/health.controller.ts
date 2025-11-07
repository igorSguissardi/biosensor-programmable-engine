import { Controller, Get, Logger } from '@nestjs/common';
import {
  HealthCheckService,
  HealthCheck,
  MemoryHealthIndicator,
  PrismaHealthIndicator,
} from '@nestjs/terminus';

import { PostgresPrismaService } from '../prisma/postgres-prisma.service';
import { MongoPrismaService } from '../prisma/mongo-prisma.service';

@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(
    private health: HealthCheckService,
    private prismaIndicator: PrismaHealthIndicator,
    private memory: MemoryHealthIndicator,
    private postgresService: PostgresPrismaService,
    private mongoService: MongoPrismaService,
  ) {}

  @Get('live') // Nova rota: /health/live
  @HealthCheck()
  async checkLiveness() {
    this.logger.log('Iniciando health check de "Vida" (Liveness)...');
    try {
      const result = await this.health.check([
        // Isso prova que o app está processando código e não está travado.
        // O valor é alto (1.5GB) de propósito. Ele só falhará se
        // o app tiver um vazamento de memória catastrófico.
        () => this.memory.checkHeap('liveness_heap', 1.5 * 1024 * 1024 * 1024),
      ]);

      this.logger.log('Check de "Vida" (Liveness) concluído com SUCESSO.');
      return result;
    } catch (error) {
      this.logger.error('Check de "Vida" (Liveness) FALHOU.', error);

      throw error;
    }
  }

  @Get('ready') // Nova rota: /health/ready
  @HealthCheck()
  async checkReadiness() {
    this.logger.log('Iniciando health check de "Prontidão" (Readiness)...');

    try {
      // 4. 'await' para esperar o resultado
      const result = await this.health.check([
        // 1. Verificação do PostgreSQL
        () =>
          this.prismaIndicator.pingCheck(
            'postgres-database',
            this.postgresService as any,
          ),

        // 2. Verificação do MongoDB
        () =>
          this.prismaIndicator.pingCheck(
            'mongo-database',
            this.mongoService as any,
          ),

        // 3. Verificação de Memória (Heap)
        () => this.memory.checkHeap('memory_heap', 150 * 1024 * 1024),

        // 4. Verificação de Memória (RSS)
        () => this.memory.checkRSS('memory_rss', 300 * 1024 * 1024),
      ]);

      // 5. Log de sucesso
      this.logger.log(
        'Check de "Prontidão" (Readiness) concluído com SUCESSO.',
      );
      return result;
    } catch (error) {
      // 6. Log de falha
      this.logger.error('Check de "Prontidão" (Readiness) FALHOU.', error);

      throw error;
    }
  }
}
