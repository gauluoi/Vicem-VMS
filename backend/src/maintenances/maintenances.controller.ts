import { Controller, Get, Post, Patch, Body, Param, Query, Delete } from '@nestjs/common';
import { MaintenancesService } from './maintenances.service';

@Controller('maintenances')
export class MaintenancesController {
  constructor(private readonly maintenancesService: MaintenancesService) {}

  @Post()
  create(@Body() data: {
    vehicleId: number;
    type: string;
    scheduledDate?: string;
    completedDate?: string;
    cost?: number;
    description?: string;
  }) {
    return this.maintenancesService.create(data);
  }

  @Get()
  findAll() {
    return this.maintenancesService.findAll();
  }

  @Get('vehicle/:vehicleId')
  findByVehicle(@Param('vehicleId') vehicleId: string) {
    return this.maintenancesService.findByVehicle(+vehicleId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: {
    completedDate?: string;
    cost?: number;
    description?: string;
  }) {
    return this.maintenancesService.update(+id, data);
  }

  @Get('upcoming')
  getUpcomingMaintenance() {
    return this.maintenancesService.getUpcomingMaintenance();
  }

  @Get('expiring-docs')
  getExpiringDocuments() {
    return this.maintenancesService.getExpiringDocuments();
  }

  @Delete(':id')
  softDelete(@Param('id') id: string) {
    return this.maintenancesService.softDelete(+id);
  }
}
