import { Module } from '@nestjs/common';
import { DriverScheduleController } from './driver-schedule.controller';
import { DriverScheduleService } from './driver-schedule.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [DriverScheduleController],
  providers: [DriverScheduleService],
})
export class DriverScheduleModule {}
