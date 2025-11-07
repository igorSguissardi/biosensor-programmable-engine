import { Module } from '@nestjs/common';
import { ExercisesService } from './exercises-shap.service';
import { ExercisesController } from './exercises-shap.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [ExercisesController],
  providers: [ExercisesService],
  exports: [ExercisesService],
})
export class ExercisesModule {}
