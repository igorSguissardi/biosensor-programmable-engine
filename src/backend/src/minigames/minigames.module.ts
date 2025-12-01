import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';
import { MinigamesController } from './minigames.controller';
import { MinigamesService } from './minigames.service';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [MinigamesController],
  providers: [MinigamesService],
})
export class MinigamesModule {}
