import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { PatientsModule } from './patients/patients.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { ExercisesModule } from './exercises-shap/exercises-shap.module';
import { PlansModule } from './plans/plans.module';
import { SessionsModule } from './sessions/sessions.module';
import { DevicesModule } from './devices/devices.module';
import { ReportsModule } from './reports/reports.module';
import { FilesModule } from './files/files.module';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { AgentModule } from './agent/agent.module';
import { MinigamesModule } from './minigames/minigames.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    UsersModule,
    AuthModule,
    PatientsModule,
    AppointmentsModule,
    ExercisesModule,
    PlansModule,
    SessionsModule,
    DevicesModule,
    ReportsModule,
    FilesModule,
    PrismaModule,
    HealthModule,
    AgentModule,
    MinigamesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
