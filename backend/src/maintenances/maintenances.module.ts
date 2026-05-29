import { Module } from '@nestjs/common';
import { MaintenancesController } from './maintenances.controller';
import { MaintenancesService } from './maintenances.service';
import { MaintenanceCronService } from './maintenance.cron.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [MaintenancesController],
  providers: [MaintenancesService, MaintenanceCronService]
})
export class MaintenancesModule {}
