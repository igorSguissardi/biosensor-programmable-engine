import { Module } from '@nestjs/common';
import { AgentService } from './agent.service';
import { AgentController } from './agent.controller';
import { AuthModule } from 'src/auth/auth.module';
import { AgentRateLimitGuard } from './guards/agent-rate-limit.guard';

@Module({
  imports: [AuthModule],
  controllers: [AgentController],
  providers: [AgentService, AgentRateLimitGuard],
})
export class AgentModule {}
