import { Controller, Get, Logger } from '@nestjs/common';
import {
  HealthCheckService,
  HealthCheck,
  HttpHealthIndicator, // 1. Vamos usar para o 'live'
  MemoryHealthIndicator, // 2. Adicionado para memória
  DiskHealthIndicator,
  PrismaHealthIndicator, // 1. Indicador para o Prisma (PostgreSQL)
} from '@nestjs/terminus';

import { PostgresPrismaService } from '../prisma/postgres-prisma.service';
import { MongoPrismaService } from '../prisma/mongo-prisma.service';

@Controller('health')
export class HealthController {
  // Logger que você já adicionou, perfeito!
  private readonly logger = new Logger(HealthController.name);

  constructor(
    private health: HealthCheckService,
    private prismaIndicator: PrismaHealthIndicator,
    private http: HttpHealthIndicator,
    private memory: MemoryHealthIndicator,
    private disk: DiskHealthIndicator,
    private postgresService: PostgresPrismaService,
    private mongoService: MongoPrismaService,
  ) {}

  /**
   * LIVENESS PROBE
   * ...
   */
  @Get('live') // Nova rota: /health/live
  @HealthCheck()
  async checkLiveness() {
    // 1. Método agora é 'async'
    this.logger.log('Iniciando health check de "Vida" (Liveness)...');
    try {
      // 2. 'await' para esperar o resultado
      const result = await this.health.check([
        () => this.http.pingCheck('nestjs-docs', 'https://docs.nestjs.com'),
      ]);

      this.logger.log('Check de "Vida" (Liveness) concluído com SUCESSO.');
      return result;
    } catch (error) {
      this.logger.error('Check de "Vida" (Liveness) FALHOU.', error);
      // 3. Re-jogar o erro é CRUCIAL
      throw error;
    }
  }

  /**
   * READINESS PROBE
   * ...
   */
  @Get('ready') // Nova rota: /health/ready
  @HealthCheck()
  // 1. Método agora é 'async'
  async checkReadiness() {
    // 2. Adicionado log de início
    this.logger.log('Iniciando health check de "Prontidão" (Readiness)...');

    // 3. Adicionado bloco try...catch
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

        // 5. Verificação de Espaço em Disco
        () =>
          this.disk.checkStorage('disk_storage', {
            thresholdPercent: 0.9,
            path: '/', // No Windows, você talvez precise usar 'C:'
          }),
      ]);

      // 5. Log de sucesso
      this.logger.log(
        'Check de "Prontidão" (Readiness) concluído com SUCESSO.',
      );
      return result;
    } catch (error) {
      // 6. Log de falha
      this.logger.error('Check de "Prontidão" (Readiness) FALHOU.', error);

      // 7. CRUCIAL: Re-jogue o erro!
      throw error;
    }
  }
}
