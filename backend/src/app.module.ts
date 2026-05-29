import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { VehiclesModule } from './vehicles/vehicles.module';
import { DriversModule } from './drivers/drivers.module';
import { BookingsModule } from './bookings/bookings.module';
import { DispatchModule } from './dispatch/dispatch.module';
import { TripsModule } from './trips/trips.module';
import { ExpensesModule } from './expenses/expenses.module';
import { MaintenancesModule } from './maintenances/maintenances.module';
import { PrismaModule } from './prisma/prisma.module';
import { ScheduleModule } from '@nestjs/schedule';
import { NotificationsModule } from './notifications/notifications.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { UploadModule } from './upload/upload.module';
import { DepartmentsModule } from './departments/departments.module';
import { ReportsModule } from './reports/reports.module';
import { DriverScheduleModule } from './driver-schedule/driver-schedule.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    ScheduleModule.forRoot(),
    UsersModule, 
    AuthModule, 
    VehiclesModule, 
    DriversModule, 
    BookingsModule, 
    DispatchModule, 
    TripsModule, 
    ExpensesModule, 
    MaintenancesModule, 
    PrismaModule,
    NotificationsModule,
    UploadModule,
    DepartmentsModule,
    ReportsModule,
    DriverScheduleModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
